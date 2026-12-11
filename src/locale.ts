/**
 * Idiomas da plataforma (tradução, etapa 1).
 * Códigos gravados: `pt-BR`, `en`, `es`. Ao ler, `en-US`, `es-ES` etc. entram como `en` e `es`.
 */
export type AppLanguage = 'pt-BR' | 'en' | 'es';

export const APP_LANGUAGES: readonly AppLanguage[] = ['pt-BR', 'en', 'es'];

export const DEFAULT_LANGUAGE: AppLanguage = 'pt-BR';

export const LANGUAGE_NATIVE_NAME: Record<AppLanguage, string> = {
  'pt-BR': 'Português',
  en: 'English',
  es: 'Español',
};

/** Locale dos números e do dinheiro (espanhol usa o formato do português, como o site). */
export const NUMBER_LOCALE: Record<AppLanguage, string> = {
  'pt-BR': 'pt-BR',
  en: 'en-US',
  es: 'pt-BR',
};

/** Locale das datas. */
export const DATE_LOCALE: Record<AppLanguage, string> = {
  'pt-BR': 'pt-BR',
  en: 'en-US',
  es: 'es-419',
};

/**
 * Lê um valor gravado, de navegador ou de cabeçalho `Accept-Language`.
 * Só o primeiro idioma conta; devolve `null` quando não é um dos três.
 */
export function normalizeLanguage(value: unknown): AppLanguage | null {
  if (typeof value !== 'string') return null;
  const first = (value.split(',')[0] ?? '').split(';')[0] ?? '';
  const primary = (first.trim().toLowerCase().split(/[-_]/)[0] ?? '');
  if (primary === 'pt') return 'pt-BR';
  if (primary === 'en') return 'en';
  if (primary === 'es') return 'es';
  return null;
}

/** O primeiro candidato que vira um idioma; senão `DEFAULT_LANGUAGE`. */
export function pickLanguage(...candidates: unknown[]): AppLanguage {
  for (const candidate of candidates) {
    const language = normalizeLanguage(candidate);
    if (language) return language;
  }
  return DEFAULT_LANGUAGE;
}
