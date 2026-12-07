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
    /** Recording state. Present only when the call was recorded. */
    recording?: CallRecordingInfo;
    /** Transcription state. `segments` come only in the detail (GET /calls/:id). */
    transcription?: CallTranscriptionInfo;
    createdAt: string;
}
export type CallRecordingStatus = 'recording' | 'processing' | 'ready' | 'failed';
export interface CallRecordingInfo {
    status: CallRecordingStatus;
    durationSec?: number;
    bytes?: number;
}
export type CallTranscriptionStatus = 'processing' | 'done' | 'no_credits' | 'failed';
export interface CallTranscriptSegment {
    /** customer = the other side; company = our side. */
    side: 'customer' | 'company';
    /** Offset from the start of the recording, in milliseconds. */
    startMs: number;
    text: string;
}
export interface CallTranscriptionInfo {
    status: CallTranscriptionStatus;
    /** True when the call was longer than CALL_TRANSCRIPTION_MAX_MINUTES. */
    truncated?: boolean;
    segments?: CallTranscriptSegment[];
}
/** Longest stretch of a call that gets transcribed, in minutes. */
export declare const CALL_TRANSCRIPTION_MAX_MINUTES = 60;
/** Short-lived signed link to the recording (GET /calls/:id/recording). */
export interface CallRecordingUrlResponse {
    url: string;
    expiresAt: string;
}
/** Cost shown next to the "record and transcribe calls" option. */
export interface CallRecordingCostResponse {
    transcriptionCreditsPerCallMinute: number | null;
    storageMbPerCallMinute: number;
    storageCreditsPerGbMonth: number | null;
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
