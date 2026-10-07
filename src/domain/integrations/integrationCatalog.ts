export const INTEGRATION_CATEGORIES = ['Search & analytics', 'Advertising', 'Local', 'Websites & CMS', 'Data & BI', 'Work & alerts', 'CRM'] as const;

export type IntegrationCategory = (typeof INTEGRATION_CATEGORIES)[number];

export type IntegrationDefinition = {
  key: string;
  name: string;
  description: string;
  category: IntegrationCategory;
};

/** Every third-party service Seofied can connect to. Connection state lives per workspace. */
export const INTEGRATION_CATALOG: readonly IntegrationDefinition[] = [
  { key: 'google_search_console', name: 'Google Search Console', description: 'Queries, clicks, indexing', category: 'Search & analytics' },
  { key: 'google_analytics_4', name: 'Google Analytics 4', description: 'Conversions and revenue', category: 'Search & analytics' },
  { key: 'bing_webmaster_tools', name: 'Bing Webmaster Tools', description: 'Bing queries and crawl data', category: 'Search & analytics' },
  { key: 'adobe_analytics', name: 'Adobe Analytics', description: 'Enterprise web analytics', category: 'Search & analytics' },
  { key: 'google_ads', name: 'Google Ads', description: 'Real spend and paid keywords', category: 'Advertising' },
  { key: 'microsoft_ads', name: 'Microsoft Ads', description: 'Bing paid search', category: 'Advertising' },
  { key: 'meta_ads', name: 'Meta Ads', description: 'Social ad spend', category: 'Advertising' },
  { key: 'google_business_profile', name: 'Google Business Profile', description: 'Listings, reviews, local posts', category: 'Local' },
  { key: 'apple_business_connect', name: 'Apple Business Connect', description: 'Apple Maps listings', category: 'Local' },
  { key: 'yelp', name: 'Yelp', description: 'Reviews and listings', category: 'Local' },
  { key: 'wordpress', name: 'WordPress', description: 'Publish drafts, fix on-page issues', category: 'Websites & CMS' },
  { key: 'webflow', name: 'Webflow', description: 'Publish drafts', category: 'Websites & CMS' },
  { key: 'contentful', name: 'Contentful', description: 'Headless CMS publishing', category: 'Websites & CMS' },
  { key: 'shopify', name: 'Shopify', description: 'Product and collection pages', category: 'Websites & CMS' },
  { key: 'bigquery', name: 'BigQuery', description: 'Daily raw data export', category: 'Data & BI' },
  { key: 'snowflake', name: 'Snowflake', description: 'Warehouse export', category: 'Data & BI' },
  { key: 'looker_studio', name: 'Looker Studio', description: 'Live dashboards', category: 'Data & BI' },
  { key: 'power_bi', name: 'Power BI', description: 'Dashboards', category: 'Data & BI' },
  { key: 'tableau', name: 'Tableau', description: 'Dashboards', category: 'Data & BI' },
  { key: 'slack', name: 'Slack', description: 'Alerts and digests', category: 'Work & alerts' },
  { key: 'jira', name: 'Jira', description: 'Fix tickets', category: 'Work & alerts' },
  { key: 'microsoft_teams', name: 'Microsoft Teams', description: 'Alerts and digests', category: 'Work & alerts' },
  { key: 'asana', name: 'Asana', description: 'Tasks', category: 'Work & alerts' },
  { key: 'linear', name: 'Linear', description: 'Tasks', category: 'Work & alerts' },
  { key: 'hubspot', name: 'HubSpot', description: 'Leads from organic search', category: 'CRM' },
  { key: 'salesforce', name: 'Salesforce', description: 'Pipeline from organic search', category: 'CRM' },
];

export function findIntegration(key: string): IntegrationDefinition | undefined {
  return INTEGRATION_CATALOG.find((integration) => integration.key === key);
}

export function integrationDefinition(key: string): IntegrationDefinition {
  const integration = findIntegration(key);
  if (!integration) throw new Error(`Unknown integration "${key}"`);
  return integration;
}

/** The permissions a connection asks for; the last one lets Seofied change things in the connected tool. */
export const INTEGRATION_SCOPES = ['Read reports and metrics', 'Read the list of properties and accounts', 'Write access (publish, create tickets)'] as const;
export type IntegrationScope = (typeof INTEGRATION_SCOPES)[number];
export const DEFAULT_INTEGRATION_SCOPES: readonly IntegrationScope[] = INTEGRATION_SCOPES.slice(0, 2);

/** A workspace's connection to one service. */
export type IntegrationConnection = {
  providerKey: string;
  isConnected: boolean;
  statusDetail: string;
  connectedAt: string | null;
};

export function isConnected(connections: readonly IntegrationConnection[], providerKey: string): boolean {
  return connections.some((connection) => connection.providerKey === providerKey && connection.isConnected);
}
