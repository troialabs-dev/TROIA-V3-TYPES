/**
 * Cobrança — tipos do motor de cobrança (Parte 2A, 29/11/2026).
 * Coleções: `subscriptions`, `billing-charges`, `subscription-events`, `credit-deliveries`.
 */
import type { SubscriptionDiscount } from './credits';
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
}
