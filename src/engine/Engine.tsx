'use client';

// The Seofied app engine: owns all UI state, turns it into view values for the screens (via
// the ported prototype logic), and connects actions to Supabase, routing and Copilot.
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import Root from '@/components/Root';
import { getBrowserSupabase } from '@/lib/supabase/browserSupabase';
import { clientLogger } from '@/lib/logging/ClientLogger';
import * as Consts from './constants';
import { createLogic, type Logic } from './logic';
import { PERSISTED_KEYS, createClientProject, loadClientData, loadSession, saveContentBody, saveKey, type SaveContext } from './store';
import type { SeofiedData, Session } from './types';
import { DEMO_MODE, loadDemo } from './demo-mode';

// The constants module mirrors the prototype and is loosely typed.
const { APP, COMPS, INTEG, INK, LINE2, MARKETS, MUTE, NAV_GROUPS, NONE, CARD, OB_SITES, ONINK, SCAN, JOBS, SUGG, TINT, TITLES, TOPICS, TXT, WARN, fmt } = Consts as any;

type Props = { screen: string; navigate: (path: string) => void };
type State = Record<string, any>;

const AUTH_SCREENS = new Set(['login', 'twofa', 'invite']);

const INITIAL: State = {
  screen: 'login', theme: 'light', authStage: 'email', email: '', password: '', authErr: '', ssoPct: 0, code: '', trust: true,
  client: '', range: '90D', copilot: false, msgs: [], cpInput: '', cpBusy: false, toast: '', palette: false, pq: '',
  obStep: 0, obName: '', obDomain: '', obScan: 0, obSites: [true, true, true, false], obMk: [true, true, false, false],
  obComps: COMPS.map((c: string[], i: number) => ({ d: c[0], o: c[1], on: i < 4 })), newComp: '', obTopics: [true, true, true, true, true, false, false],
  obInteg: [true, false, true, false], obInvites: [], newInvite: '', newRole: 'Strategist', build: 0,
  opTab: 'best', intent: 'All', kwSel: [], kwOpen: null, aiQ: '', aiOn: false, rkFilter: 'All', rkSel: 3, issueOpen: 'can', issueStatus: {},
  showAllIssues: false, prOpen: 0, done: {},
};

export default class Engine extends React.Component<Props, State> {
  state: State = { ...INITIAL, screen: this.props.screen };
  // Transitional: the legacy engine queries tables outside the typed subset.
  sb: SupabaseClient = getBrowserSupabase() as unknown as SupabaseClient;
  session: Session | null = null;
  clientId = '';
  data: SeofiedData | null = null;
  logic: Logic | null = null;
  cpRef = React.createRef<HTMLDivElement>();
  mainRef = React.createRef<HTMLElement>();
  loading = false;
  // Fields the ported logic stores on the engine instance.
  _ed: HTMLElement | null = null;
  _edHTML: string | null = null;
  _edCb: ((el: HTMLElement | null) => void) | undefined;
  _edScan: (() => void) | undefined;
  _wrI: ReturnType<typeof setInterval> | undefined;
  _wdI: ReturnType<typeof setInterval> | undefined;
  private _mk = 0;
  private bt?: ReturnType<typeof setInterval>;
  private st?: ReturnType<typeof setInterval>;
  private ssoT?: ReturnType<typeof setInterval>;
  private tt?: ReturnType<typeof setTimeout>;
  private saveQueue = new Map<string, { value: any; prev: any }>();
  private saveTimer?: ReturnType<typeof setTimeout>;
  private hydrating = false;

