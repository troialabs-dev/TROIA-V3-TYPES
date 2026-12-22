"use strict";
/**
 * Calls ("Ligações") — shared types for WhatsApp voice calls answered and placed
 * from the browser (plan 1B, 06/12/2026).
 *
 * - `CallCapabilities`: what the PROVIDER can do (resolved per integration).
 * - `ChannelCallsConfig`: whether the COMPANY wants calls on the channel (absent = on).
 * - Dates in responses are ISO strings. Names (contact, users) are filled on read
 *   (Two-Phase Fetch) and never persisted.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CALL_TRANSCRIPTION_MAX_MINUTES = void 0;
exports.isChannelCallsEnabled = isChannelCallsEnabled;
/** Longest stretch of a call that gets transcribed, in minutes. */
exports.CALL_TRANSCRIPTION_MAX_MINUTES = 60;
function isChannelCallsEnabled(config) {
    return config?.enabled !== false;
}
