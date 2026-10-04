// Loading and saving Seofied data in Supabase.
//
// The screens work with the same shapes the prototype used (tuples and small objects), so this
// module translates between those shapes and database rows in both directions.
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { ClientRef, SeofiedData, Session } from './types';

type Row = Record<string, any>;
type State = Record<string, any>;

// ---------------------------------------------------------------------------
// Which engine state keys are saved where
// ---------------------------------------------------------------------------

/** Per-client settings kept as JSON in client_settings. */
export const CLIENT_SETTING_KEYS = [
  'done', 'bots', 'llms', 'dirFix', 'qa', 'attrs', 'gbDesc', 'lkList', 'lgN', 'lgSp', 'lgFreq', 'lgDev', 'lgCenter',
  'rpW', 'dbW', 'watch', 'lnSent', 'apDone', 'agMode', 'agOff', 'monA', 'linkOn', 'pwOn', 'linkE', 'ntRead', 'rpWhite', 'rqMsg',
];
/** Workspace-wide settings kept as JSON in workspace_settings (admin only). */
export const WORKSPACE_SETTING_KEYS = ['sec', 'sess', 'brandC', 'aiDc', 'aiCap'];
/** Personal preferences kept as JSON in user_settings. */
export const USER_SETTING_KEYS = ['theme', 'nm'];

/** Ordered lists the UI edits as a whole; saved with replace_rows(). */
const LISTS: Record<string, { table: string; scope: 'client' | 'workspace'; toRow: (x: any, i: number) => Row; fromRow: (r: Row) => any }> = {
  trList: {
    table: 'tracked_keywords',
    scope: 'client',
    toRow: (x, i) => ({ keyword: x.k, tags: x.tags, location: x.loc, device: x.dev, frequency: x.freq, added_label: x.added, position: i }),
    fromRow: (r) => ({ k: r.keyword, tags: r.tags, loc: r.location, dev: r.device, freq: r.frequency, added: r.added_label }),
  },
  rules: {
    table: 'alert_rules',
    scope: 'client',
    toRow: (x, i) => ({ rule: x[0], channel: x[1], enabled: !!x[2], position: i }),
    fromRow: (r) => [r.rule, r.channel, r.enabled],
  },
  shPeople: {
    table: 'project_shares',
    scope: 'client',
    toRow: (x, i) => ({ name: x.n, email: x.e, role: x.role, status: x.s, position: i }),
    fromRow: (r) => ({ n: r.name, e: r.email, role: r.role, s: r.status }),
  },
  gbList: {
    table: 'gbp_listings',
    scope: 'client',
    toRow: (x, i) => ({ name: x.n, type: x.type, location: x.loc, status: x.s, rating: x.r, reviews_count: x.rev, health: x.h, position: i }),
    fromRow: (r) => ({ n: r.name, type: r.type, loc: r.location, s: r.status, r: Number(r.rating), rev: r.reviews_count, h: r.health }),
  },
  arList: {
    table: 'review_auto_rules',
    scope: 'client',
    toRow: (x, i) => ({ name: x.n, stars: x.stars, keywords: x.kw, source: x.src, action: x.act, tone: x.tone, delay: x.delay, enabled: !!x.on, replies_count: x.cnt, position: i }),
    fromRow: (r) => ({ n: r.name, stars: r.stars, kw: r.keywords, src: r.source, act: r.action, tone: r.tone, delay: r.delay, on: r.enabled, cnt: r.replies_count }),
  },
  posts: {
    table: 'gbp_posts',
    scope: 'client',
    toRow: (x, i) => ({ title: x.t, type: x.type, location: x.loc, when_label: x.when, status: x.s, views_label: x.v, position: i }),
    fromRow: (r) => ({ t: r.title, type: r.type, loc: r.location, when: r.when_label, s: r.status, v: r.views_label }),
  },
  camps: {
    table: 'citation_campaigns',
    scope: 'client',
    toRow: (x, i) => ({ name: x.n, location: x.loc, type: x.type, live: x.live, submitted: x.sub, total: x.tot, status: x.s, owner: x.own, due_label: x.due, position: i }),
    fromRow: (r) => ({ n: r.name, loc: r.location, type: r.type, live: r.live, sub: r.submitted, tot: r.total, s: r.status, own: r.owner, due: r.due_label }),
  },
  pros: {
    table: 'outreach_prospects',
    scope: 'client',
    toRow: (x, i) => ({ domain: x.d, contact: x.c, authority: x.a, stage: x.st, last_label: x.last, campaign: x.camp, position: i }),
    fromRow: (r) => ({ d: r.domain, c: r.contact, a: r.authority, st: r.stage, last: r.last_label, camp: r.campaign }),
  },
  dsList: {
    table: 'report_schedules',
    scope: 'client',
    toRow: (x, i) => ({ cadence_label: x[0], format: x[1], recipients: x[2], position: i }),
    fromRow: (r) => [r.cadence_label, r.format, r.recipients],
  },
  keys: {
    table: 'api_keys',
    scope: 'workspace',
    toRow: (x, i) => ({ name: x[0], masked_key: x[1], meta_label: x[2], position: i }),
    fromRow: (r) => [r.name, r.masked_key, r.meta_label],
  },
  tmList: {
    table: 'team_members',
    scope: 'workspace',
    toRow: (x, i) => ({ name: x.n, email: x.e, role: x.role, access_label: x.access, last_active_label: x.last, status: x.s, position: i }),
    fromRow: (r) => ({ n: r.name, e: r.email, role: r.role, access: r.access_label, last: r.last_active_label, s: r.status }),
  },
};

