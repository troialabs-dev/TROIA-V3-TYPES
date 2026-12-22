"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TRANSLATIONS_KEY = exports.SITE_LANGUAGES = void 0;
// ============================================================
// IDIOMAS - Site em três idiomas (pt, en, es)
// ============================================================
/** Idiomas que um site pode servir; `pt` é o idioma base (D1). Tupla para o Zod derivar o enum. */
exports.SITE_LANGUAGES = ['pt', 'en', 'es'];
/** Chave reservada que carrega `ConfigTranslations` dentro de um config (D2). */
exports.TRANSLATIONS_KEY = 'translations';
