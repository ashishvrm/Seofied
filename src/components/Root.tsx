// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import AipEditOverlay from '@/components/overlays/AipEdit';
import AlOverlay from '@/components/overlays/Al';
import ArWzOverlay from '@/components/overlays/ArWz';
import CnOverlay from '@/components/overlays/Cn';
import CopilotOverlay from '@/components/overlays/Copilot';
import DsOverlay from '@/components/overlays/Ds';
import EdOverlay from '@/components/overlays/Ed';
import PaletteOverlay from '@/components/overlays/Palette';
import ShOverlay from '@/components/overlays/Sh';
import TiOverlay from '@/components/overlays/Ti';
import WzOverlay from '@/components/overlays/Wz';
import AdsScreen from '@/components/screens/Ads';
import AgentsScreen from '@/components/screens/Agents';
import AiScreen from '@/components/screens/Ai';
import AlertsScreen from '@/components/screens/Alerts';
import AnalyticsScreen from '@/components/screens/Analytics';
import AuditScreen from '@/components/screens/Audit';
import BuildScreen from '@/components/screens/Build';
import CitationsScreen from '@/components/screens/Citations';
import CompetitorsScreen from '@/components/screens/Competitors';
import ContentScreen from '@/components/screens/Content';
import DashboardScreen from '@/components/screens/Dashboard';
import GbpScreen from '@/components/screens/Gbp';
import InviteScreen from '@/components/screens/Invite';
import KeywordsScreen from '@/components/screens/Keywords';
import LinksScreen from '@/components/screens/Links';
import LocalScreen from '@/components/screens/Local';
import LoginScreen from '@/components/screens/Login';
import OnboardingScreen from '@/components/screens/Onboarding';
import OverviewScreen from '@/components/screens/Overview';
import PagesScreen from '@/components/screens/Pages';
import PortfolioScreen from '@/components/screens/Portfolio';
import RankingsScreen from '@/components/screens/Rankings';
import ReportsScreen from '@/components/screens/Reports';
import SettingsScreen from '@/components/screens/Settings';
import TasksScreen from '@/components/screens/Tasks';
import TwofaScreen from '@/components/screens/Twofa';
import WriterScreen from '@/components/screens/Writer';