/** Keys whose list default lives in the data (D) rather than in engine state. */
const LIST_DEFAULT_IN_DATA: Record<string, string> = {
  rules: 'RULES0', shPeople: 'SH0', gbList: 'GBL0', arList: 'AR0', posts: 'POSTS0', camps: 'CAMPS0', pros: 'PROS0', keys: 'KEYS0',
};

export const PERSISTED_KEYS = [
  ...CLIENT_SETTING_KEYS, ...WORKSPACE_SETTING_KEYS, ...USER_SETTING_KEYS, ...Object.keys(LISTS),
  'tkDone', 'alRes', 'ctCol', 'ctDraft', 'rvRep', 'issueStatus', 'ig3', 'aipOn', 'aipKey', 'aiJobs',
];

// ---------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------

export async function loadSession(sb: SupabaseClient): Promise<Session | null> {
  const { data: auth } = await sb.auth.getUser();
  const user = auth.user;
  if (!user) return null;
  const { data: wu } = await sb.from('workspace_users').select('workspace_id, role, workspaces(name)').eq('user_id', user.id).limit(1).maybeSingle();
  if (!wu) return null;
  const [{ data: profile }, { data: clients }] = await Promise.all([
    sb.from('profiles').select('full_name').eq('user_id', user.id).maybeSingle(),
    sb.from('clients').select('id, name').eq('workspace_id', wu.workspace_id).order('position'),
  ]);
  return {
    userId: user.id,
    email: user.email || '',
    fullName: profile?.full_name || (user.user_metadata?.full_name as string) || (user.email || '').split('@')[0],
    role: wu.role,
    workspaceId: wu.workspace_id,
    workspaceName: (wu.workspaces as unknown as { name: string } | null)?.name || 'Workspace',
    clients: (clients || []) as ClientRef[],
  };
}

function check<T>(res: { data: T | null; error: { message: string } | null }, what: string): T {
  if (res.error) throw new Error(what + ': ' + res.error.message);
  return (res.data || []) as T;
}

