import 'server-only';
import { z } from 'zod';
import { apiFetch, SocialApiError } from './SocialApiError';

const AUTHORIZE = 'https://www.linkedin.com/oauth/v2/authorization';
const TOKEN = 'https://www.linkedin.com/oauth/v2/accessToken';
const API = 'https://api.linkedin.com/rest';
/** Community Management API: list the pages someone administers and post as them. */
export const LINKEDIN_SCOPES = ['rw_organization_admin', 'w_organization_social', 'r_organization_social'];

export type LinkedInSettings = { clientId: string; clientSecret: string; apiVersion: string };
export type LinkedInOrganization = { urn: string; name: string; pictureUrl: string };
export type PublishedPost = { externalId: string; url: string };

const tokenSchema = z.object({ access_token: z.string().min(1), expires_in: z.number() });

/** LinkedIn's sign-in and versioned REST API, for organization (company) pages. */
export class LinkedInClient {
  constructor(
    private readonly settings: LinkedInSettings,
    private readonly fetcher: typeof fetch = fetch,
  ) {}

  authorizeUrl(state: string, redirectUri: string): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.settings.clientId,
      redirect_uri: redirectUri,
      state,
      scope: LINKEDIN_SCOPES.join(' '),
    });
    return `${AUTHORIZE}?${params}`;
  }

  async exchangeCode(code: string, redirectUri: string): Promise<{ accessToken: string; expiresAt: Date }> {
    const response = await apiFetch(this.fetcher, TOKEN, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
        client_id: this.settings.clientId,
        client_secret: this.settings.clientSecret,
      }),
    });
    const token = tokenSchema.parse(await this.json(response));
    return { accessToken: token.access_token, expiresAt: new Date(Date.now() + token.expires_in * 1000) };
  }

  /** The pages this person administers. */
  async organizations(accessToken: string): Promise<LinkedInOrganization[]> {
    const acls = z
      .object({ elements: z.array(z.object({ organization: z.string() })).default([]) })
      .parse(await this.get(accessToken, '/organizationAcls?q=roleAssignee&role=ADMINISTRATOR&state=APPROVED&count=100'));
    const organizations: LinkedInOrganization[] = [];
    for (const urn of [...new Set(acls.elements.map((element) => element.organization))]) {
      const id = /^urn:li:organization:(\d+)$/.exec(urn)?.[1];
      if (!id) continue;
      const organization = z.object({ localizedName: z.string().default('') }).parse(await this.get(accessToken, `/organizations/${id}`));
      organizations.push({ urn, name: organization.localizedName || `Page ${id}`, pictureUrl: '' });
    }
    return organizations;
  }

  /** Publishes as the page: text, with a link card or an image. */
  async publish(
    accessToken: string,
    organizationUrn: string,
    post: { body: string; linkUrl: string; linkTitle: string; image: Buffer | null },
  ): Promise<PublishedPost> {
    let content: Record<string, unknown> | undefined;
    if (post.image) content = { media: { id: await this.uploadImage(accessToken, organizationUrn, post.image) } };
    else if (post.linkUrl) content = { article: { source: post.linkUrl, title: post.linkTitle } };
    const response = await apiFetch(this.fetcher, `${API}/posts`, {
      method: 'POST',
      headers: this.headers(accessToken, { 'content-type': 'application/json' }),
      body: JSON.stringify({
        author: organizationUrn,
        commentary: escapeCommentary(post.body),
        visibility: 'PUBLIC',
        distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
        lifecycleState: 'PUBLISHED',
        isReshareDisabledByAuthor: false,
        ...(content ? { content } : {}),
      }),
    });
    if (!response.ok) await this.fail(response);
    const urn = response.headers.get('x-restli-id') ?? response.headers.get('x-linkedin-id') ?? '';
    return { externalId: urn, url: urn ? `https://www.linkedin.com/feed/update/${urn}/` : '' };
  }

  private async uploadImage(accessToken: string, owner: string, image: Buffer): Promise<string> {
    const initialized = z.object({ value: z.object({ uploadUrl: z.url(), image: z.string() }) }).parse(
      await this.json(
        await apiFetch(this.fetcher, `${API}/images?action=initializeUpload`, {
          method: 'POST',
          headers: this.headers(accessToken, { 'content-type': 'application/json' }),
          body: JSON.stringify({ initializeUploadRequest: { owner } }),
        }),
      ),
    );
    const uploaded = await apiFetch(this.fetcher, initialized.value.uploadUrl, {
      method: 'PUT',
      headers: { authorization: `Bearer ${accessToken}` },
      body: new Uint8Array(image),
    });
    if (!uploaded.ok) await this.fail(uploaded);
    return initialized.value.image;
  }

  private async get(accessToken: string, path: string): Promise<unknown> {
    return this.json(await apiFetch(this.fetcher, `${API}${path}`, { headers: this.headers(accessToken) }));
  }

  private headers(accessToken: string, extra: Record<string, string> = {}): Record<string, string> {
    return { authorization: `Bearer ${accessToken}`, 'linkedin-version': this.settings.apiVersion, 'x-restli-protocol-version': '2.0.0', ...extra };
  }

  private async json(response: Response): Promise<unknown> {
    if (!response.ok) await this.fail(response);
    return response.json();
  }

  private async fail(response: Response): Promise<never> {
    const payload = (await response.json().catch(() => ({}))) as { message?: string; error_description?: string };
    const message = payload.message ?? payload.error_description ?? `LinkedIn answered ${response.status}.`;
    throw new SocialApiError(`LinkedIn: ${message}`, response.status, response.status === 401);
  }
}

/** LinkedIn's "little text" format treats some characters as markup; escape them so text appears as written. */
export function escapeCommentary(text: string): string {
  return text.replace(/[\\|{}@[\]()<>#*_~]/g, (character) => `\\${character}`);
}