export default function Root({ $v }: { $v: Vals }) {
  return (
    <>
      <div
        data-theme={$v.theme}
        style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', fontFamily: 'var(--sans)', fontSize: '14px', lineHeight: '1.5' }}
      >
        {$v.is?.login ? <LoginScreen $v={$v} /> : null}
        {$v.is?.twofa ? <TwofaScreen $v={$v} /> : null}
        {$v.is?.invite ? <InviteScreen $v={$v} /> : null}
        {$v.is?.onboarding ? <OnboardingScreen $v={$v} /> : null}
        {$v.is?.build ? <BuildScreen $v={$v} /> : null}
        {$v.loadingApp ? (
          <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: '14px' }}>Loading your workspace…</div>
        ) : null}
        {$v.inApp ? (
          <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
            <aside
              style={{
                width: '236px',
                flex: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                padding: '18px 14px',
                height: '100vh',
                overflow: 'auto',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 8px' }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'var(--ink)',
                    color: 'var(--onink)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    font: 'italic 20px/1 var(--serif)',
                  }}
                >
                  s
                </div>
                <span style={{ font: '400 21px var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>seofied</span>
              </div>
              <button
                className="ph-dv6g73"
                onClick={$v.toggleSw}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  textAlign: 'left',
                  background: 'var(--card)',
                  border: '0',
                  borderRadius: '18px',
                  boxShadow: 'var(--shadow)',
                  color: 'var(--text)',
                  padding: '12px 14px',
                  cursor: 'pointer',
                  fontFamily: 'var(--sans)',
                }}
              >
                <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t($v.switcherLabel)}</span>
                <span style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: '15px', color: 'var(--ink)' }}>
                  <span>{$t($v.switcherName)}</span>
                  <span style={{ color: 'var(--muted)' }}>⌄</span>
                </span>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t($v.switcherSub)}</span>
              </button>
              {$v.swOpen ? (
                <Fragment>
                  <div onClick={$v.toggleSw} style={{ position: 'fixed', inset: '0', zIndex: '55' }}></div>
                  <div
                    style={{
                      position: 'fixed',
                      left: '14px',
                      top: '118px',
                      width: '300px',
                      background: 'var(--card)',
                      borderRadius: '22px',
                      boxShadow: '0 24px 60px rgba(20,28,52,.22)',
                      zIndex: '56',
                      padding: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <input
                      value={$val($v.swQ)}
                      onChange={$v.onSwQ}
                      placeholder="Find a client"
                      autoFocus={true}
                      style={{
                        height: '40px',
                        padding: '0 14px',
                        border: '1px solid var(--line2)',
                        borderRadius: '999px',
                        background: 'var(--card)',
                        color: 'var(--text)',
                        font: '14px var(--sans)',
                        marginBottom: '6px',
                      }}
                    />
                    <div style={{ maxHeight: '320px', overflow: 'auto', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      {$arr($v.swClients).map((c: any, $index: number) => (
                        <Fragment key={$index}>
                          <button
                            className="ph-dv6g73"
                            onClick={c?.onClick}
                            style={{
                              display: 'grid',
                              gridTemplateColumns: '10px minmax(0,1fr) auto',
                              gap: '10px',
                              alignItems: 'center',
                              textAlign: 'left',
                              background: 'transparent',
                              border: '0',
                              borderRadius: '12px',
                              padding: '9px 10px',
                              cursor: 'pointer',
                              fontFamily: 'var(--sans)',
                            }}
                          >
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: $s(c?.dot) }}></span>
                            <span>
                              <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink)' }}>{$t(c?.n)}</span>
                              <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t(c?.m)}</span>
                            </span>
                            {c?.cur ? <span style={{ fontSize: '12px', color: 'var(--ink)' }}>✓</span> : null}
                          </button>
                        </Fragment>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '6px', borderTop: '1px solid var(--line)', paddingTop: '8px', marginTop: '4px' }}>
                      <button
                        onClick={$v.swAll}
                        style={{
                          flex: '1',
                          height: '36px',
                          background: 'var(--card2)',
                          border: '0',
                          borderRadius: '999px',
                          color: 'var(--ink)',
                          font: '13px var(--sans)',
                          cursor: 'pointer',
                        }}
                      >
                        All clients
                      </button>
                      <button
                        onClick={$v.swNew}
                        style={{
                          flex: '1',
                          height: '36px',
                          background: 'var(--ink)',
                          border: '0',
                          borderRadius: '999px',
                          color: 'var(--onink)',
                          font: '13px var(--sans)',
                          cursor: 'pointer',
                        }}
                      >
                        New client +
                      </button>
                    </div>
                  </div>
                </Fragment>
              ) : null}
              <nav style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                {$arr($v.navGroups).map((g: any, $index: number) => (
                  <Fragment key={$index}>
                    <div style={{ padding: '10px 14px 4px', fontSize: '11px', color: 'var(--muted)' }}>{$t(g?.g)}</div>
                    {$arr(g?.items).map((it: any, $index: number) => (
                      <Fragment key={$index}>
                        <button
                          className="ph-17gw3v1"
                          onClick={it?.onClick}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            textAlign: 'left',
                            background: $s(it?.bg),
                            boxShadow: $s(it?.shadow),
                            border: '0',
                            borderRadius: '999px',
                            color: $s(it?.color),
                            padding: '7px 14px',
                            font: `${$s(it?.weight)} 14px var(--sans)`,
                            cursor: 'pointer',
                          }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '3px', background: $s(it?.dot) }}></span>
                            {$t(it?.label)}
                          </span>
                          <span
                            style={{
                              fontSize: '11px',
                              minWidth: '20px',
                              textAlign: 'center',
                              borderRadius: '999px',
                              padding: '0 6px',
                              background: $s(it?.badgeBg),
                              color: $s(it?.badgeColor),
                            }}
                          >
                            {$t(it?.badge)}
                          </span>
                        </button>
                      </Fragment>
                    ))}
                  </Fragment>
                ))}
              </nav>
              <div style={{ flex: '1' }}></div>
              <button
                className="ph-17gw3v1"
                onClick={$v.goSettings}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  textAlign: 'left',
                  background: $s($v.setBg),
                  boxShadow: $s($v.setShadow),
                  border: '0',
                  borderRadius: '999px',
                  color: 'var(--text)',
                  padding: '7px 14px',
                  font: '14px var(--sans)',
                  cursor: 'pointer',
                }}
              >
                Settings
              </button>
              <button
                className="ph-17lefk7"
                onClick={$v.openPalette}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'var(--ink)',
                  color: 'var(--onink)',
                  border: '0',
                  borderRadius: '18px',
                  padding: '14px',
                  cursor: 'pointer',
                  fontFamily: 'var(--sans)',
                  textAlign: 'left',
                }}
              >
                <span>
                  <span style={{ display: 'block', fontSize: '14px' }}>Ask Seofied</span>
                  <span style={{ fontSize: '12px', opacity: '.75' }}>Search, jump or ask</span>
                </span>
                <span style={{ fontSize: '11px', border: '1px solid currentColor', borderRadius: '6px', padding: '1px 5px', opacity: '.8' }}>⌘K</span>
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '4px 6px' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'var(--tint2)',
                    color: 'var(--ink)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: '600',
                  }}
                >
                  {$t($v.userInitials)}
                </div>
                <div style={{ flex: '1', minWidth: '0' }}>
                  <div style={{ fontSize: '13px', color: 'var(--ink)' }}>{$t($v.userName)}</div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t($v.userSub)}</div>
                </div>
                <button
                  onClick={$v.goLogin}
                  title="Sign out"
                  style={{ background: 'transparent', border: '0', color: 'var(--muted)', cursor: 'pointer', font: '12px var(--sans)' }}
                >
                  Sign out
                </button>
              </div>
            </aside>
            <div style={{ flex: '1', minWidth: '0', display: 'flex', flexDirection: 'column', height: '100vh', padding: '14px 14px 0 0' }}>
              <header style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '4px 8px 14px', flexWrap: 'wrap' }}>
                <button
                  className="ph-1arelz"
                  onClick={$v.openPalette}
                  style={{
                    flex: '0 1 420px',
                    minWidth: '220px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    height: '42px',
                    padding: '0 8px 0 16px',
                    background: 'var(--card)',
                    border: '1px solid var(--line)',
                    borderRadius: '999px',
                    color: 'var(--muted)',
                    font: '14px var(--sans)',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span>{$t($v.searchPh)}</span>
                  <span style={{ fontSize: '11px', border: '1px solid var(--line2)', borderRadius: '999px', padding: '3px 8px' }}>⌘K</span>
                </button>
                <div style={{ flex: '1' }}></div>
                <div style={{ display: 'flex', background: 'var(--card)', borderRadius: '999px', padding: '3px', border: '1px solid var(--line)' }}>
                  {$arr($v.ranges).map((r: any, $index: number) => (
                    <Fragment key={$index}>
                      <button
                        onClick={r?.onClick}
                        style={{
                          background: $s(r?.bg),
                          color: $s(r?.color),
                          border: '0',
                          borderRadius: '999px',
                          padding: '6px 12px',
                          font: '13px var(--sans)',
                          cursor: 'pointer',
                        }}
                      >
                        {$t(r?.t)}
                      </button>
                    </Fragment>
                  ))}
                </div>
                <button
                  className="ph-17t2asy"
                  onClick={$v.openShare}
                  style={{
                    height: '40px',
                    padding: '0 16px',
                    background: 'var(--card)',
                    border: '1px solid var(--line)',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Share
                </button>
                <div style={{ position: 'relative' }}>
                  {' '}
                  <button
                    onClick={$v.toggleNt}
                    aria-label="Notifications"
                    style={{
                      position: 'relative',
                      width: '40px',
                      height: '40px',
                      background: 'var(--card)',
                      border: '1px solid var(--line)',
                      borderRadius: '50%',
                      color: 'var(--ink)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="17"
                      height="17"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path>
                      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path>
                    </svg>
                    {$v.hasUnread ? (
                      <span
                        style={{
                          position: 'absolute',
                          top: '-3px',
                          right: '-3px',
                          minWidth: '18px',
                          height: '18px',
                          borderRadius: '999px',
                          background: 'var(--warn)',
                          color: 'var(--onink)',
                          fontSize: '10px',
                          fontWeight: '600',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '0 4px',
                        }}
                      >
                        {$t($v.unread)}
                      </span>
                    ) : null}
                  </button>{' '}
                  {$v.ntOpen ? (
                    <Fragment>
                      {' '}
                      <div onClick={$v.toggleNt} style={{ position: 'fixed', inset: '0', zIndex: '55' }}></div>{' '}
                      <div
                        style={{
                          position: 'fixed',
                          right: '16px',
                          top: '64px',
                          width: 'min(360px,calc(100vw - 32px))',
                          background: 'var(--card)',
                          borderRadius: '22px',
                          boxShadow: '0 24px 60px rgba(20,28,52,.22)',
                          zIndex: '56',
                          padding: '10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px 10px' }}>
                          <span style={{ fontSize: '15px', color: 'var(--ink)' }}>Notifications</span>
                          <button
                            onClick={$v.readAll}
                            style={{ background: 'transparent', border: '0', color: 'var(--ink2)', font: '12px var(--sans)', cursor: 'pointer' }}
                          >
                            Mark all read
                          </button>
                        </div>
                        {$arr($v.notifs).map((n: any, $index: number) => (
                          <Fragment key={$index}>
                            <button
                              className="ph-17t2asy"
                              onClick={n?.onClick}
                              style={{
                                display: 'grid',
                                gridTemplateColumns: '10px minmax(0,1fr)',
                                gap: '12px',
                                alignItems: 'start',
                                textAlign: 'left',
                                background: $s(n?.bg),
                                border: '0',
                                borderRadius: '14px',
                                padding: '10px 12px',
                                cursor: 'pointer',
                                fontFamily: 'var(--sans)',
                              }}
                            >
                              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: $s(n?.dot), marginTop: '6px' }}></span>
                              <span>
                                <span style={{ display: 'block', fontSize: '13px', fontWeight: $s(n?.w), color: 'var(--ink)' }}>{$t(n?.t)}</span>
                                <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t(n?.m)}</span>
                              </span>
                            </button>
                          </Fragment>
                        ))}
                      </div>{' '}
                    </Fragment>
                  ) : null}{' '}
                </div>
                <button
                  onClick={$v.toggleTheme}
                  style={{
                    height: '40px',
                    padding: '0 14px',
                    background: 'var(--card)',
                    border: '1px solid var(--line)',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  {$t($v.themeLabel)}
                </button>
                <button
                  onClick={$v.toggleCopilot}
                  style={{
                    height: '40px',
                    padding: '0 16px',
                    background: $s($v.cpBtnBg),
                    border: '1px solid var(--ink)',
                    borderRadius: '999px',
                    color: $s($v.cpBtnColor),
                    font: '500 13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Copilot
                </button>
              </header>
              <main ref={$v.mainRef} style={{ flex: '1', overflow: 'auto', minHeight: '0', padding: '0 8px 40px' }}>
                {$v.is?.portfolio ? <PortfolioScreen $v={$v} /> : null}
                {$v.is?.overview ? <OverviewScreen $v={$v} /> : null}
                {$v.is?.keywords ? <KeywordsScreen $v={$v} /> : null}
                {$v.is?.rankings ? <RankingsScreen $v={$v} /> : null}
                {$v.is?.audit ? <AuditScreen $v={$v} /> : null}
                {$v.is?.ai ? <AiScreen $v={$v} /> : null}
                {$v.is?.links ? <LinksScreen $v={$v} /> : null}
                {$v.is?.competitors ? <CompetitorsScreen $v={$v} /> : null}
                {$v.is?.ads ? <AdsScreen $v={$v} /> : null}
                {$v.is?.content ? <ContentScreen $v={$v} /> : null}
                {$v.is?.reports ? <ReportsScreen $v={$v} /> : null}
                {$v.is?.alerts ? <AlertsScreen $v={$v} /> : null}
                {$v.is?.agents ? <AgentsScreen $v={$v} /> : null}
                {$v.is?.settings ? <SettingsScreen $v={$v} /> : null}
                {$v.is?.pages ? <PagesScreen $v={$v} /> : null}
                {$v.is?.local ? <LocalScreen $v={$v} /> : null}
                {$v.is?.tasks ? <TasksScreen $v={$v} /> : null}
                {$v.is?.citations ? <CitationsScreen $v={$v} /> : null}
                {$v.is?.gbp ? <GbpScreen $v={$v} /> : null}
                {$v.is?.dashboard ? <DashboardScreen $v={$v} /> : null}
                {$v.is?.analytics ? <AnalyticsScreen $v={$v} /> : null}
                {$v.is?.writer ? <WriterScreen $v={$v} /> : null}
              </main>
            </div>
            {$v.copilot ? <CopilotOverlay $v={$v} /> : null}
          </div>
        ) : null}
        {$v.shOpen ? <ShOverlay $v={$v} /> : null}
        {$v.tiOpen ? <TiOverlay $v={$v} /> : null}
        {$v.cnOpen ? <CnOverlay $v={$v} /> : null}
        {$v.edOpen ? <EdOverlay $v={$v} /> : null}
        {$v.wzOpen ? <WzOverlay $v={$v} /> : null}
        {$v.alOpen ? <AlOverlay $v={$v} /> : null}
        {$v.arWz ? <ArWzOverlay $v={$v} /> : null}
        {$v.aipEditOpen ? <AipEditOverlay $v={$v} /> : null}
        {$v.dsOpen ? <DsOverlay $v={$v} /> : null}
        {$v.palette ? <PaletteOverlay $v={$v} /> : null}
        {$v.toast ? (
          <div
            style={{
              position: 'fixed',
              bottom: '24px',
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'var(--ink)',
              color: 'var(--onink)',
              padding: '12px 20px',
              borderRadius: '999px',
              fontSize: '13px',
              boxShadow: '0 12px 30px rgba(20,28,52,.25)',
              zIndex: '70',
              maxWidth: '560px',
            }}
          >
            {$t($v.toast)}
          </div>
        ) : null}
      </div>
    </>
  );
}