/** Loads everything the screens need for one client. Returns the data plus saved engine state. */
export async function loadClientData(sb: SupabaseClient, session: Session, clientId: string): Promise<{ data: SeofiedData; state: State }> {
  const ws = session.workspaceId;
  const byClient = (t: string) => sb.from(t).select('*').eq('client_id', clientId).order('position');
  const byWs = (t: string) => sb.from(t).select('*').eq('workspace_id', ws);

  const [clientRows, wsData, wsSettings, team, apiKeys, integ, aiProv, aiJobs, userSet, cData, cSet, ...lists] = await Promise.all([
    sb.from('clients').select('*').eq('workspace_id', ws).order('position'),
    byWs('workspace_datasets'),
    byWs('workspace_settings'),
    byWs('team_members').order('position'),
    byWs('api_keys').order('position'),
    byWs('integrations'),
    byWs('ai_providers').order('position'),
    byWs('ai_job_routing'),
    sb.from('user_settings').select('*').eq('user_id', session.userId),
    sb.from('client_datasets').select('key, data').eq('client_id', clientId),
    sb.from('client_settings').select('key, value').eq('client_id', clientId),
    byClient('tracked_keywords'),
    byClient('tasks'),
    byClient('alerts'),
    byClient('alert_rules'),
    byClient('project_shares'),
    byClient('content_items'),
    byClient('site_issues'),
    byClient('reviews'),
    byClient('gbp_listings'),
    byClient('review_auto_rules'),
    byClient('gbp_posts'),
    byClient('citation_campaigns'),
    byClient('outreach_prospects'),
    byClient('report_schedules'),
  ]);
  const [kw, tasks, alerts, rules, shares, content, issues, reviews, gbl, arules, posts, camps, pros, scheds] = lists.map((r, i) => check<Row[]>(r as never, 'list ' + i));

  const D: Record<string, any> = {};
  for (const r of check<Row[]>(wsData as never, 'workspace_datasets')) D[r.key] = r.data;

  // A brand-new client has no imported analytics yet. Until its first sync finishes, its
  // screens use the workspace's sample client so they are never empty.
  let clientDatasets = check<Row[]>(cData as never, 'client_datasets');
  if (!clientDatasets.length) {
    const { data: any1 } = await sb.from('client_datasets').select('client_id').limit(1).maybeSingle();
    if (any1) clientDatasets = check<Row[]>((await sb.from('client_datasets').select('key, data').eq('client_id', any1.client_id)) as never, 'client_datasets');
  }
  for (const r of clientDatasets) D[r.key] = r.data;

  // Clients list (portfolio, switcher, keyword allocation).
  D.CLIENTS = check<Row[]>(clientRows as never, 'clients').map((c) => [
    c.name, c.industry, c.sites_count, Number(c.visibility), Number(c.visibility_delta), c.page_one_keywords, c.health, c.ai_share, c.attention_level, c.status_note,
  ]);

  // Rows whose shape the screens read directly.
  D.TASKS0 = tasks.map((t) => [t.id, t.title, t.module, t.owner, t.due_label, t.priority, t.done]);
  D.ALERTS = alerts.map((a) => ({ id: a.id, t: a.title, m: a.message, time: a.time_label, sev: a.severity, go: a.go_screen, b: a.button_label }));
  D.CT = content.map((c) => ({ id: c.id, t: c.title, kw: c.keyword, col: c.stage, owner: c.owner, score: c.score, src: c.source, vol: c.volume_label }));
  D.CT_TOPIC = Object.fromEntries(content.map((c) => [c.id, c.topic]));
  D.CT_DUE = Object.fromEntries(content.map((c) => [c.id, c.due_day]));
  D.ISSUES = issues.map((i) => i.data);
  D.REVIEWS = reviews.map((r) => ({ id: r.id, n: r.author, r: r.rating, src: r.source, loc: r.location, ago: r.ago_label, t: r.body, rep: r.replied }));
  const listRows: Record<string, Row[]> = { trList: kw, rules, shPeople: shares, gbList: gbl, arList: arules, posts, camps, pros, dsList: scheds, keys: check<Row[]>(apiKeys as never, 'api_keys'), tmList: check<Row[]>(team as never, 'team_members') };
  for (const [key, dataKey] of Object.entries(LIST_DEFAULT_IN_DATA)) D[dataKey] = listRows[key].map(LISTS[key].fromRow);
  D.MEMBERS = listRows.tmList.map((m) => [m.name, m.email, m.role, m.access_label, m.last_active_label]);
  const prov = check<Row[]>(aiProv as never, 'ai_providers');
  if (prov.length) D.AIP = prov.map((p) => [p.provider, p.name, p.description, p.masked_key, p.enabled ? 1 : 0]);
  const routing = Object.fromEntries(check<Row[]>(aiJobs as never, 'ai_job_routing').map((j) => [j.job, j.provider]));
  if (Array.isArray(D.AIP_JOBS)) D.AIP_JOBS = D.AIP_JOBS.map((j: any[]) => [j[0], j[1], routing[j[0]] || j[2]]);

  // Saved engine state.
  const state: State = {};
  for (const r of check<Row[]>(wsSettings as never, 'workspace_settings')) state[r.key] = r.value;
  for (const r of check<Row[]>(userSet as never, 'user_settings')) state[r.key] = r.value;
  for (const r of check<Row[]>(cSet as never, 'client_settings')) state[r.key] = r.value;
  // Lists whose default is computed inside the screen logic need to start from the saved rows.
  if (kw.length) state.trList = kw.map(LISTS.trList.fromRow);
  if (listRows.tmList.length) state.tmList = listRows.tmList.map(LISTS.tmList.fromRow);
  if (scheds.length) state.dsList = scheds.map(LISTS.dsList.fromRow);
  state.alRes = Object.fromEntries(alerts.filter((a) => a.resolved).map((a) => [a.id, true]));
  state.ctDraft = Object.fromEntries(content.filter((c) => c.has_draft).map((c) => [c.id, true]));
  state.issueStatus = Object.fromEntries(issues.filter((i) => i.status).map((i) => [i.id, i.status]));
  state.ig3 = Object.fromEntries(check<Row[]>(integ as never, 'integrations').map((r) => [r.name, r.connected]));
  state.edBodies = Object.fromEntries(content.filter((c) => c.body_html).map((c) => [c.id, c.body_html]));

  return { data: D as SeofiedData, state };
}

// ---------------------------------------------------------------------------
// Saving
// ---------------------------------------------------------------------------

export type SaveContext = { sb: SupabaseClient; session: Session; clientId: string; data: SeofiedData };

async function ok(p: PromiseLike<{ error: { message: string } | null }>, what: string) {
  const { error } = await p;
  if (error) throw new Error(what + ': ' + error.message);
}

