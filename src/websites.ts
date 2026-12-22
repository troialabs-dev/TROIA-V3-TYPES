import { ObjectId } from 'mongodb';
import { TenantAwareDocument, PaginationQuery, ListResponse } from './common';

// ============================================================
// IDIOMAS - Site em três idiomas (pt, en, es)
// ============================================================

/** Idiomas que um site pode servir; `pt` é o idioma base (D1). Tupla para o Zod derivar o enum. */
export const SITE_LANGUAGES = ['pt', 'en', 'es'] as const;
export type SiteLanguage = (typeof SITE_LANGUAGES)[number];

/** Idiomas que guardam tradução; `pt` é o próprio config, sem tradução (D2). */
export type TranslatedLanguage = Exclude<SiteLanguage, 'pt'>;

/** Traduções de um config: por idioma, só os campos traduzidos, pelo nome do campo (D2). */
export type ConfigTranslations = Partial<Record<TranslatedLanguage, Record<string, unknown>>>;

/** Chave reservada que carrega `ConfigTranslations` dentro de um config (D2). */
export const TRANSLATIONS_KEY = 'translations' as const;

/** Base de documentos de cada idioma traduzido; pt usa `databaseIds` (D-bases por idioma). */
export interface WebsiteLanguageDatabases {
  en?: string;
  es?: string;
}

// ============================================================
// FIELD SYSTEM - Dynamic form generation
// ============================================================

export type WebsiteFieldType =
  | 'text'
  | 'textarea'
  | 'richtext'
  | 'number'
  | 'boolean'
  | 'select'
  | 'multiselect'
  | 'color'
  | 'image'
  | 'images'
  | 'video'
  | 'url'
  | 'reference'
  | 'funnelStep'
  | 'list'
  | 'object';

export interface ComponentFieldDefinition {
  name: string;
  label: string;
  type: WebsiteFieldType;
  description?: string;
  defaultValue?: unknown;
  required?: boolean;
  placeholder?: string;
  group?: string;
  order?: number;
  /** true = o campo tem versão por idioma no painel (D3); ausente = igual em todos. */
  translatable?: boolean;

  validation?: {
    min?: number;
    max?: number;
    minLength?: number;
    maxLength?: number;
  };

  options?: Array<{ label: string; value: string | number }>;

  referenceConfig?: {
    entity: 'database' | 'funnelStep' | 'team' | 'user' | 'channel' | 'property';
    multiple?: boolean;
    displayField?: string;
    /**
     * Filtro de igualdade aplicado no seletor do editor sobre os campos que a
     * rota de listagem já devolve (ex.: `{ providerId: 'website-widget' }`
     * mostra só canais de widget). Evita rota nova só para estreitar a lista.
     */
    filter?: Record<string, string>;
  };

  subFields?: ComponentFieldDefinition[];

  showIf?: {
    field: string;
    operator: 'eq' | 'neq' | 'exists';
    value: unknown;
  };
}

// ============================================================
// BLOCK SYSTEM - Configurable page components
// ============================================================

export type BlockCategory =
  | 'hero'
  | 'content'
  | 'listing'
  | 'form'
  | 'navigation'
  | 'social'
  | 'media'
  | 'integration'
  | 'footer';

export interface BlockDefinition {
  id: string;
  name: string;
  description: string;
  category: BlockCategory;
  icon: string;
  configSchema: ComponentFieldDefinition[];
  defaultConfig: Record<string, unknown>;
  /** Tradução padrão do `defaultConfig` por idioma (D2). */
  defaultConfigTranslations?: ConfigTranslations;
  maxInstances?: number;
  /** Região de layout na página de imóvel: topo full-width / coluna principal / sidebar sticky / rodapé full-width. Ausente = 'main'. */
  region?: 'top' | 'main' | 'sidebar' | 'bottom';
  version: string;
}

