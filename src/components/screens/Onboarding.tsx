// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function OnboardingScreen({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', padding: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '8px 16px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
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
            <span style={{ font: '400 20px var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>seofied</span>
          </div>
          <div style={{ flex: '1', display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {$arr($v.obSteps).map((x: any, $index: number) => (
              <Fragment key={$index}>
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    borderRadius: '999px',
                    padding: '6px 14px',
                    fontSize: '13px',
                    background: $s(x?.bg),
                    color: $s(x?.color),
                    border: `1px solid ${$s(x?.border)}`,
                  }}
                >
                  <span style={{ opacity: '.7' }}>{$t(x?.n)}</span>
                  {$t(x?.label)}
                </span>
              </Fragment>
            ))}
          </div>
          <button
            onClick={$v.goPortfolio}
            style={{ background: 'transparent', border: '0', color: 'var(--ink2)', font: '13px var(--sans)', cursor: 'pointer' }}
          >
            Cancel
          </button>
        </div>
        <div style={{ flex: '1', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: '24px 0 48px' }}>
          <div style={{ width: '100%', maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {$v.ob?.s0 ? (
              <Fragment>
                <div style={{ font: '300 52px/1.02 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
                  Let’s start with a <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>website.</em>
                </div>
                <div style={{ fontSize: '16px', color: 'var(--muted)', maxWidth: '520px' }}>
                  Give us one domain. Seofied finds the rest — sister sites, markets, competitors and topics — so you only have to confirm.
                </div>
                <div
                  style={{
                    background: 'var(--card)',
                    borderRadius: '24px',
                    boxShadow: 'var(--shadow)',
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                  }}
                >
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Client name</span>
                    <input
                      className="pf-12gscm3"
                      value={$val($v.obName)}
                      onChange={$v.onObName}
                      style={{
                        height: '50px',
                        padding: '0 16px',
                        border: '1px solid var(--line2)',
                        borderRadius: '14px',
                        background: 'var(--card)',
                        color: 'var(--text)',
                        font: '16px var(--sans)',
                      }}
                    />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Main website</span>
                    <input
                      className="pf-12gscm3"
                      value={$val($v.obDomain)}
                      onChange={$v.onObDomain}
                      onKeyDown={$v.onObKey}
                      placeholder="example.com"
                      style={{
                        height: '50px',
                        padding: '0 16px',
                        border: '1px solid var(--line2)',
                        borderRadius: '14px',
                        background: 'var(--card)',
                        color: 'var(--text)',
                        font: '16px var(--sans)',
                      }}
                    />
                  </label>
                  <button
                    className="ph-17lefk7"
                    onClick={$v.analyze}
                    style={{
                      alignSelf: 'flex-start',
                      display: 'flex',
                      gap: '28px',
                      alignItems: 'center',
                      height: '50px',
                      padding: '0 22px',
                      background: 'var(--ink)',
                      color: 'var(--onink)',
                      border: '0',
                      borderRadius: '999px',
                      font: '500 15px var(--sans)',
                      cursor: 'pointer',
                    }}
                  >
                    <span>Analyze website</span>
                    <span>→</span>
                  </button>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--muted)' }}>About 20 seconds. Nothing is tracked until you confirm.</div>
              </Fragment>
            ) : null}
            {$v.ob?.s1 ? (
              <Fragment>
                <div style={{ font: '300 52px/1.02 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
                  Reading <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>{$t($v.obDomain)}</em>
                </div>
                <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '8px 24px' }}>
                  {$arr($v.scanRows).map((r: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '16px 0',
                          borderBottom: '1px solid var(--line)',
                          opacity: $s(r?.op),
                        }}
                      >
                        <span style={{ fontSize: '15px', color: 'var(--ink)' }}>{$t(r?.t)}</span>
                        <span style={{ fontSize: '13px', color: $s(r?.color) }}>{$t(r?.s)}</span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </Fragment>
            ) : null}
            {$v.ob?.s2 ? (
              <Fragment>
                <div style={{ font: '300 52px/1.02 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
                  Here’s what we <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>found.</em>
                </div>
                <div style={{ fontSize: '16px', color: 'var(--muted)', marginTop: '-8px' }}>
                  Tap anything to include or exclude it. You can change all of this later.
                </div>
                <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '8px 24px' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '150px minmax(0,1fr)',
                      gap: '16px',
                      padding: '18px 0',
                      borderBottom: '1px solid var(--line)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '15px', color: 'var(--ink)' }}>Sites</div>
                      <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t($v.obSitesCount)}</div>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {$arr($v.obSiteRows).map((p: any, $index: number) => (
                        <Fragment key={$index}>
                          <button
                            onClick={p?.onClick}
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'flex-start',
                              gap: '1px',
                              borderRadius: '14px',
                              padding: '8px 14px',
                              border: `1px solid ${$s(p?.border)}`,
                              background: $s(p?.bg),
                              color: $s(p?.color),
                              font: '14px var(--sans)',
                              cursor: 'pointer',
                              textAlign: 'left',
                            }}
                          >
                            <span>{$t(p?.t)}</span>
                            <span style={{ fontSize: '11px', opacity: '.75' }}>{$t(p?.sub)}</span>
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '150px minmax(0,1fr)',
                      gap: '16px',
                      padding: '18px 0',
                      borderBottom: '1px solid var(--line)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '15px', color: 'var(--ink)' }}>Markets</div>
                      <div style={{ fontSize: '12px', color: 'var(--muted)' }}>From hreflang & traffic</div>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {$arr($v.obMarketRows).map((p: any, $index: number) => (
                        <Fragment key={$index}>
                          <button
                            onClick={p?.onClick}
                            style={{
                              borderRadius: '999px',
                              padding: '7px 14px',
                              border: `1px solid ${$s(p?.border)}`,
                              background: $s(p?.bg),
                              color: $s(p?.color),
                              font: '14px var(--sans)',
                              cursor: 'pointer',
                            }}
                          >
                            {$t(p?.t)}
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '150px minmax(0,1fr)',
                      gap: '16px',
                      padding: '18px 0',
                      borderBottom: '1px solid var(--line)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '15px', color: 'var(--ink)' }}>Competitors</div>
                      <div style={{ fontSize: '12px', color: 'var(--muted)' }}>By search overlap</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {$arr($v.obCompRows).map((p: any, $index: number) => (
                          <Fragment key={$index}>
                            <button
                              onClick={p?.onClick}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                borderRadius: '999px',
                                padding: '7px 14px',
                                border: `1px solid ${$s(p?.border)}`,
                                background: $s(p?.bg),
                                color: $s(p?.color),
                                font: '14px var(--sans)',
                                cursor: 'pointer',
                              }}
                            >
                              {$t(p?.t)}
                              <span style={{ fontSize: '11px', opacity: '.7' }}>{$t(p?.o)}</span>
                            </button>
                          </Fragment>
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input
                          value={$val($v.newComp)}
                          onChange={$v.onNewComp}
                          onKeyDown={$v.onCompKey}
                          placeholder="Add a competitor domain"
                          style={{
                            flex: '1',
                            height: '40px',
                            padding: '0 14px',
                            border: '1px solid var(--line2)',
                            borderRadius: '999px',
                            background: 'var(--card)',
                            color: 'var(--text)',
                            font: '14px var(--sans)',
                          }}
                        />
                        <button
                          onClick={$v.addComp}
                          style={{
                            height: '40px',
                            padding: '0 16px',
                            background: 'var(--card)',
                            border: '1px solid var(--line2)',
                            borderRadius: '999px',
                            color: 'var(--ink)',
                            font: '14px var(--sans)',
                            cursor: 'pointer',
                          }}
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '150px minmax(0,1fr)', gap: '16px', padding: '18px 0' }}>
                    <div>
                      <div style={{ fontSize: '15px', color: 'var(--ink)' }}>Topics</div>
                      <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t($v.obKwTotal)} keywords</div>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {$arr($v.obTopicRows).map((p: any, $index: number) => (
                        <Fragment key={$index}>
                          <button
                            onClick={p?.onClick}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              borderRadius: '999px',
                              padding: '7px 14px',
                              border: `1px solid ${$s(p?.border)}`,
                              background: $s(p?.bg),
                              color: $s(p?.color),
                              font: '14px var(--sans)',
                              cursor: 'pointer',
                            }}
                          >
                            {$t(p?.t)}
                            <span style={{ fontSize: '11px', opacity: '.7' }}>{$t(p?.n)}</span>
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <button
                    className="ph-17lefk7"
                    onClick={$v.obNext}
                    style={{
                      display: 'flex',
                      gap: '28px',
                      alignItems: 'center',
                      height: '50px',
                      padding: '0 22px',
                      background: 'var(--ink)',
                      color: 'var(--onink)',
                      border: '0',
                      borderRadius: '999px',
                      font: '500 15px var(--sans)',
                      cursor: 'pointer',
                    }}
                  >
                    <span>Looks right</span>
                    <span>→</span>
                  </button>
                  <button
                    onClick={$v.obRestart}
                    style={{
                      height: '50px',
                      padding: '0 18px',
                      background: 'transparent',
                      border: '0',
                      color: 'var(--ink2)',
                      font: '14px var(--sans)',
                      cursor: 'pointer',
                    }}
                  >
                    Start over
                  </button>
                </div>
              </Fragment>
            ) : null}
            {$v.ob?.s3 ? (
              <Fragment>
                <div style={{ font: '300 52px/1.02 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
                  Make it <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>yours.</em>
                </div>
                <div style={{ fontSize: '16px', color: 'var(--muted)', marginTop: '-8px' }}>
                  Optional. Connected data makes every AI recommendation use real clicks instead of estimates.
                </div>
                <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '8px 24px' }}>
                  {$arr($v.obIntegRows).map((g: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '16px',
                          padding: '16px 0',
                          borderBottom: '1px solid var(--line)',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '15px', color: 'var(--ink)' }}>{$t(g?.name)}</div>
                          <div style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t(g?.desc)}</div>
                        </div>
                        <button
                          onClick={g?.onClick}
                          style={{
                            height: '38px',
                            padding: '0 16px',
                            borderRadius: '999px',
                            border: `1px solid ${$s(g?.border)}`,
                            background: $s(g?.bg),
                            color: $s(g?.color),
                            font: '14px var(--sans)',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {$t(g?.label)}
                        </button>
                      </div>
                    </Fragment>
                  ))}
                  <div style={{ padding: '18px 0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ fontSize: '15px', color: 'var(--ink)' }}>Invite your team</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {$arr($v.obInviteRows).map((v: any, $index: number) => (
                        <Fragment key={$index}>
                          <span
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              borderRadius: '999px',
                              padding: '6px 8px 6px 14px',
                              background: 'var(--tint)',
                              color: 'var(--ink)',
                              fontSize: '13px',
                            }}
                          >
                            {$t(v?.e)}
                            <span style={{ opacity: '.7' }}>· {$t(v?.role)}</span>
                            <button
                              onClick={v?.onRemove}
                              aria-label="Remove"
                              style={{
                                width: '22px',
                                height: '22px',
                                borderRadius: '50%',
                                border: '0',
                                background: 'var(--card)',
                                color: 'var(--ink)',
                                cursor: 'pointer',
                                fontSize: '14px',
                                lineHeight: '1',
                              }}
                            >
                              ×
                            </button>
                          </span>
                        </Fragment>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        value={$val($v.newInvite)}
                        onChange={$v.onNewInvite}
                        onKeyDown={$v.onInviteKey}
                        placeholder="name@company.com"
                        style={{
                          flex: '1',
                          height: '42px',
                          padding: '0 14px',
                          border: '1px solid var(--line2)',
                          borderRadius: '999px',
                          background: 'var(--card)',
                          color: 'var(--text)',
                          font: '14px var(--sans)',
                        }}
                      />
                      <select
                        value={$val($v.newRole)}
                        onChange={$v.onNewRole}
                        style={{
                          height: '42px',
                          padding: '0 12px',
                          border: '1px solid var(--line2)',
                          borderRadius: '999px',
                          background: 'var(--card)',
                          color: 'var(--text)',
                          font: '14px var(--sans)',
                        }}
                      >
                        <option>Strategist</option>
                        <option>Analyst</option>
                        <option>Client viewer</option>
                        <option>Admin</option>
                      </select>
                      <button
                        onClick={$v.addInvite}
                        style={{
                          height: '42px',
                          padding: '0 16px',
                          background: 'var(--card)',
                          border: '1px solid var(--line2)',
                          borderRadius: '999px',
                          color: 'var(--ink)',
                          font: '14px var(--sans)',
                          cursor: 'pointer',
                        }}
                      >
                        Invite
                      </button>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <button
                    className="ph-17lefk7"
                    onClick={$v.obNext}
                    style={{
                      display: 'flex',
                      gap: '28px',
                      alignItems: 'center',
                      height: '50px',
                      padding: '0 22px',
                      background: 'var(--ink)',
                      color: 'var(--onink)',
                      border: '0',
                      borderRadius: '999px',
                      font: '500 15px var(--sans)',
                      cursor: 'pointer',
                    }}
                  >
                    <span>Create project</span>
                    <span>→</span>
                  </button>
                  <button
                    onClick={$v.obNext}
                    style={{
                      height: '50px',
                      padding: '0 18px',
                      background: 'transparent',
                      border: '0',
                      color: 'var(--ink2)',
                      font: '14px var(--sans)',
                      cursor: 'pointer',
                    }}
                  >
                    Skip for now
                  </button>
                </div>
              </Fragment>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
