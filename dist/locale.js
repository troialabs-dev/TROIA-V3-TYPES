"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DATE_LOCALE = exports.NUMBER_LOCALE = exports.LANGUAGE_NATIVE_NAME = exports.DEFAULT_LANGUAGE = exports.APP_LANGUAGES = void 0;
exports.normalizeLanguage = normalizeLanguage;
exports.pickLanguage = pickLanguage;
exports.APP_LANGUAGES = ['pt-BR', 'en', 'es'];
exports.DEFAULT_LANGUAGE = 'pt-BR';
exports.LANGUAGE_NATIVE_NAME = {
    'pt-BR': 'Português',
    en: 'English',
    es: 'Español',
};
/** Locale dos números e do dinheiro (espanhol usa o formato do português, como o site). */
exports.NUMBER_LOCALE = {
    'pt-BR': 'pt-BR',
    en: 'en-US',
    es: 'pt-BR',
};
/** Locale das datas. */
exports.DATE_LOCALE = {
    'pt-BR': 'pt-BR',
    en: 'en-US',
    es: 'es-419',
};
/**
 * Lê um valor gravado, de navegador ou de cabeçalho `Accept-Language`.
 * Só o primeiro idioma conta; devolve `null` quando não é um dos três.
 */
function normalizeLanguage(value) {
    if (typeof value !== 'string')
        return null;
    const first = (value.split(',')[0] ?? '').split(';')[0] ?? '';
    const primary = (first.trim().toLowerCase().split(/[-_]/)[0] ?? '');
    if (primary === 'pt')
        return 'pt-BR';
    if (primary === 'en')
        return 'en';
    if (primary === 'es')
        return 'es';
    return null;
}
/** O primeiro candidato que vira um idioma; senão `DEFAULT_LANGUAGE`. */
function pickLanguage(...candidates) {
    for (const candidate of candidates) {
        const language = normalizeLanguage(candidate);
        if (language)
            return language;
    }
    return exports.DEFAULT_LANGUAGE;
}
