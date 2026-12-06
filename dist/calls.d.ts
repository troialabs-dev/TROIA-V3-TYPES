/**
 * Calls ("Ligações") — shared types for WhatsApp voice calls answered and placed
 * from the browser (plan 1B, 06/12/2026).
 *
 * - `CallCapabilities`: what the PROVIDER can do (resolved per integration).
 * - `ChannelCallsConfig`: whether the COMPANY wants calls on the channel (absent = on).
 * - Dates in responses are ISO strings. Names (contact, users) are filled on read
 *   (Two-Phase Fetch) and never persisted.
 */
export type CallDirection = 'inbound' | 'outbound';
export type CallMedia = 'voice' | 'video';
export type CallStatus = 'ringing' | 'answering' | 'dialing' | 'active' | 'ended';
export type CallEndReason = 'completed' | 'missed' | 'rejected' | 'busy' | 'failed';
export type CallAnsweredBy = {
    kind: 'user';
    userId: string;
} | {
    kind: 'company_phone';
};
export interface CallCapabilities {
    voice: boolean;
    video: boolean;
    screenShare: boolean;
    addParticipant: boolean;
    ringsOtherDevices: boolean;
    recordsOnServer: boolean;
    /** Hourly cap of calls placed per channel, informed by the provider (null = no known cap). */
    maxDialsPerHour: number | null;
}
export interface CallResponse {
    id: string;
    channelId: string;
    integrationId: string;
    providerCallId?: string;
    direction: CallDirection;
    media: CallMedia;
    status: CallStatus;
    endReason?: CallEndReason;
    endDetail?: string;
    remoteNumber: string;
    contactId?: string;
    contactName?: string;
    conversationId?: string;
    callerUserId?: string;
    callerUserName?: string;
    answeredBy?: CallAnsweredBy;
    answeredByUserName?: string;
    ringStartedAt?: string;
    answeredAt?: string;
    endedAt?: string;
    durationSec?: number;
    createdAt: string;
}
export interface ListCallsQuery {
    channelId?: string;
    direction?: CallDirection;
    status?: 'answered' | 'missed' | 'rejected' | 'failed';
    answeredByUserId?: string;
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
}
export interface AnswerCallRequest {
    sdpOffer: string;
}
export interface AnswerCallResponse {
    sdpAnswer: string;
    call: CallResponse;
}
export interface DialCallRequest {
    channelId: string;
    contactId?: string;
    number?: string;
    media: 'voice';
    sdpOffer: string;
}
export interface DialCallResponse {
    sdpAnswer: string;
    call: CallResponse;
}
export interface MuteCallRequest {
    muted: boolean;
}
export interface IceServersResponse {
    iceServers: {
        urls: string[];
        username?: string;
        credential?: string;
    }[];
    relayOnly: boolean;
}
/** Channel option "Ligações". Absent field = enabled (spec 6.3). */
export interface ChannelCallsConfig {
    enabled: boolean;
}
export declare function isChannelCallsEnabled(config?: ChannelCallsConfig): boolean;