export interface BlockInstance {
  instanceId: string;
  blockId: string;
  config: Record<string, unknown>;
  order: number;
  visible: boolean;
  /**
   * Espelhamento de bloco: pageId da página de origem. Quando setado, o config
   * deste bloco é sobreposto (no read, via WebsitesService.resolveMirrors) pelo
   * config do bloco de mesmo blockId na página de origem. `visible` e `order`
   * continuam locais. 1 nível só — origem que também espelha NÃO é seguida.
   */
  mirrorOf?: string;
  /**
   * true quando o bloco foi adicionado ou duplicado pelo usuário no customizer
   * (pode ser removido). Ausente/false = bloco originado do template — apenas
   * ocultável (visible), nunca deletável. Sem flag em docs antigos = template.
   */
  addedByUser?: boolean;
}

// ============================================================
// MODEL SYSTEM - Template manifests
// ============================================================

export type TemplateSegment =
  | 'real_estate'
  | 'automotive'
  | 'ecommerce'
  | 'portfolio'
  | 'blog'
  | 'landing_page'
  | 'academy';

export interface TemplatePageDefinition {
  id: string;
  name: string;
  defaultRoute: string;
  icon: string;
  defaultBlocks: BlockInstance[];
  requiredBlocks?: string[];
  removable?: boolean;
  /** Página de rota dinâmica por item (ex: detalhe do imóvel). */
  isDynamic?: boolean;
  /** Padrão de rota com placeholder, ex: '/imoveis/:slug'. Só para isDynamic. */
  routePattern?: string;
}

/**
 * Layout pronto de UMA página: blocos já com `style` e `order` preenchidos.
 * Aplicar substitui os blocos da página (o painel confirma antes). Opcional —
 * blog e imobiliário não declaram.
 */
export interface TemplatePagePreset {
  /** 'home-stage', 'home-cinema', ... */
  id: string;
  /** Página do template a que o preset se aplica ('home'). */
  pageId: string;
  name: string;
  description?: string;
  /** '/templates/academy/presets/home-stage.jpg' */
  thumbnail?: string;
  blocks: BlockInstance[];
  /**
   * Valores de `globalConfig` que o preset sugere (ex.: cores claras do layout
   * "Claro"). O painel só aplica com confirmação explícita do usuário.
   */
  suggestedGlobalConfig?: Record<string, unknown>;
}

/** Item de `GET /websites/public/series` — uma trilha com o que a home precisa. */
export interface WebsitePublicSeriesItem {
  name: string;
  /** `slugifyText(name)` — usado em `/series/:slug`. */
  slug: string;
  count: number;
  /** Soma de `data.duration` das aulas publicadas, em segundos. */
  totalDuration: number;
  /** Capa da aula de menor `seriesOrder` que tiver capa. */
  coverImage?: string;
}

export interface TemplateModel {
  id: string;
  name: string;
  description: string;
  version: string;
  segment: TemplateSegment;
  tags: string[];
  previews: {
    thumbnail: string;
    desktop: string;
    mobile: string;
  };

  blocks: BlockDefinition[];
  pages: TemplatePageDefinition[];

  globalConfigSchema: ComponentFieldDefinition[];
  defaultGlobalConfig: Record<string, unknown>;

  /** Idiomas que o modelo sabe servir; ausente = só pt (D1). */
  languages?: SiteLanguage[];
  /** Tradução padrão do `defaultGlobalConfig` por idioma (D2). */
  defaultGlobalConfigTranslations?: ConfigTranslations;

  fonts?: Array<{
    family: string;
    weights: number[];
    source: 'google' | 'custom';
  }>;

  /** Layouts prontos por página (ver `TemplatePagePreset`). */
  presets?: TemplatePagePreset[];
}

// ============================================================
// WEBSITE ENTITY - Stored in database
// ============================================================

/**
 * Posição da marca d'água aplicada às fotos dos imóveis.
 * `tiled` = logo repetida em diagonal (mais difícil de cortar).
 */
