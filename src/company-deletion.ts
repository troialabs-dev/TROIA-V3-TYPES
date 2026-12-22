// ============================================================
// EXCLUSÃO DEFINITIVA DE EMPRESA (painel administrativo)
// ============================================================

export type CompanyDeletionStatus = 'running' | 'stopped' | 'completed';

export type CompanyDeletionStep =
  | 'lock'
  | 'collect'
  | 'stop-sources'
  | 'queues'
  | 'external'
  | 'files'
  | 'mongo'
  | 'postgres'
  | 'redis'
  | 'final-sweep';

export type CompanyDeletionBlockReason =
  | 'active_subscription'
  | 'support_channel'
  | 'unclassified_storage'
  | 'already_deleting';

export interface CompanyDeletionBlock {
  reason: CompanyDeletionBlockReason;
  message: string;
  details?: string[];
}

export interface CompanyDeletionPreviewCount {
  key: string;
  label: string;
  count: number;
}

export interface CompanyDeletionPreview {
  companyId: string;
  companyName: string;
  counts: CompanyDeletionPreviewCount[];
  blocks: CompanyDeletionBlock[];
  warnings: string[];
}

export type CompanyDeletionStore =
  | 'mongo'
  | 'gateway'
  | 'postgres'
  | 's3'
  | 'redis'
  | 'queues'
  | 'external';

export interface CompanyDeletionReportItem {
  store: CompanyDeletionStore;
  target: string;
  deleted: number;
  skipped?: number;
  status: 'done' | 'not_confirmed';
  note?: string;
}

export interface CompanyDeletionActor {
  id: string;
  email: string;
  name: string;
}

export interface CompanyDeletionResponse {
  id: string;
  companyId: string;
  companyName: string;
  companyDocument?: string;
  deletedBy: CompanyDeletionActor;
  status: CompanyDeletionStatus;
  currentStep: CompanyDeletionStep;
  progress: number;
  error?: string;
  startedAt: string;
  finishedAt?: string;
  report: CompanyDeletionReportItem[];
}

export interface StartCompanyDeletionRequest {
  confirmName: string;
}

/** Textos de tela dos passos (pt-BR). O passo `lock` não aparece na tela. */
export const COMPANY_DELETION_STEP_LABELS: Record<Exclude<CompanyDeletionStep, 'lock'>, string> = {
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
