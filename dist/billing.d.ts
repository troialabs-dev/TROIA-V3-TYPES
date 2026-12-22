/**
 * Cobrança — tipos do motor de cobrança (Parte 2A, 29/11/2026).
 * Coleções: `subscriptions`, `billing-charges`, `subscription-events`, `credit-deliveries`.
 */
import type { CreditPot, SubscriptionDiscount } from './credits';
import type { AppLanguage } from './locale';
/**
 * Situação da assinatura no motor de cobrança.
 * Nome com prefixo porque `SubscriptionStatus` (enum de `payments.ts`) já existe.
 */
export type BillingSubscriptionStatus = 'awaiting_first_payment' | 'active' | 'overdue' | 'ending' | 'cancelled';
/**
 * Ciclo de cobrança da assinatura (mensal/anual).
 * Nome com prefixo porque `BillingCycle` (`company-plans.ts`, 'monthly'|'yearly') já existe.
 */
export type SubscriptionBillingCycle = 'monthly' | 'annual';
/** Forma de pagamento da cobrança (o cliente só escolhe cartão ou PIX; boleto é do admin). */
export type BillingPaymentMethod = 'credit_card' | 'pix' | 'boleto';
/** Provedor de pagamento da cobrança. */
export type BillingProvider = 'asaas';
/** O que a cobrança representa. */
export type ChargeKind = 'subscription_period' | 'plan_upgrade' | 'credit_pack' | 'auto_recharge' | 'one_off';
/** Situação da cobrança. */
export type ChargeStatus = 'open' | 'paid' | 'failed_final' | 'cancelled' | 'refunded' | 'chargeback';
/** Tipo de tentativa registrada numa cobrança. */
export type ChargeAttemptKind = 'card_charge' | 'pix_issued' | 'pix_reminder' | 'boleto_issued' | 'boleto_reminder' | 'customer_unresolved' | 'reconcile';
/** Boleto emitido para a cobrança. */
export interface ChargeBoleto {
    paymentId: string;
    digitableLine: string;
    pdfUrl: string;
    /** `YYYY-MM-DD`. */
    dueDate: string;
}
/** Assinatura da empresa (coleção `subscriptions`). */
export interface Subscription {
    appId: string;
    companyId: string;
    planId: string;
    planName: string;
    cycle: SubscriptionBillingCycle;
    /** Preço cheio do período, antes do desconto. */
    priceGross: number;
    currency: string;
    /** Créditos entregues a cada período de 30 dias. */
    creditsPerPeriod: number;
    discount?: SubscriptionDiscount;
    /** Assinatura de cortesia (sem cobrança). */
    courtesy?: boolean;
    paymentMethod: BillingPaymentMethod;
    cardId?: string;
    /** Início do período corrente de 30 dias (sequência anchorAt + 30·k). */
    anchorAt: Date;
    /** Próximo vencimento (mensal: âncora + 30; anual: âncora + 360). */
    nextDueAt: Date;
    status: BillingSubscriptionStatus;
    /** Fim da janela de transição, quando houver. */
    transitionUntil?: Date;
    /** Troca de plano/ciclo agendada. */
    pendingChange?: {
        planId: string;
        cycle: SubscriptionBillingCycle;
        effectiveAt: Date;
        /** Preço cheio travado para o período em que a troca vale. */
        priceGross?: number;
        /** Créditos por período da troca (migração 2026-11-30-002 ou edição do admin). */
        creditsPerPeriod?: number;
    };
    endsAt?: Date;
    cancelledAt?: Date;
    cancellationReason?: string;
    cancellationKind?: 'voluntary' | 'non_payment' | 'discarded';
    /** Pagamentos pendentes do sistema antigo, ligados a esta assinatura. */
    legacyPendingPaymentIds?: string[];
    createdAt: Date;
    updatedAt: Date;
}
/** Tentativa de cobrança registrada no histórico da cobrança. */
export interface ChargeAttempt {
    at: Date;
    kind: ChargeAttemptKind;
    ok: boolean;
    providerPaymentId?: string;
    reason?: string;
}
/** Quem registrou um pagamento recebido por fora, e por quê. */
export interface ManualPaymentRecord {
    adminId: string;
    adminName: string;
    reason: string;
    registeredAt: Date;
}
/** Cobrança (coleção `billing-charges`). */
export interface BillingCharge {
    appId: string;
    companyId: string;
    subscriptionId?: string;
    kind: ChargeKind;
    periodStart?: Date;
    periodEnd?: Date;
    amountGross: number;
    discountAmount: number;
    /** Valor líquido a pagar (bruto menos desconto). */
    amountNet: number;
    currency: string;
    dueAt: Date;
    status: ChargeStatus;
    method: BillingPaymentMethod;
    /** Provedor da cobrança. Ausente = 'asaas'. */
    provider?: BillingProvider;
    boleto?: ChargeBoleto;
    /** Fim da tolerância depois do vencimento. */
    graceUntil?: Date;
    attempts: ChargeAttempt[];
    /** Número da tentativa corrente. */
    attemptNo: number;
    /** Reserva do robô de cobrança (evita duas execuções na mesma cobrança). */
    claimToken?: string;
    claimedUntil?: Date;
    providerPaymentId?: string;
    /** Pagamentos do provedor aceitos como quitação desta cobrança. */
    acceptedPaymentIds: string[];
    paidAt?: Date;
    paidVia?: 'asaas' | 'manual' | 'courtesy';
    paidAmount?: number;
    /** Pagamentos repetidos recebidos depois da quitação. */
    duplicatePayments?: {
        paymentId: string;
        at: Date;
        amount: number;
    }[];
    /** Troca de plano que esta cobrança paga, com os créditos a mais. */
    upgradeTo?: {
        planId: string;
        creditsDelta: number;
    };
    /** Só em `credit_pack` / `auto_recharge`: o que a compra entrega e o preço por mil que valeu. */
    pack?: {
        credits: number;
        pricePerThousand: number;
        ledgerIds?: string[];
    };
    /** Chave de idempotência do pedido: `one_off`, `credit_pack` (vem do cliente) e `auto_recharge` (determinística). */
    requestKey?: string;
    /** Registro do pagamento "recebido por fora" feito por um admin. */
    manualPayment?: ManualPaymentRecord;
    /** Quando o pagamento foi estornado/revertido. */
    reversedAt?: Date;
    reversedPaymentId?: string;
    createdAt: Date;
    updatedAt: Date;
}
/** Evento de histórico da assinatura (coleção `subscription-events`). */
export interface SubscriptionEvent {
    appId: string;
    companyId: string;
    subscriptionId: string;
    type: string;
    from?: BillingSubscriptionStatus;
    to?: BillingSubscriptionStatus;
    chargeId?: string;
    details?: Record<string, unknown>;
    at: Date;
}
/** Entrega de créditos de um período (coleção `credit-deliveries`). */
export interface CreditDelivery {
    appId: string;
    companyId: string;
    subscriptionId: string;
    periodStart: Date;
    chargeId?: string;
    /** Créditos entregues. */
    credits: number;
    /** Créditos do período anterior que venceram na entrega. */
    expired: number;
    ledgerIds: string[];
    at: Date;
}
/** Moeda de cobrança. */
export type BillingCurrency = 'BRL' | 'USD';
/** Preço dos créditos extras por mil créditos, por moeda, definido pelo admin do app. */
export interface CreditPackPricing {
    perThousand: Partial<Record<BillingCurrency, number>>;
    updatedAt: string;
    updatedBy: string;
}
/** Configuração de cobrança do app. */
export interface AppBillingSettings {
    /** Liga o robô de cobrança. Ausente = desligado. */
    chargeRobotEnabled?: boolean;
    /** Recusa (401) o aviso do Asaas com token ausente ou errado. Ausente = desligado. */
    webhookTokenEnforced?: boolean;
    /** Preço por mil créditos dos créditos extras. Ausente = a compra não é oferecida. */
    creditPackPricing?: CreditPackPricing;
}
/** Cobrança como o admin vê (datas em ISO). */
export interface AdminChargeItem {
    id: string;
    /** Ausente só na cobrança avulsa sem empresa. */
    companyId?: string;
    companyName: string;
    kind: ChargeKind;
    status: ChargeStatus;
    method: BillingPaymentMethod;
    amountGross: number;
    discountAmount: number;
    amountNet: number;
    currency: string;
    periodStart?: string;
    periodEnd?: string;
    dueAt: string;
    daysOverdue: number;
    paidAt?: string;
    paidVia?: 'asaas' | 'manual' | 'courtesy';
    paidAmount?: number;
    manualPayment?: {
        adminName: string;
        reason: string;
        registeredAt: string;
    };
    /** `retry` = nova tentativa do robô na cobrança travada por falta de CPF/CNPJ (fora da régua: não é mais uma falha). */
    attempts: {
        at: string;
        kind: ChargeAttemptKind;
        ok: boolean;
        reason?: string;
        retry?: true;
    }[];
    nextAttemptAt?: string;
    hasLivePix: boolean;
    invoiceUrl?: string;
    boleto?: ChargeBoleto;
    /** Pagamento feito e ainda compensando. */
    clearing: boolean;
    /** Fim da tolerância (ISO), só enquanto compensa. */
    clearingUntil?: string;
    oneOff?: AdminOneOffView;
    createdAt: string;
}
/** Assinatura como o admin vê. */
export interface AdminSubscriptionDetail {
    id: string;
    status: BillingSubscriptionStatus;
    planId: string;
    planName: string;
    cycle: SubscriptionBillingCycle;
    priceGross: number;
    priceNet: number;
    discount?: SubscriptionDiscount;
    creditsPerPeriod: number;
    courtesy: boolean;
    paymentMethod: BillingPaymentMethod;
    card?: {
        brand: string;
        last4: string;
        expiryMonth: number;
        expiryYear: number;
    };
    anchorAt: string;
    nextDueAt: string;
    /** Quando entram os próximos créditos: o próximo período já pago (adiantado, anual) ou, sem ele, o vencimento. */
    nextCreditsAt?: string;
    endsAt?: string;
    cancelledAt?: string;
    cancellationKind?: string;
    pendingChange?: {
        planId: string;
        planName: string;
        cycle: SubscriptionBillingCycle;
        priceGross: number;
        creditsPerPeriod: number;
        effectiveAt: string;
        /** Quem agendou. A do admin trava preço e créditos; a do cliente sai pelo preço do plano no dia. */
        requestedBy?: 'admin' | 'customer';
        /** O plano da alteração não existe mais: a cobrança sai nos termos de hoje, e alguém decide. */
        planMissing?: boolean;
    };
    openCharge?: AdminChargeItem;
    robotEnabled: boolean;
    hasDocument: boolean;
}
/** Visão geral de cobrança do app para o admin. */
export interface AdminBillingOverview {
    mrrNet: number;
    mrrOverdue: number;
    activeCount: number;
    overdueCount: number;
    endingCount: number;
    courtesyCount: number;
    /** `byKind`: um tipo que o painel ainda não conhece aparece com o nome cru (e entra no total), nunca some. */
    received: {
        total: number;
        byKind: Record<ChargeKind, number> & Record<string, number>;
        count: number;
    };
    overdue: {
        total: number;
        count: number;
    };
    /** Cobranças avulsas vencidas. */
    oneOffOverdue: {
        total: number;
        count: number;
    };
    cancellations: {
        voluntary: number;
        nonPayment: number;
        subscriptionsAtMonthStart: number;
        rate: number;
    };
    /** 'YYYY-MM' (São Paulo). */
    month: string;
    /** Robô de cobrança do app ligado. */
    robotEnabled?: boolean;
}
/** Evento do histórico da assinatura como o admin vê. */
export interface AdminBillingEvent {
    id: string;
    type: string;
    at: string;
    from?: string;
    to?: string;
    chargeId?: string;
    adminName?: string;
    reason?: string;
    details?: Record<string, unknown>;
}
/** Cartão guardado da empresa: a posição (para escolher na forma de pagamento) e o que se mostra dele. */
export interface AdminBillingCard {
    index: number;
    brand: string;
    last4: string;
    expiryMonth: number;
    expiryYear: number;
}
/** Plano ativo do app, para as ações da tela de cobrança. */
export interface AdminBillingPlan {
    id: string;
    name: string;
    price: {
        monthly: number;
        yearly: number;
    };
    creditsPerCycle: number;
}
/** Saldo de créditos por pote (`balance` = `plan` + `extra`). */
export interface AdminCreditBalance {
    balance: number;
    plan: number;
    extra: number;
}
/** A empresa na tela de cobrança do admin. */
export interface AdminCompanyBilling {
    company: {
        id: string;
        name: string;
        /** O motor aceita o documento (11 ou 14 dígitos). Não é o mesmo que `document` preenchido. */
        hasDocument: boolean;
        document: string | null;
        documentType: 'CPF' | 'CNPJ' | null;
    };
    credits: AdminCreditBalance;
    cards: AdminBillingCard[];
    /** A corrente (viva) ou a mais recente; null = nunca teve. */
    subscription: AdminSubscriptionDetail | null;
    /** Planos ativos do app, do mais barato ao mais caro. */
    plans: AdminBillingPlan[];
    robotEnabled: boolean;
}
/** Filtro de situação da lista de cobranças (`overdue` = em aberto e vencida). */
export type AdminChargeStatusFilter = ChargeStatus | 'overdue';
export interface AdminReasonInput {
    reason: string;
}
/** "Cobrar agora": o que a pessoa confirmou. Se mudou, 409 e nada é cobrado. */
export interface AdminChargeNowInput extends AdminReasonInput {
    expectedMethod?: BillingPaymentMethod;
    /** Valor da cobrança em reais (comparado em centavos). */
    expectedAmount?: number;
    /** No cartão: o final que a tela mostrou. */
    expectedLast4?: string;
}
export interface AdminRegisterPaymentInput extends AdminReasonInput {
    chargeId?: string;
    amount: number;
    /** `AAAA-MM-DD` (dia em São Paulo) ou data com hora. */
    paidAt: string;
}
export interface AdminCreateCourtesyInput extends AdminReasonInput {
    planId: string;
    creditsPerPeriod?: number;
}
export interface AdminSetCourtesyInput extends AdminReasonInput {
    courtesy: boolean;
}
export interface AdminCourtesyDeliveryResult {
    /** false = não havia período de cortesia por entregar. */
    delivered: boolean;
}
/** O que a lista de empresas diz da cobrança de cada uma (assinatura em vigor). */
export interface AdminCompanyBillingFlags {
    courtesy: boolean;
    /** A assinatura é cobrada e a empresa não tem um CPF/CNPJ que o Asaas aceite. Ausente = não falta. */
    missingDocument?: boolean;
}
export interface AdminEditTermsInput extends AdminReasonInput {
    planId?: string;
    priceGross?: number;
    creditsPerPeriod?: number;
    cycle?: SubscriptionBillingCycle;
}
export interface AdminSetDiscountInput extends AdminReasonInput {
    /** `null` = sem desconto. */
    discount: SubscriptionDiscount | null;
    /** Troca também o valor da cobrança em aberto. */
    reissueOpenCharge: boolean;
}
export interface AdminSetDueDateInput extends AdminReasonInput {
    /** `AAAA-MM-DD` (dia em São Paulo). */
    date: string;
}
export interface AdminPaymentMethodInput extends AdminReasonInput {
    method: BillingPaymentMethod;
    cardIndex?: number;
    /** O final que a tela mostrava na posição: se o cartão mudou, 409. */
    expectedLast4?: string;
}
export interface AdminSetDocumentInput extends AdminReasonInput {
    document: string;
    /** O número é de outra empresa do app e mesmo assim vale (sem ele, 409 com os nomes). */
    confirmDuplicate?: boolean;
}
export interface AdminCancelInput extends AdminReasonInput {
    when: 'now' | 'period_end';
}
export interface AdminAdjustCreditsInput extends AdminReasonInput {
    type: 'credit' | 'debit';
    amount: number;
    pot: CreditPot;
}
/** Resposta de uma ação de dinheiro: o resultado do motor e o texto para a tela. */
export interface AdminMoneyResult {
    outcome: string;
    message: string;
}
export interface AdminEditTermsResult {
    /** Quando os termos novos passam a valer. */
    effectiveAt: string;
}
export interface AdminPaymentMethodResult {
    /** O PIX saiu ou não; ausente = não havia PIX a emitir. Com `false`, "cobrar agora" emite. */
    pixIssued?: boolean;
    /** O boleto saiu ou não; ausente = não havia boleto a emitir. Com `false`, "cobrar agora" emite. */
    boletoIssued?: boolean;
}
export interface AdminSetDiscountResult extends AdminPaymentMethodResult {
    /** O valor da cobrança em aberto mudou. */
    reissued: boolean;
}
/** Parte financeira de `GET /admin/dashboard`. */
export interface AdminDashboardFinance {
    mrr: number;
    activeSubscriptions: number;
    failedSubscriptions: number;
    /** Em porcentagem (2 casas). */
    churnRate: number;
    mrrOverdue: number;
    courtesyCount: number;
    receivedThisMonth: number;
    overdueTotal: number;
}
export interface AdminMrrItem {
    companyId: string;
    companyName: string;
    planId: string;
    planName: string;
    mrrValue: number;
}
export interface AdminActiveSubscriptionItem {
    companyId: string;
    companyName: string;
    planName: string;
    /** `ending` só na cortesia (cancelada para o fim do período): a lista conta as mesmas cortesias do cartão do painel. */
    status?: 'active' | 'ending';
    /** Cortesia = 0. */
    monthlyValue: number;
    courtesy: boolean;
    subscribedAt: string | null;
    nextRenewalAt: string | null;
    cycleDays: number;
    paymentMethod: string;
    autoRechargeEnabled: boolean;
}
/** Uma linha por COBRANÇA vencida: a mesma empresa pode aparecer duas vezes. */
export interface AdminFailedPaymentItem {
    companyId: string;
    companyName: string;
    planName: string;
    failureStatus: 'past_due' | 'suspended';
    lastError?: string;
    failedAttempts: number;
    nextRetryAt?: string;
    lastAttemptAt?: string;
}
export interface AdminChurnItem {
    companyId: string;
    companyName: string;
    planName: string;
    cancelledAt: string;
    subscribedAt: string | null;
    monthlyValueAtCancellation: number;
    activeDurationDays: number;
    /** Ausente em ficha de empresa excluída antes do motor novo. */
    cancellationKind?: 'voluntary' | 'non_payment';
}
export interface OneOffPayer {
    name: string;
    document: string;
    documentType: 'CPF' | 'CNPJ';
    email: string;
    phone?: string;
}
export interface OneOffInstallments {
    count: number;
    paymentIds: string[];
    approved: number;
    reversed: number;
}
/** Cobrança avulsa (`kind: 'one_off'`): a empresa é opcional. */
export interface OneOffCharge extends Omit<BillingCharge, 'companyId' | 'kind' | 'subscriptionId' | 'periodStart' | 'periodEnd' | 'upgradeTo'> {
    kind: 'one_off';
    companyId?: string;
    title: string;
    description?: string;
    acceptedMethods: BillingPaymentMethod[];
    maxInstallments: number;
    payer?: OneOffPayer;
    extraEmails: string[];
    publicCode: string;
    requestKey: string;
    installments?: OneOffInstallments;
    remindersSent: string[];
}
export interface AdminOneOffView {
    title: string;
    description?: string;
    acceptedMethods: BillingPaymentMethod[];
    maxInstallments: number;
    payer?: OneOffPayer;
    extraEmails: string[];
    /** Link da página de pagamento (`https://{domínio do app}/pagar/{código}`). null = o app não tem endereço: a tela mostra "sem endereço". */
    publicUrl: string | null;
    installments?: {
        count: number;
        approved: number;
    };
    inAnalysis: boolean;
    /** Avisos ao cliente que não chegaram (os mais recentes por último, no máximo 20). Ausente = nenhum. */
    noticeFailures?: OneOffNoticeFailure[];
}
/** Degraus dos lembretes da avulsa (3 dias antes, no dia, 3, 7, 15 e 30 dias depois do vencimento). */
export type OneOffReminderStepName = 'D-3' | 'D0' | 'D+3' | 'D+7' | 'D+15' | 'D+30';
/** Aviso da avulsa ao cliente que não chegou por um canal ("aviso não entregue" na tela do admin). */
export interface OneOffNoticeFailure {
    notice: 'created' | 'reminder' | 'changed' | 'paid' | 'cancelled';
    /** Degrau do lembrete da régua. Ausente no reenvio do admin e nos outros avisos. */
    step?: OneOffReminderStepName;
    /** `app` = aviso pelo sistema a quem é da empresa (sino, e-mail, WhatsApp); `email` = e-mail da marca (extras, quem não é cliente). */
    channel: 'app' | 'email';
    /** `send_failed` = o envio falhou; `no_recipient` = não havia ninguém para receber. */
    reason: 'send_failed' | 'no_recipient';
    at: string;
}
/** Resposta da criação da avulsa. `created: false` = o mesmo pedido (`requestKey`) já tinha criado esta cobrança. */
export interface AdminCreateOneOffResult {
    created: boolean;
    charge: AdminChargeItem;
}
export interface AdminCreateOneOffInput {
    companyId?: string;
    payer?: OneOffPayer;
    title: string;
    description?: string;
    amount: number;
    /** `AAAA-MM-DD`. */
    dueDate: string;
    acceptedMethods: BillingPaymentMethod[];
    maxInstallments: number;
    extraEmails: string[];
    requestKey: string;
    reason: string;
}
export interface AdminEditOneOffInput extends Partial<Pick<AdminCreateOneOffInput, 'title' | 'description' | 'amount' | 'dueDate' | 'acceptedMethods' | 'maxInstallments' | 'extraEmails'>> {
    reason: string;
}
export interface AdminLinkOneOffInput {
    companyId: string;
    reason: string;
}
export interface CustomerOpenCharge {
    id: string;
    kind: ChargeKind;
    title: string;
    amount: number;
    dueAt: string;
    state: 'open' | 'due_today' | 'overdue' | 'clearing' | 'in_analysis';
    method: BillingPaymentMethod;
    boleto?: ChargeBoleto;
    /** Fim do prazo de compensação ("Compensando até"). Só com `state: 'clearing'`. */
    clearingUntil?: string;
    acceptedMethods?: BillingPaymentMethod[];
    maxInstallments?: number;
    /** O texto que a equipe escreveu para o cliente na cobrança avulsa. Só em `kind: 'one_off'`, quando há. */
    description?: string;
}
export interface CustomerChargesResponse {
    open: CustomerOpenCharge[];
    paid: {
        id: string;
        title: string;
        amount: number;
        paidAt: string;
        installments?: number;
    }[];
}
/**
 * Situação da avulsa na página pública. `clearing` = boleto emitido e ainda dentro do prazo do banco (3 dias úteis depois do
 * vencimento): pode estar compensando, não vencida. Paga só com a prova do Asaas.
 */
