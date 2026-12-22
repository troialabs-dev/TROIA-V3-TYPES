"use strict";
// ============================================================
// EXCLUSÃO DEFINITIVA DE EMPRESA (painel administrativo)
// ============================================================
Object.defineProperty(exports, "__esModule", { value: true });
exports.COMPANY_DELETION_STEP_LABELS = void 0;
/** Textos de tela dos passos (pt-BR). O passo `lock` não aparece na tela. */
exports.COMPANY_DELETION_STEP_LABELS = {
    collect: 'Levantando o que apagar',
    'stop-sources': 'Desligando WhatsApp e automações',
    queues: 'Esvaziando filas',
    external: 'Desligando serviços externos',
    files: 'Apagando arquivos',
    mongo: 'Apagando registros',
    postgres: 'Apagando memória dos agentes',
    redis: 'Limpando cache',
    'final-sweep': 'Conferência final',
};