  componentDidMount() {
    this.onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (APP.includes(this.state.screen)) this.setState((p) => ({ palette: !p.palette, pq: '' }));
      } else if (e.key === 'Escape') this.setState({ palette: false, kwOpen: null });
    };
    window.addEventListener('keydown', this.onKey);
    try {
      const t = localStorage.getItem('seofied-theme');
      if (t === 'dark' || t === 'light') this.setState({ theme: t });
    } catch {}
    this.enter(this.props.screen);
    if (!AUTH_SCREENS.has(this.props.screen)) void this.boot();
  }

  componentWillUnmount() {
    window.removeEventListener('keydown', this.onKey);
    clearInterval(this.bt);
    clearInterval(this.st);
    clearInterval(this.ssoT);
    clearTimeout(this.tt);
    clearInterval(this._wrI);
    clearInterval(this._wdI);
    this.flushSaves();
  }

  componentDidUpdate(prevProps: Props, prevState: State) {
    // Back/forward navigation.
    if (prevProps.screen !== this.props.screen && this.props.screen !== this.state.screen) this.go(this.props.screen, false);
    // Keep the Copilot thread scrolled to the newest message.
    const k = this.state.msgs.length + (this.state.cpBusy ? 0.5 : 0) + (this.state.copilot ? 1000 : 0);
    if (k !== this._mk) {
      this._mk = k;
      const el = this.cpRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    }
    if (prevState.theme !== this.state.theme) {
      try {
        localStorage.setItem('seofied-theme', this.state.theme);
      } catch {}
    }
    // Switching client from the switcher loads that client's data.
    if (prevState.client !== this.state.client && this.session && this.state.client) {
      const c = this.session.clients.find((x) => x.name === this.state.client);
      if (c && c.id !== this.clientId) void this.loadClient(c.id);
    }
    // Persist anything that changed.
    if (!this.hydrating && this.data) {
      for (const key of PERSISTED_KEYS) {
        if (prevState[key] !== this.state[key]) {
          const queued = this.saveQueue.get(key);
          this.saveQueue.set(key, { value: this.state[key], prev: queued ? queued.prev : prevState[key] });
        }
      }
      if (this.saveQueue.size) {
        clearTimeout(this.saveTimer);
        this.saveTimer = setTimeout(() => this.flushSaves(), 400);
      }
      // The editor body is saved whenever the editor closes.
      if (prevState.edOpen && !this.state.edOpen && this._edHTML) {
        const id = this.state.ctSel || 'c1';
        const html = this._edHTML;
        this.setState((p) => ({ edBodies: { ...(p.edBodies || {}), [id]: html } }));
        void saveContentBody(this.saveCtx(), id, html).catch((e) => this.reportError(e));
      }
    }
  }

  private onKey: (e: KeyboardEvent) => void = () => {};

  // -------------------------------------------------------------------------
  // Data
  // -------------------------------------------------------------------------
  private saveCtx(): SaveContext {
    return { sb: this.sb, session: this.session!, clientId: this.clientId, data: this.data! };
  }

  private flushSaves() {
    clearTimeout(this.saveTimer);
    if (DEMO_MODE) return this.saveQueue.clear();
    if (!this.saveQueue.size || !this.session) return;
    const ctx = this.saveCtx();
    const items = [...this.saveQueue.entries()];
    this.saveQueue.clear();
    for (const [key, { value, prev }] of items) saveKey(ctx, key, value, prev).catch((e) => this.reportError(e));
  }

  private reportError(e: unknown) {
    clientLogger.error('Saving a change failed', e);
    this.toast('Couldn’t save that change — check your connection and try again.');
  }

  /** Loads the signed-in person, their workspace and the first client. */
  async boot(preferredClient?: string) {
    if (this.loading) return;
    this.loading = true;
    try {
      if (DEMO_MODE) {
        const demo = await loadDemo();
        this.session = demo.session;
        this.data = demo.data;
        this.logic = createLogic(demo.data);
        this.clientId = 'demo-3';
        this.setState({ client: 'Halcyon Health' });
        return;
      }
      const session = await loadSession(this.sb);
      if (!session) {
        // Signed in but not a member of any workspace yet.
        this.session = null;
        this.setState({ authErr: 'Your account isn’t part of a workspace yet. Ask your admin for an invite.' });
        this.go('login');
        return;
      }
      this.session = session;
      const first = session.clients.find((c) => c.id === preferredClient) || session.clients.find((c) => c.name === 'Halcyon Health') || session.clients[0];
      if (first) await this.loadClient(first.id);
    } catch (e) {
      clientLogger.error('Loading the workspace failed', e);
      this.toast('Couldn’t load your workspace. Refresh to try again.');
    } finally {
      this.loading = false;
    }
  }

  async loadClient(clientId: string) {
    if (!this.session || DEMO_MODE) return;
    this.flushSaves();
    const { data, state } = await loadClientData(this.sb, this.session, clientId);
    const name = this.session.clients.find((c) => c.id === clientId)?.name || '';
    this.clientId = clientId;
    this.data = data;
    this.logic = createLogic(data);
    this._edHTML = null;
    // Reset per-client view state, then apply what was saved for this client.
    const reset: State = {};
    for (const k of PERSISTED_KEYS) reset[k] = undefined;
    delete reset.theme;
    delete reset.nm;
    this.hydrating = true;
    this.setState({ ...reset, issueStatus: {}, done: {}, ...state, client: name }, () => {
      this.hydrating = false;
    });
  }

  // -------------------------------------------------------------------------
  // Navigation and small helpers used by the screen logic
  // -------------------------------------------------------------------------
  /** Screen-entry side effects (the prototype's go() without the navigation). */
  private enter(s: string) {
    const extra = s === 'login' ? { authStage: 'email', password: '', code: '', ssoPct: 0 } : {};
    this.setState({ screen: s, palette: false, kwOpen: null, ...extra, ...(s === 'login' ? {} : { authErr: '' }) });
    if (this.mainRef.current) this.mainRef.current.scrollTop = 0;
    if (s === 'build') this.startBuild();
    if (s === 'onboarding') this.setState({ obStep: 0 });
  }

  go(s: string, push = true) {
    if (!TITLES[s]) return;
    this.enter(s);
    if (push) this.props.navigate('/' + s);
    if (!AUTH_SCREENS.has(s) && !this.data && !this.loading) void this.boot();
  }

  toast(t: string) {
    this.setState({ toast: t });
    clearTimeout(this.tt);
    this.tt = setTimeout(() => this.setState({ toast: '' }), 2800);
  }

  startBuild() {
    clearInterval(this.bt);
    this.setState({ build: 0 });
    this.bt = setInterval(() => {
      const b = this.state.build;
      if (b >= 100) return clearInterval(this.bt);
      this.setState({ build: b + 1 });
    }, 70);
  }

  analyze() {
    if (!this.state.obDomain.includes('.')) return this.toast('Enter a domain like example.com');
    this.setState({ obStep: 1, obScan: 0 });
    clearInterval(this.st);
    this.st = setInterval(() => {
      const v = this.state.obScan;
      if (v >= 100) {
        clearInterval(this.st);
        this.setState({ obStep: 2 });
        return;
      }
      this.setState({ obScan: v + 2 });
    }, 45);
  }

  // -------------------------------------------------------------------------
  // Sign-in
  // -------------------------------------------------------------------------
  async authContinue() {
    const st = this.state;
    if (DEMO_MODE) {
      if (st.authStage === 'email') return this.setState({ authStage: 'password', authErr: '' });
      if (st.authStage === 'password') return this.go('twofa');
    }
    if (st.authStage === 'email') {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(st.email)) return this.setState({ authErr: 'That doesn’t look like a work email.' });
      const domain = st.email.split('@')[1].toLowerCase();
      // Route to the company's identity provider when single sign-on is set up for its domain.
      const { data } = await this.sb.auth.signInWithSSO({ domain, options: { redirectTo: location.origin + '/auth/callback?next=/portfolio' } });
      if (data?.url) return this.startSso(data.url);
      return this.setState({ authStage: 'password', authErr: '' });
    }
    if (st.authStage === 'password') {
      if (st.password.length < 8) return this.setState({ authErr: 'Passwords are at least 8 characters.' });
      const { error } = await this.sb.auth.signInWithPassword({ email: st.email, password: st.password });
      if (error) return this.setState({ authErr: error.message === 'Invalid login credentials' ? 'That email and password don’t match.' : error.message });
      this.setState({ password: '' });
      const { data: aal } = await this.sb.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') return this.go('twofa');
      return this.signedIn();
    }
    if (st.authStage === 'reset') {
      if (!/@/.test(st.email)) return this.setState({ authErr: 'Enter the email you sign in with.' });
      const { error } = await this.sb.auth.resetPasswordForEmail(st.email, { redirectTo: location.origin + '/auth/callback?next=/invite' });
      if (error) return this.setState({ authErr: error.message });
      this.setState({ authStage: 'resetSent', authErr: '' });
    }
  }

  /** Google / Microsoft sign-in. Needs the provider enabled in Supabase Auth. */
  async oauth(provider: 'google' | 'azure') {
    if (DEMO_MODE) return this.setState({ authStage: 'password', authErr: '' });
    const { error } = await this.sb.auth.signInWithOAuth({
      provider,
      options: { redirectTo: location.origin + '/auth/callback?next=/portfolio', scopes: provider === 'azure' ? 'email' : undefined },
    });
    if (error) this.setState({ authErr: (provider === 'google' ? 'Google' : 'Microsoft') + ' sign-in isn’t set up for this workspace yet.' });
  }

  startSso(url: string) {
    this.setState({ authStage: 'sso', authErr: '', ssoPct: 0 });
    clearInterval(this.ssoT);
    this.ssoT = setInterval(() => {
      const v = this.state.ssoPct;
      if (v >= 100) {
        clearInterval(this.ssoT);
        location.assign(url);
        return;
      }
      this.setState({ ssoPct: v + 10 });
    }, 60);
  }

  async verifyCode(code: string) {
    if (DEMO_MODE) return this.signedIn();
    const { data: factors } = await this.sb.auth.mfa.listFactors();
    const totp = factors?.totp?.[0];
    if (!totp) return this.signedIn();
    const { error } = await this.sb.auth.mfa.challengeAndVerify({ factorId: totp.id, code });
    if (error) {
      this.setState({ code: '' });
      return this.toast('That code didn’t work. Try the newest one from your app.');
    }
    this.signedIn();
  }

  signedIn() {
    this.data = null;
    this.go('portfolio');
  }

  async signOut() {
    this.flushSaves();
    if (!DEMO_MODE) await this.sb.auth.signOut();
    this.session = null;
    this.data = null;
    this.logic = null;
    this.go('login');
  }

  // -------------------------------------------------------------------------
  // Copilot
  // -------------------------------------------------------------------------
  async send(text: string) {
    text = (text || '').trim();
    if (!text || this.state.cpBusy) return;
    this.setState((s) => ({ msgs: [...s.msgs, { role: 'user', text }], cpInput: '', cpBusy: true, copilot: true, palette: false, pq: '' }));
    let ans: string | null = null;
    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: text, clientId: this.clientId, client: this.state.client, page: TITLES[this.state.screen], history: this.state.msgs.slice(-6) }),
      });
      if (res.ok) ans = ((await res.json()) as { data?: { answer?: string } }).data?.answer || null;
      else clientLogger.warn('Copilot request failed', { status: res.status });
    } catch (e) {
      clientLogger.error('Copilot request failed', e);
      ans = null;
    }
    // Without a live model, preset questions still get the analyst-written answers.
    if (!ans) ans = (this.data?.CANNED as Record<string, string> | undefined)?.[text] || null;
    if (!ans)
      ans = 'I couldn’t reach the AI model just now. From this project’s data: visibility is 34.2% (up 3.1 pts in 90 days), 1,284 keywords are on page one, and the biggest risk is the canonical issue on care.halcyonhealth.com (~18.4K visits/mo). Try again in a moment.';
    this.setState((s) => ({ msgs: [...s.msgs, { role: 'ai', text: ans }], cpBusy: false }));
  }

  // -------------------------------------------------------------------------
  // Onboarding
  // -------------------------------------------------------------------------
  async obNext() {
    const st = this.state;
    if (st.obStep === 2) return this.setState({ obStep: 3 });
    if (st.obStep !== 3 || !this.session) return;
    const name = (st.obName || '').trim() || st.obDomain.split('.')[0];
    if (DEMO_MODE) {
      this.setState({ obName: name });
      return this.go('build');
    }
    try {
      const id = await createClientProject(this.sb, this.session, {
        name,
        domain: st.obDomain,
        sites: OB_SITES.filter((_: unknown, i: number) => st.obSites[i]),
        competitors: st.obComps.filter((c: any) => c.on).map((c: any) => c.d),
        topics: TOPICS.filter((_: unknown, i: number) => st.obTopics[i]),
      });
      const invites = st.obInvites as { e: string; role: string }[];
      if (invites.length) {
        await this.sb.from('project_shares').insert(
          invites.map((v, i) => ({ client_id: id, name: v.e.split('@')[0], email: v.e, role: v.role, status: 'Invited', position: i })),
        );
      }
      this.session.clients = [...this.session.clients, { id, name }];
      this.setState({ obName: name });
      this.go('build');
      await this.loadClient(id);
    } catch (e) {
      clientLogger.error('Creating a client project failed', e);
      this.toast('Couldn’t create the client. Only workspace members can add clients.');
    }
  }

  // -------------------------------------------------------------------------
  // View values
  // -------------------------------------------------------------------------
  renderVals(): Record<string, any> {
    const st = this.state;
    const s = st.screen;
    const set = (k: string) => (e: { target: { value: string } }) => this.setState({ [k]: e.target.value });
    const is: Record<string, boolean> = {};
    Object.keys(TITLES).forEach((k) => (is[k] = s === k));
    const ready = !!this.logic;
    const inApp = APP.includes(s) && ready;
    const pill = (on: boolean) => ({ bg: on ? INK : CARD, color: on ? ONINK : INK, border: on ? INK : LINE2 });
    const tog = (k: string, i: number) => () =>
      this.setState((p) => {
        const a = [...p[k]];
        a[i] = !a[i];
        return { [k]: a };
      });
    const user = this.session;
    const initials = (user?.fullName || 'You').split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase();
    const navGroups = NAV_GROUPS.map(([g, items]: [string, string[][]], gi: number) => ({
      g,
      items: items.map(([id, label, badge]) => {
        const a = id === s;
        return {
          dot: ['var(--c2)', 'var(--c3)', 'var(--c5)', 'var(--c4)', 'var(--c6)'][gi], label, badge, badgeBg: badge ? 'var(--warnbg)' : NONE, badgeColor: WARN,
          bg: a ? CARD : NONE, shadow: a ? 'var(--shadow)' : 'none', color: a ? INK : TXT, weight: a ? 500 : 400, onClick: () => this.go(id),
        };
      }),
    }));
    const setA = s === 'settings';
    const ranges = ['7D', '30D', '90D', '12M'].map((r) => ({ t: r, bg: r === st.range ? INK : NONE, color: r === st.range ? ONINK : MUTE, onClick: () => this.setState({ range: r }) }));
    const stage = {
      email: st.authStage === 'email' || st.authStage === 'reset', password: st.authStage === 'password', sso: st.authStage === 'sso',
      reset: st.authStage === 'reset', resetSent: st.authStage === 'resetSent', canForgot: st.authStage === 'password',
    };
    const codeBoxes = [0, 1, 2, 3, 4, 5].map((i) => ({ ch: st.code[i] || '', border: i === Math.min(st.code.length, 5) ? INK : 'var(--line2)' }));
    const obSteps = ['Website', 'Review', 'Connect'].map((l, i) => {
      const cur = Math.min(2, Math.max(0, st.obStep - 1));
      const a = i === cur, d = i < cur;
      return { n: d ? '✓' : String(i + 1), label: l, bg: a ? INK : CARD, color: a ? ONINK : d ? INK : MUTE, border: a ? INK : 'var(--line)' };
    });
    const ob = { s0: st.obStep === 0, s1: st.obStep === 1, s2: st.obStep === 2, s3: st.obStep === 3 };
    const scanRows = SCAN.map((t: string, i: number) => {
      const lo = i * 25, hi = lo + 25, d = st.obScan >= hi, a = st.obScan >= lo && !d;
      return { t, s: d ? 'Done' : a ? 'Working…' : '', color: d ? INK : MUTE, op: d || a ? 1 : 0.4 };
    });
    const obKw = TOPICS.reduce((a: number, c: [string, number], i: number) => a + (st.obTopics[i] ? c[1] : 0), 0) + 1000;
    const addComp = () => {
      const d = st.newComp.trim();
      if (!d) return;
      this.setState((p) => ({ obComps: [...p.obComps, { d, o: 'added', on: true }], newComp: '' }));
    };
    const addInvite = () => {
      const e = st.newInvite.trim();
      if (!/@/.test(e)) return this.toast('Enter an email to invite.');
      this.setState((p) => ({ obInvites: [...p.obInvites, { e, role: p.newRole }], newInvite: '' }));
    };
    const bp = st.build;
    const buildJobs = JOBS.map(([t, m]: string[], i: number) => {
      const lo = i * 20, hi = lo + 20, d = bp >= hi, a = bp >= lo && !d;
      return { t, m, state: d ? 'Done' : a ? Math.round((bp - lo) * 5) + '%' : 'Queued', color: d ? INK : MUTE, op: d || a ? 1 : 0.45 };
    });
    const msgs = st.msgs.map((m: any) => ({ isUser: m.role === 'user', isAi: m.role === 'ai', text: m.text }));
    const q = st.pq.toLowerCase();
    const goList = [['overview', 'Home', 'Client'], ['keywords', 'Opportunities', 'Client'], ['rankings', 'Rankings', 'Client'], ['ai', 'AI answers', 'Client'], ['competitors', 'Competitors', 'Client'], ['pages', 'Pages', 'Client'], ['local', 'Local', 'Client'], ['tasks', 'Tasks', 'Client'], ['writer', 'AI writer — research & draft', 'Client'], ['analytics', 'Analytics — GA4 & Search Console', 'Client'], ['dashboard', 'Dashboard — all analytics', 'Client'], ['citations', 'Citations', 'Local'], ['gbp', 'Business profiles · reviews · posts', 'Local'], ['audit', 'Site health', 'Client'], ['links', 'Links', 'Client'], ['ads', 'Ads', 'Client'], ['content', 'Content', 'Client'], ['reports', 'Reports', 'Client'], ['alerts', 'Alerts', 'Client'], ['agents', 'Agents', 'Client'], ['portfolio', 'All clients', 'Workspace'], ['settings', 'Settings — team, security, billing, API', 'Workspace'], ['onboarding', 'New client project', 'Action']];
    const pGo = goList
      .filter((g) => !q || g[1].toLowerCase().includes(q))
      .map((g) => ({ t: g[1], sub: g[2], onClick: () => this.go(g[0]) }))
      .concat(!q || 'dark mode light mode theme'.includes(q) ? [{ t: st.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode', sub: 'Preference', onClick: () => this.setState((p) => ({ theme: p.theme === 'dark' ? 'light' : 'dark', palette: false })) }] : []);
    const KWL: any[] = (this.data?.KW as any[]) || [];
    const pKw = q.length > 1 ? KWL.map((k, i) => ({ k, i })).filter(({ k }) => k[0].includes(q)).slice(0, 5).map(({ k, i }) => ({ t: k[0], sub: fmt(k[2]) + ' / mo', onClick: () => { this.go('keywords'); this.setState({ kwOpen: i }); } })) : [];
    const isPort = s === 'portfolio';
    const wsName = user?.workspaceName || 'Workspace';
    const firstName = (user?.fullName || '').split(' ')[0];
    const narrow = typeof window !== 'undefined' && window.innerWidth < 1280;

    const base: Record<string, any> = {
      theme: st.theme, themeLabel: st.theme === 'dark' ? 'Light' : 'Dark', toggleTheme: () => this.setState((p) => ({ theme: p.theme === 'dark' ? 'light' : 'dark' })),
      is, inApp, stage, loadingApp: APP.includes(s) && !ready,
      authPill: stage.password ? 'Step 1 of 2' : stage.sso ? 'Single sign-on' : stage.reset || stage.resetSent ? 'Password reset' : 'Premium & Enterprise',
      authTitleA: stage.password ? 'Welcome back,' : stage.reset ? 'Reset your' : stage.resetSent ? 'Check your' : 'Sign in to',
      authTitleB: stage.password ? (st.email.split('@')[0].split('.')[0].replace(/^./, (c: string) => c.toUpperCase()) || 'there') + '.' : stage.reset ? 'password' : stage.resetSent ? 'inbox' : 'Seofied',
      authSub: stage.password ? 'Enter your password to continue.' : stage.reset ? 'We’ll email you a link that works for 30 minutes.' : stage.resetSent ? 'We sent a reset link to ' + st.email + '. It expires in 30 minutes.' : 'Use your work email. We’ll route you to the right sign-in.',
      forgot: () => this.setState({ authStage: 'reset', authErr: '' }),
      goInvite: (e?: { preventDefault?: () => void }) => { if (e && e.preventDefault) e.preventDefault(); this.go('invite'); },
      invName: st.invName ?? '', onInvName: set('invName'), invPw: st.invPw ?? '', onInvPw: set('invPw'),
      invStrength: (() => {
        const p = st.invPw || '';
        const sc = Number(p.length >= 8) + Number(p.length >= 12) + Number(/[A-Z]/.test(p) && /[a-z]/.test(p)) + Number(/[0-9\W]/.test(p));
        return { w: (sc / 4) * 100 + '%', t: ['Too short', 'Weak', 'Okay', 'Good', 'Strong'][sc], c: sc < 2 ? WARN : INK };
      })(),
      joinWs: async () => {
        if ((st.invPw || '').length < 8) return this.toast('Choose a password with at least 8 characters.');
        const { error } = await this.sb.auth.updateUser({ password: st.invPw, data: { full_name: st.invName || undefined } });
        if (error) return this.toast(error.message === 'Auth session missing!' ? 'Open the link from your invite email to set your password.' : error.message);
        const { data: u } = await this.sb.auth.getUser();
        if (u.user && st.invName) await this.sb.from('profiles').upsert({ user_id: u.user.id, full_name: st.invName });
        this.toast('Welcome to Seofied' + (st.invName ? ', ' + st.invName.split(' ')[0] : '') + '.');
        this.signedIn();
      },
      email: st.email, password: st.password, emailDomain: st.email.split('@')[1] || '', onEmail: set('email'), onPassword: set('password'),
      onAuthKey: (e: KeyboardEvent) => { if (e.key === 'Enter') void this.authContinue(); }, authErr: st.authErr, authContinue: () => void this.authContinue(),
      showContinue: !stage.sso && !stage.resetSent, backToEmail: () => this.setState({ authStage: 'email', password: '', authErr: '' }), ssoPct: st.ssoPct,
      oauthGoogle: () => void this.oauth('google'),
      oauthMicrosoft: () => void this.oauth('azure'),
      goLogin: () => void this.signOut(), goPortfolio: () => this.go('portfolio'), goOverview: () => this.go('overview'),
      codeBoxes, code: st.code,
      onCode: (e: { target: { value: string } }) => {
        const v = e.target.value.replace(/\D/g, '').slice(0, 6);
        this.setState({ code: v });
        if (v.length === 6) setTimeout(() => void this.verifyCode(v), 300);
      },
      toggleTrust: () => this.setState((p) => ({ trust: !p.trust })), trustTrack: st.trust ? INK : 'var(--line2)', trustKnob: st.trust ? 17 : 3,
      obSteps, ob, obName: st.obName, onObName: set('obName'), obDomain: st.obDomain, onObDomain: set('obDomain'),
      onObKey: (e: KeyboardEvent) => { if (e.key === 'Enter') this.analyze(); }, analyze: () => this.analyze(), scanRows,
      obSiteRows: OB_SITES.map(([t, sub]: string[], i: number) => Object.assign({ t, sub, onClick: tog('obSites', i) }, pill(st.obSites[i]))),
      obSitesCount: st.obSites.filter(Boolean).length + ' of ' + OB_SITES.length + ' included',
      obMarketRows: MARKETS.map((t: string, i: number) => Object.assign({ t, onClick: tog('obMk', i) }, pill(st.obMk[i]))),
      obCompRows: st.obComps.map((c: any, i: number) => Object.assign({ t: c.d, o: c.o, onClick: () => this.setState((p) => ({ obComps: p.obComps.map((x: any, j: number) => (j === i ? { ...x, on: !x.on } : x)) })) }, pill(c.on))),
      newComp: st.newComp, onNewComp: set('newComp'), addComp, onCompKey: (e: KeyboardEvent) => { if (e.key === 'Enter') addComp(); },
      obTopicRows: TOPICS.map(([t, n]: [string, number], i: number) => Object.assign({ t, n: fmt(n), onClick: tog('obTopics', i) }, pill(st.obTopics[i]))), obKwTotal: fmt(obKw),
      obNext: () => void this.obNext(), obRestart: () => this.setState({ obStep: 0 }),
      obIntegRows: INTEG.map(([name, desc]: string[], i: number) => {
        const on = st.obInteg[i];
        return { name, desc, label: on ? '✓ Connected' : 'Connect', bg: on ? TINT : CARD, color: INK, border: on ? TINT : LINE2, onClick: tog('obInteg', i) };
      }),
      obInviteRows: st.obInvites.map((v: any, i: number) => ({ e: v.e, role: v.role, onRemove: () => this.setState((p) => ({ obInvites: p.obInvites.filter((_: unknown, j: number) => j !== i) })) })),
      newInvite: st.newInvite, onNewInvite: set('newInvite'), newRole: st.newRole, onNewRole: set('newRole'), addInvite, onInviteKey: (e: KeyboardEvent) => { if (e.key === 'Enter') addInvite(); },
      build: bp, buildPct: bp + '%', buildJobs,
      client: st.client, navGroups, goSettings: () => this.go('settings'), setBg: setA ? CARD : NONE, setShadow: setA ? 'var(--shadow)' : 'none', ranges,
      switcherLabel: isPort ? 'Workspace' : 'Client', switcherName: isPort ? wsName : st.client,
      switcherSub: isPort ? (user?.clients.length || 0) + ' clients' : '3 sites · US, UK',
      searchPh: isPort ? 'Search clients or ask anything…' : 'Search or ask about ' + st.client + '…',
      openPalette: () => this.setState({ palette: true, pq: '' }), closePalette: () => this.setState({ palette: false }), palette: st.palette, pq: st.pq, onPq: set('pq'),
      onPqKey: (e: KeyboardEvent) => { if (e.key === 'Enter' && st.pq.trim()) void this.send(st.pq); }, pAsk: () => void this.send(st.pq), pGo, pKw, hasPKw: pKw.length > 0,
      toggleCopilot: () => this.setState((p) => ({ copilot: !p.copilot })), cpBtnBg: st.copilot ? INK : CARD, cpBtnColor: st.copilot ? ONINK : INK,
      copilot: st.copilot, cp: narrow ? { pos: 'fixed', w: 'min(400px, 100%)', pad: '14px' } : { pos: 'relative', w: '380px', pad: '14px 14px 14px 0' },
      cpContext: (isPort ? wsName : st.client) + ' · ' + TITLES[s], cpName: isPort ? 'your clients' : st.client, cpRef: this.cpRef, mainRef: this.mainRef,
      noMsgs: msgs.length === 0, msgs, cpBusy: st.cpBusy, suggestions: (SUGG[s] || []).map((t: string) => ({ t, onClick: () => void this.send(t) })),
      cpInput: st.cpInput, onCpInput: set('cpInput'),
      onCpKey: (e: KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void this.send(st.cpInput); } },
      sendInput: () => void this.send(st.cpInput), clearChat: () => this.setState({ msgs: [] }),
      toast: st.toast,
      // Signed-in person (the prototype hard-coded Maya Reyes at Northwind Agency).
      userName: user?.fullName || '', userInitials: initials, userSub: wsName + ' · ' + (user?.role || ''), userFirst: firstName, workspaceName: wsName,
      userRoleLine: (user?.role || '') + ' · ' + wsName,
      todayLabel: new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }),
      greeting: (new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening') + (firstName ? ', ' + firstName : '') + '.',
      profName: st.profName ?? user?.fullName ?? '', onProfName: set('profName'),
    };
    if (!this.logic) return base;
    const L = this.logic;
    const vals = Object.assign(base, L.moduleVals(this), L.moduleVals2(this), L.moduleVals3(this), L.moduleVals4(this), L.moduleVals5(this), L.moduleVals6(this), L.moduleVals7(this));
    // Open the editor on the selected piece's saved draft.
    const openEditor = vals.openEditor;
    vals.openEditor = () => {
      const body = (st.edBodies || {})[st.ctSel || 'c1'];
      if (body && !this._ed) this._edHTML = body;
      openEditor();
    };
    vals.saveProfile = async () => {
      const name = (st.profName ?? user?.fullName ?? '').trim();
      if (!user || !name) return this.toast('Enter your name first.');
      const { error } = await this.sb.from('profiles').upsert({ user_id: user.userId, full_name: name, updated_at: new Date().toISOString() });
      if (error) return this.reportError(error);
      user.fullName = name;
      this.setState({ profName: undefined });
      this.toast('Profile saved.');
    };
    return vals;
  }

  render() {
    return <Root $v={this.renderVals()} />;
  }
}
