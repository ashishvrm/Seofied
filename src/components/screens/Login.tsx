// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function LoginScreen({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(380px,1fr))', gap: '16px', padding: '16px' }}>
        <div
          style={{
            background: 'radial-gradient(120% 90% at 85% 110%,var(--tint2) 0%,transparent 60%),var(--card)',
            borderRadius: '28px',
            boxShadow: 'var(--shadow)',
            padding: '32px 40px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '40px',
            minHeight: 'calc(100vh - 32px)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--ink)' }}>
            <span style={{ fontWeight: '700' }}>Seofied</span>
            <span>Enterprise search intelligence</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ font: '300 32px/1 var(--sans)', color: 'var(--ink)', letterSpacing: '-0.01em' }}>Welcome to</div>
            <div style={{ font: '400 clamp(80px,11vw,160px)/0.85 var(--sans)', color: 'var(--ink)', letterSpacing: '-0.055em' }}>seofied</div>
            <div style={{ font: '300 20px/1.35 var(--sans)', color: 'var(--ink)', maxWidth: '440px', marginTop: '10px' }}>
              Search intelligence for the <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: '1.15em' }}>projects</em> that matter — not
              the whole internet.
            </div>
          </div>
          <div
            style={{
              borderTop: '1px solid var(--line2)',
              paddingTop: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              gap: '16px',
              fontSize: '12px',
              color: 'var(--ink2)',
            }}
          >
            <span>Premium & Enterprise</span>
            <span>SOC 2 Type II · ISO 27001 · GDPR · HIPAA-ready</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '32px' }}>
          <div style={{ width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  border: '1px solid var(--line2)',
                  borderRadius: '999px',
                  padding: '5px 12px',
                  fontSize: '12px',
                  color: 'var(--ink)',
                  background: 'var(--card)',
                }}
              >
                {$t($v.authPill)}
              </span>
              <button
                onClick={$v.toggleTheme}
                style={{ background: 'transparent', border: '0', color: 'var(--ink2)', font: '13px var(--sans)', cursor: 'pointer' }}
              >
                {$t($v.themeLabel)}
              </button>
            </div>
            <div style={{ font: '300 44px/1.04 var(--sans)', letterSpacing: '-0.025em', color: 'var(--ink)' }}>
              {$t($v.authTitleA)} <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>{$t($v.authTitleB)}</em>
            </div>
            <div style={{ color: 'var(--muted)', fontSize: '15px', marginTop: '-8px' }}>{$t($v.authSub)}</div>
            {$v.stage?.email ? (
              <input
                className="pf-12gscm3"
                value={$val($v.email)}
                onChange={$v.onEmail}
                onKeyDown={$v.onAuthKey}
                placeholder="name@company.com"
                autoFocus={true}
                style={{
                  height: '52px',
                  padding: '0 18px',
                  border: '1px solid var(--line2)',
                  borderRadius: '16px',
                  background: 'var(--card)',
                  color: 'var(--text)',
                  font: '16px var(--sans)',
                }}
              />
            ) : null}
            {$v.stage?.password ? (
              <Fragment>
                <button
                  onClick={$v.backToEmail}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    height: '52px',
                    padding: '0 18px',
                    border: '1px solid var(--line)',
                    borderRadius: '16px',
                    background: 'var(--card2)',
                    color: 'var(--text)',
                    font: '15px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  <span>{$t($v.email)}</span>
                  <span style={{ color: 'var(--ink2)', fontSize: '13px' }}>Change</span>
                </button>
                <input
                  className="pf-12gscm3"
                  type="password"
                  value={$val($v.password)}
                  onChange={$v.onPassword}
                  onKeyDown={$v.onAuthKey}
                  placeholder="Password"
                  autoFocus={true}
                  style={{
                    height: '52px',
                    padding: '0 18px',
                    border: '1px solid var(--line2)',
                    borderRadius: '16px',
                    background: 'var(--card)',
                    color: 'var(--text)',
                    font: '16px var(--sans)',
                  }}
                />
                <button
                  onClick={$v.forgot}
                  style={{
                    alignSelf: 'flex-start',
                    marginTop: '-10px',
                    background: 'transparent',
                    border: '0',
                    padding: '0',
                    color: 'var(--ink2)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Forgot password?
                </button>
              </Fragment>
            ) : null}
            {$v.stage?.resetSent ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  background: 'var(--card)',
                  borderRadius: '20px',
                  padding: '20px',
                  boxShadow: 'var(--shadow)',
                }}
              >
                <div style={{ fontSize: '15px', color: 'var(--ink)' }}>Didn’t get it? Check spam, or ask your admin — some workspaces only allow SSO.</div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={$v.backToEmail}
                    style={{
                      height: '42px',
                      padding: '0 18px',
                      background: 'var(--ink)',
                      border: '0',
                      borderRadius: '999px',
                      color: 'var(--onink)',
                      font: '14px var(--sans)',
                      cursor: 'pointer',
                    }}
                  >
                    Back to sign in
                  </button>
                  <button
                    onClick={$v.forgot}
                    style={{
                      height: '42px',
                      padding: '0 16px',
                      background: 'transparent',
                      border: '1px solid var(--line2)',
                      borderRadius: '999px',
                      color: 'var(--ink)',
                      font: '14px var(--sans)',
                      cursor: 'pointer',
                    }}
                  >
                    Resend
                  </button>
                </div>
              </div>
            ) : null}
            {$v.stage?.sso ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  background: 'var(--card)',
                  borderRadius: '20px',
                  padding: '20px',
                  boxShadow: 'var(--shadow)',
                }}
              >
                <div style={{ fontSize: '15px', color: 'var(--ink)' }}>Your company uses single sign-on.</div>
                <div style={{ height: '4px', borderRadius: '4px', background: 'var(--tint)' }}>
                  <div style={{ height: '4px', borderRadius: '4px', width: `${$s($v.ssoPct)}%`, background: 'var(--ink)' }}></div>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--muted)' }}>Taking you to Okta for {$t($v.emailDomain)}…</div>
              </div>
            ) : null}
            {$v.authErr ? <div style={{ color: 'var(--warn)', fontSize: '13px', marginTop: '-8px' }}>{$t($v.authErr)}</div> : null}
            {$v.showContinue ? (
              <Fragment>
                <button
                  className="ph-17lefk7"
                  onClick={$v.authContinue}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    height: '52px',
                    padding: '0 22px',
                    background: 'var(--ink)',
                    color: 'var(--onink)',
                    border: '0',
                    borderRadius: '999px',
                    font: '500 15px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  <span>Continue</span>
                  <span>→</span>
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px', color: 'var(--muted)' }}>
                  <div style={{ flex: '1', height: '1px', background: 'var(--line2)' }}></div>
                  <span>or</span>
                  <div style={{ flex: '1', height: '1px', background: 'var(--line2)' }}></div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    className="ph-17t2asy"
                    onClick={$v.oauthGoogle}
                    style={{
                      height: '46px',
                      background: 'var(--card)',
                      border: '1px solid var(--line2)',
                      borderRadius: '999px',
                      color: 'var(--ink)',
                      font: '14px var(--sans)',
                      cursor: 'pointer',
                    }}
                  >
                    Google
                  </button>
                  <button
                    className="ph-17t2asy"
                    onClick={$v.oauthMicrosoft}
                    style={{
                      height: '46px',
                      background: 'var(--card)',
                      border: '1px solid var(--line2)',
                      borderRadius: '999px',
                      color: 'var(--ink)',
                      font: '14px var(--sans)',
                      cursor: 'pointer',
                    }}
                  >
                    Microsoft
                  </button>
                </div>
              </Fragment>
            ) : null}
            <div style={{ fontSize: '13px', color: 'var(--muted)' }}>
              We’ll detect single sign-on from your email domain. Invited?{' '}
              <a href="#invite" onClick={$v.goInvite}>
                Accept your invite
              </a>
              .
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