export type WatermarkPosition =
  | 'bottom-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'center'
  | 'top-right'
  | 'top-left'
  | 'tiled';

export interface Website extends TenantAwareDocument {
  name: string;
  modelId: string;

  domains: string[];
  databaseIds?: string[];

  globalConfig: Record<string, unknown>;
  pages: WebsitePage[];

  /** Base de documentos de cada idioma traduzido; pt usa `databaseIds` (D-bases por idioma). */
  languageDatabases?: WebsiteLanguageDatabases;

  status: 'draft' | 'published' | 'archived';
  publishedAt?: Date;

  deletedAt?: Date;
}

export interface WebsitePage {
  pageId: string;
  seoConfig?: {
    title?: string;
    description?: string;
    keywords?: string[];
    ogImage?: string;
    /** Tradução do SEO por idioma, chaveada pelo nome do campo (D3). */
    translations?: ConfigTranslations;
  };
  blocks: BlockInstance[];
}

// ============================================================
// RESPONSE TYPES
// ============================================================

export interface WebsiteResponse extends Omit<Website, '_id'> {
  id: string;
}

export interface WebsiteListResponse extends ListResponse<WebsiteResponse> {}

// ============================================================
// PUBLIC API
// ============================================================

export interface WebsitePublicData {
  /** _id do website (string). Não é tenant id; já usado no subdomínio de preview. */
  id: string;
  modelId: string;
  globalConfig: Record<string, unknown>;
  pages: WebsitePage[];
  /** Idiomas que o site serve (pt sempre primeiro); ausente = só pt (D1). */
  languages?: SiteLanguage[];
  /** true quando servido via host de preview ({websiteId}.{app.renderUrl}) */
  isPreview?: boolean;
  /**
   * Endpoint + token para os formulários públicos criarem leads.
   * `url` = app.apiUrl (base da public-api do tenant); `key` = token cru da
   * API key 'Websites' (auto-provisionada). Omitido quando app.apiUrl não setado.
   */
  leadsApi?: { url: string; key: string };
  /**
   * Tracker de visitas. Só a chave PÚBLICA do site (`vs_…`) — nunca credencial.
   * O que separa um site do outro é o header `Origin`, checado no backend.
   */
  views?: { key: string; endpoint: string; scriptUrl: string };
  /**
   * Widget de chat da plataforma, quando o site escolhe um canal de widget.
   * `scriptUrl` vem de `app.widgetUrl` (por tenant) — assim o endereço do
   * widget muda em um lugar só, sem reeditar site por site. Omitido quando o
   * site não escolheu canal ou o tenant não tem `widgetUrl`.
   */
  chatWidget?: { scriptUrl: string; channelId: string; token: string; apiUrl: string };
}

// ============================================================
// REQUEST TYPES
// ============================================================

export interface CreateWebsiteRequest {
  name: string;
  modelId: string;
  domains?: string[];
  databaseIds?: string[];
  globalConfig?: Record<string, unknown>;
  pages?: WebsitePage[];
  /** Base de documentos de cada idioma traduzido (D-bases por idioma). */
  languageDatabases?: WebsiteLanguageDatabases;
}

export interface UpdateWebsiteRequest {
  name?: string;
  domains?: string[];
  databaseIds?: string[];
  globalConfig?: Record<string, unknown>;
  pages?: WebsitePage[];
  /** Base de documentos de cada idioma traduzido (D-bases por idioma). */
  languageDatabases?: WebsiteLanguageDatabases;
  status?: 'draft' | 'published' | 'archived';
}

// ============================================================
// QUERY TYPES
// ============================================================

export interface WebsiteQuery extends PaginationQuery {
  status?: string;
  modelId?: string;
}

/** Opção de imóvel exposta ao seletor de referência (`entity: 'property'`) do editor de sites. */
export interface WebsitePropertyOption {
  id: string;
  label: string;
  code?: string;
  city?: string;
}
