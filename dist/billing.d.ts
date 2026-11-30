/**
 * Cobrança — tipos do motor de cobrança (Parte 2A, 29/11/2026).
 * Coleções: `subscriptions`, `billing-charges`, `subscription-events`, `credit-deliveries`.
 */
import type { CreditPot, SubscriptionDiscount } from './credits';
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
/** O que a cobrança representa. */
export type ChargeKind = 'subscription_period' | 'plan_upgrade' | 'credit_pack' | 'auto_recharge';
/** Situação da cobrança. */
export type ChargeStatus = 'open' | 'paid' | 'failed_final' | 'cancelled' | 'refunded' | 'chargeback';
/** Tipo de tentativa registrada numa cobrança. */
export type ChargeAttemptKind = 'card_charge' | 'pix_issued' | 'pix_reminder' | 'customer_unresolved' | 'reconcile';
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
    paymentMethod: 'credit_card' | 'pix';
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
    method: 'credit_card' | 'pix';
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
/** Configuração de cobrança do app. */
export interface AppBillingSettings {
    /** Liga o robô de cobrança. Ausente = desligado. */
    chargeRobotEnabled?: boolean;
    /** Recusa (401) o aviso do Asaas com token ausente ou errado. Ausente = desligado. */
    webhookTokenEnforced?: boolean;
}
/** Cobrança como o admin vê (datas em ISO). */
export interface AdminChargeItem {
    id: string;
    companyId: string;
    companyName: string;
    kind: ChargeKind;
    status: ChargeStatus;
    method: 'credit_card' | 'pix';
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
    paymentMethod: 'credit_card' | 'pix';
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
    received: {
        total: number;
        byKind: Record<ChargeKind, number>;
        count: number;
    };
    overdue: {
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
    expectedMethod?: 'credit_card' | 'pix';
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
    method: 'credit_card' | 'pix';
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
