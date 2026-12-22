export interface ContactAddress {
    street?: string;
    number?: string;
    complement?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
}
export interface PersonalInfo {
    birthDate?: string;
    /**
     * Documento do contato (CPF, CNPJ ou outro) — texto livre, gravado como foi
     * digitado. A captura por QR grava o CPF já formatado (`000.000.000-00`).
     */
    document?: string;
    address?: ContactAddress;
}
export interface ContactIdentifiers {
    email: string[];
    phone: string[];
    whatsapp: string[];
    instagram: string[];
    facebook: string[];
    telegram: string[];
}
/**
 * Último anúncio "Clique para o WhatsApp" clicado pelo contato, lido do
 * `referral` do webhook do WhatsApp oficial (14/12/2026). Só o sistema grava;
 * um clique mais novo substitui o objeto inteiro.
 * Ver DOCS/superpowers/specs/2026-12-14-anuncio-de-origem-do-contato-design.md
 */
export interface ContactAdReferral {
    /** `referral.ctwa_clid` — código do clique. */
    ctwaClid?: string;
    /** `referral.source_id` — id do anúncio ou da publicação. */
    sourceId?: string;
    /** `referral.source_type` — 'ad' | 'post'. */
    sourceType?: string;
    sourceUrl?: string;
    headline?: string;
    body?: string;
    /** 'image' | 'video'. */
    mediaType?: string;
    /** Canal por onde a mensagem chegou. */
    channelId?: string;
    /** Conversa em que a mensagem chegou. */
    conversationId?: string;
    /** Hora da mensagem que trouxe o clique (ISO). */
    receivedAt: string;
}
/**
 * Carrega o carimbo de autoria (`createdBy` + `createdByType`) desde
 * 2026-08-30. Os dois são opcionais: registro anterior a essa data não tem a
 * informação, e ausente é a verdade. Ver `CreatorStamp` em `common.ts`.
 */
export interface Contact extends CreatorStamp {
    id: string;
    appId: string;
    companyId: string;
    name: string;
    picture?: string;
    tags: string[];
    identifiers: ContactIdentifiers;
    customerId?: string;
    personalInfo?: PersonalInfo;
    notes?: string;
    assigneeId?: string;
    teamId?: string;
    lastInteractionAt?: string;
    mutedBy?: string[];
    emailTicketAuthorization?: 'approved' | 'blocked';
    blocked?: boolean;
    blockedAt?: string;
    blockedBy?: string;
    adReferral?: ContactAdReferral;
    createdAt: string;
    updatedAt: string;
}
export interface CreateContactRequest {
    name: string;
    picture?: string;
    tags?: string[];
    identifiers: Partial<ContactIdentifiers>;
    personalInfo?: PersonalInfo;
    notes?: string;
    customerId?: string;
    assigneeId?: string;
    teamId?: string;
}
export interface UpdateContactRequest {
    name?: string;
    picture?: string;
    tags?: string[];
    identifiers?: Partial<ContactIdentifiers>;
    personalInfo?: PersonalInfo;
    notes?: string;
    customerId?: string;
    assigneeId?: string;
    teamId?: string;
}
export type ContactResponse = Contact;
export interface ContactQuery extends PaginationQuery {
    filters?: {
        name?: string;
        email?: string;
        phone?: string;
        whatsappLid?: string;
        instagramId?: string;
        facebookId?: string;
        telegramId?: string;
        customerId?: string;
        tags?: string[];
        assigneeId?: string;
        teamId?: string;
        blocked?: boolean;
    };
}
export interface ContactListResponse extends ListResponse<ContactResponse> {
}
import { CreatorStamp, ListResponse, PaginationQuery } from './common';
