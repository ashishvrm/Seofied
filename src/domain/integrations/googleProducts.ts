/** Google products Seofied connects to with one Google sign-in. */
export const GOOGLE_PRODUCTS = ['ga4', 'search_console', 'business_profile', 'ads'] as const;
export type GoogleProduct = (typeof GOOGLE_PRODUCTS)[number];

/** Products whose data Seofied can sync today (the others need Google's approval first). */
export const SYNCED_GOOGLE_PRODUCTS = ['ga4', 'search_console'] as const;
export type SyncedGoogleProduct = (typeof SYNCED_GOOGLE_PRODUCTS)[number];

type GoogleProductDefinition = {
  label: string;
  /** The row in the integrations catalog this product lights up. */
  integrationKey: string;
  /** The OAuth scope that grants read access. */
  scope: string;
  /** Why data isn't synced yet, for products that need more than a sign-in. */
  pendingNote?: string;
};

export const GOOGLE_PRODUCT_DEFINITIONS: Record<GoogleProduct, GoogleProductDefinition> = {
  ga4: { label: 'Google Analytics 4', integrationKey: 'google_analytics_4', scope: 'https://www.googleapis.com/auth/analytics.readonly' },
  search_console: { label: 'Search Console', integrationKey: 'google_search_console', scope: 'https://www.googleapis.com/auth/webmasters.readonly' },
  business_profile: {
    label: 'Business Profile',
    integrationKey: 'google_business_profile',
    scope: 'https://www.googleapis.com/auth/business.manage',
    pendingNote: 'Syncing needs Google to approve Business Profile API access for your Google Cloud project.',
  },
  ads: {
    label: 'Google Ads',
    integrationKey: 'google_ads',
    scope: 'https://www.googleapis.com/auth/adwords',
    pendingNote: 'Syncing needs a Google Ads developer token (from your Ads manager account).',
  },
};

export function isGoogleProduct(value: string): value is GoogleProduct {
  return (GOOGLE_PRODUCTS as readonly string[]).includes(value);
}

export function isSyncedGoogleProduct(value: string): value is SyncedGoogleProduct {
  return (SYNCED_GOOGLE_PRODUCTS as readonly string[]).includes(value);
}

/** The Google product behind an integrations-catalog key, if any. */
export function googleProductForIntegration(integrationKey: string): GoogleProduct | null {
  return GOOGLE_PRODUCTS.find((product) => GOOGLE_PRODUCT_DEFINITIONS[product].integrationKey === integrationKey) ?? null;
}

/** A workspace's Google sign-in (the token itself never leaves the server). */
export type GoogleConnection = { id: string; email: string; scopes: string[]; status: 'active' | 'error'; lastError: string; connectedAt: string };

export function connectionCovers(connection: GoogleConnection, product: GoogleProduct): boolean {
  return connection.status === 'active' && connection.scopes.includes(GOOGLE_PRODUCT_DEFINITIONS[product].scope);
}

/** Which GA4 property / Search Console site a client syncs from. */
export type ClientGoogleProperty = {
  product: SyncedGoogleProduct;
  connectionId: string;
  propertyId: string;
  propertyName: string;
  lastSyncedAt: string | null;
  lastSyncStatus: 'never' | 'ok' | 'error';
  lastSyncError: string;
};

/** A property the connected Google account can see, offered when linking a client. */
export type GooglePropertyOption = { connectionId: string; propertyId: string; name: string; detail: string };

export type GoogleProductStatus =
  /** No Google account in the workspace grants this product. */
  | { kind: 'not_connected' }
  /** Connected, but syncing needs Google's approval or a developer token first. */
  | { kind: 'awaiting_google'; note: string; email: string }
  /** Connected, but this client hasn't been linked to a property yet. */
  | { kind: 'not_linked'; email: string }
  | { kind: 'linked'; property: ClientGoogleProperty };

/** Where a client stands with one Google product. */
export function googleProductStatus(
  product: GoogleProduct,
  connections: readonly GoogleConnection[],
  properties: readonly ClientGoogleProperty[],
): GoogleProductStatus {
  const connection = connections.find((candidate) => connectionCovers(candidate, product));
  if (!connection) return { kind: 'not_connected' };
  const pendingNote = GOOGLE_PRODUCT_DEFINITIONS[product].pendingNote;
  if (!isSyncedGoogleProduct(product)) return { kind: 'awaiting_google', note: pendingNote ?? '', email: connection.email };
  const property = properties.find((candidate) => candidate.product === product);
  return property ? { kind: 'linked', property } : { kind: 'not_linked', email: connection.email };
}