/** Saves one changed engine state key. `prev` is the value before the change. */
export async function saveKey(ctx: SaveContext, key: string, value: any, prev: any): Promise<void> {
  const { sb, session, clientId } = ctx;
  const now = new Date().toISOString();
  if (CLIENT_SETTING_KEYS.includes(key))
    return ok(sb.from('client_settings').upsert({ client_id: clientId, key, value: value ?? null, updated_at: now }), key);
  if (WORKSPACE_SETTING_KEYS.includes(key))
    return ok(sb.from('workspace_settings').upsert({ workspace_id: session.workspaceId, key, value: value ?? null, updated_at: now }), key);
  if (USER_SETTING_KEYS.includes(key)) return ok(sb.from('user_settings').upsert({ user_id: session.userId, key, value: value ?? null, updated_at: now }), key);

  const list = LISTS[key];
  if (list) {
    const owner = list.scope === 'client' ? clientId : session.workspaceId;
    return ok(sb.rpc('replace_rows', { p_table: list.table, p_owner: owner, p_rows: (value || []).map(list.toRow) }), key);
  }

  // Per-row flags: save only the entries that changed.
  const changed = (v: Record<string, any> = {}, p: Record<string, any> = {}) => Object.keys(v).filter((k) => v[k] !== p[k]);
  const patch = (table: string, keyCol: string, ids: string[], row: (id: string) => Row, owner: Row) =>
    Promise.all(ids.map((id) => ok(sb.from(table).update(row(id)).match({ ...owner, [keyCol]: id }), table)));
  const c = { client_id: clientId };
  switch (key) {
    case 'tkDone':
      await patch('tasks', 'id', changed(value, prev), (id) => ({ done: !!value[id] }), c);
      return;
    case 'alRes':
      await patch('alerts', 'id', changed(value, prev), (id) => ({ resolved: !!value[id] }), c);
      return;
    case 'ctCol':
      await patch('content_items', 'id', changed(value, prev), (id) => ({ stage: value[id] }), c);
      return;
    case 'ctDraft':
      await patch('content_items', 'id', changed(value, prev), (id) => ({ has_draft: !!value[id] }), c);
      return;
    case 'rvRep':
      await patch('reviews', 'id', changed(value, prev), (id) => ({ replied: !!value[id] }), c);
      return;
    case 'issueStatus':
      await patch('site_issues', 'id', changed(value, prev), (id) => ({ status: value[id] || '' }), c);
      return;
    case 'ig3': {
      const rows = changed(value, prev).map((name) => ({ workspace_id: session.workspaceId, name, connected: !!value[name], updated_at: now }));
      if (rows.length) await ok(sb.from('integrations').upsert(rows), 'integrations');
      return;
    }
    case 'aipOn':
    case 'aipKey': {
      const ids = changed(value, prev);
      const col = key === 'aipOn' ? 'enabled' : 'masked_key';
      await patch('ai_providers', 'provider', ids, (id) => ({ [col]: key === 'aipOn' ? !!value[id] : value[id] }), { workspace_id: session.workspaceId });
      return;
    }
    case 'aiJobs': {
      const rows = changed(value, prev).map((job) => ({ workspace_id: session.workspaceId, job, provider: value[job] }));
      if (rows.length) await ok(sb.from('ai_job_routing').upsert(rows), 'ai_job_routing');
      return;
    }
  }
}

/** Saves the editor's HTML for a content piece. */
export function saveContentBody(ctx: SaveContext, contentId: string, html: string) {
  return ok(ctx.sb.from('content_items').update({ body_html: html, has_draft: true }).match({ client_id: ctx.clientId, id: contentId }), 'content body');
}

/** Creates a client from the onboarding flow and returns its id. */
export async function createClientProject(
  sb: SupabaseClient,
  session: Session,
  input: { name: string; domain: string; sites: [string, string][]; competitors: string[]; topics: [string, number][] },
): Promise<string> {
  const { data, error } = await sb
    .from('clients')
    .insert({
      workspace_id: session.workspaceId,
      name: input.name,
      primary_domain: input.domain,
      sites_count: Math.max(1, input.sites.length),
      status_note: 'Setting up — first data arriving.',
      position: session.clients.length,
    })
    .select('id')
    .single();
  if (error) throw new Error('create client: ' + error.message);
  const id = data.id as string;
  await Promise.all([
    input.sites.length && ok(sb.from('client_domains').insert(input.sites.map(([domain, label], i) => ({ client_id: id, domain, label, position: i }))), 'domains'),
    input.competitors.length && ok(sb.from('client_competitors').insert(input.competitors.map((domain, i) => ({ client_id: id, domain, position: i }))), 'competitors'),
    input.topics.length && ok(sb.from('client_topics').insert(input.topics.map(([name, n], i) => ({ client_id: id, name, keyword_count: n, position: i }))), 'topics'),
  ]);
  return id;
}
