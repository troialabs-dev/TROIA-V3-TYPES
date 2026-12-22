/**
 * Saved views ("Visões salvas") — named filter/sort/column presets per list screen.
 */
export type SavedViewScope = 'private' | 'company';
export type TableDensity = 'comfortable' | 'compact';

/** Token that stands for "the logged-in user" inside a saved view. */
export const ME_TOKEN = '@eu';

export const SAVED_VIEW_LIMITS = {
  name: 60,
  perUserPerScreen: 50,
  favorites: 20,
  configBytes: 20480,
} as const;

export interface SavedViewColumns {
  order: string[];
  hidden: string[];
}

export interface SavedViewConfig {
  filters?: Record<string, unknown>;
  search?: string;
  sort?: { key: string; dir: 'asc' | 'desc' };
  mode?: string;
  /** ME_TOKEN or a user id (the avatar facepile). */
  people?: string;
  columns?: SavedViewColumns;
  density?: TableDensity;
  context?: { funnelId?: string; pipelineId?: string; teamId?: string };
}

export interface SavedViewResponse {
  id: string;
  screen: string;
  name: string;
  scope: SavedViewScope;
  ownerId: string;
  ownerName: string | null;
  canEdit: boolean;
  config: SavedViewConfig;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSavedViewRequest {
  screen: string;
  name: string;
  scope: SavedViewScope;
  config: SavedViewConfig;
}

export interface UpdateSavedViewRequest {
  name?: string;
  scope?: SavedViewScope;
  config?: SavedViewConfig;
}

export interface SavedViewPreferences {
  screen: string;
  favoriteIds: string[];
  defaultViewId: string | null;
}

export interface UpdateSavedViewPreferencesRequest {
  screen: string;
  favoriteIds?: string[];
  defaultViewId?: string | null;
}

export interface SavedViewListResponse {
  items: SavedViewResponse[];
  preferences: SavedViewPreferences;
}