export type PublicOneOffState = 'open' | 'due_today' | 'overdue' | 'clearing' | 'in_analysis' | 'paid';
/** Comprovante da avulsa paga. */
export interface PublicOneOffReceipt {
    paidAt: string;
    /** O que entrou (o valor recebido, senão o da cobrança). */
    amount: number;
    /** null = a equipe registrou o pagamento por fora, ou a forma não é conhecida. */
    method: BillingPaymentMethod | null;
    /** Só no cartão parcelado (mais de uma parcela). */
    installments?: number;
}
/**
 * A avulsa como a página pública mostra (spec §5.6): marca, título, descrição, valor, vencimento, situação e o nome de quem paga.
 * Nunca documento, e-mail, telefone, cartões guardados, empresa, código público nem ids do Asaas.
 */
export interface PublicOneOffView {
    title: string;
    description?: string;
    /** Nome de quem paga: a empresa (cliente) ou a pessoa (quem ainda não é cliente). */
    payerName: string;
    /** Idioma da empresa da cobrança; a página usa quando a pessoa não escolheu nem o navegador decide. */
    companyLanguage?: AppLanguage;
    amount: number;
    dueAt: string;
    state: PublicOneOffState;
    /** Fim do prazo do banco ("Compensando até"). Só com `state: 'clearing'`. */
    clearingUntil?: string;
    acceptedMethods: BillingPaymentMethod[];
    maxInstallments: number;
    /** Só na avulsa de empresa: o cartão pode ficar guardado nos cartões dela (adicional, nunca o padrão). */
    canSaveCard: boolean;
    /** Teto de tentativas com cartão atingido: a página oferece só PIX e boleto. */
    cardBlocked: boolean;
    /** Só com `state: 'paid'`. */
    receipt?: PublicOneOffReceipt;
}
export interface PublicOneOffPix {
    qrCode: string;
    copyPaste: string;
    expiresAt: string;
}
/** O boleto da avulsa na página pública (sem o id do pagamento no Asaas). */
export type PublicOneOffBoleto = Omit<ChargeBoleto, 'paymentId'>;
/** Cartão digitado na página pública, com os dados do titular que o Asaas pede. */
export interface PublicOneOffCard {
    holderName: string;
    number: string;
    expiryMonth: string;
    expiryYear: string;
    cvv: string;
    holderDocument: string;
    holderZip: string;
    holderAddressNumber: string;
    holderPhone: string;
}
export interface PublicOneOffCardRequest {
    card: PublicOneOffCard;
    installments: number;
    /** Guardar o cartão nos cartões da empresa (só quando `canSaveCard`; sem empresa, ignorado). */
    saveCard?: boolean;
    /** Campo escondido contra robô: sempre vazio. */
    website?: string;
    /** Milissegundos desde que o formulário do cartão apareceu. */
    elapsedMs: number;
}
export interface PublicOneOffCardResult {
    outcome: 'paid' | 'in_analysis' | 'refused';
    reason?: string;
}
/** O que a página consulta enquanto espera o PIX. */
export interface PublicOneOffStatus {
    state: PublicOneOffState;
    paid: boolean;
}
export interface OneOffCardInput {
    holderName: string;
    number: string;
    expiryMonth: string;
    expiryYear: string;
    cvv: string;
    holderDocument: string;
    holderZip: string;
    holderAddressNumber: string;
    holderPhone: string;
    installments: number;
    saveCard?: boolean;
}
