/**
 * Idiomas da plataforma (tradução, etapa 1).
 * Códigos gravados: `pt-BR`, `en`, `es`. Ao ler, `en-US`, `es-ES` etc. entram como `en` e `es`.
 */
export type AppLanguage = 'pt-BR' | 'en' | 'es';
export declare const APP_LANGUAGES: readonly AppLanguage[];
export declare const DEFAULT_LANGUAGE: AppLanguage;
export declare const LANGUAGE_NATIVE_NAME: Record<AppLanguage, string>;
/** Locale dos números e do dinheiro (espanhol usa o formato do português, como o site). */
export declare const NUMBER_LOCALE: Record<AppLanguage, string>;
/** Locale das datas. */
export declare const DATE_LOCALE: Record<AppLanguage, string>;
/**
 * Lê um valor gravado, de navegador ou de cabeçalho `Accept-Language`.
 * Só o primeiro idioma conta; devolve `null` quando não é um dos três.
 */
export declare function normalizeLanguage(value: unknown): AppLanguage | null;
/** O primeiro candidato que vira um idioma; senão `DEFAULT_LANGUAGE`. */
export declare function pickLanguage(...candidates: unknown[]): AppLanguage;
