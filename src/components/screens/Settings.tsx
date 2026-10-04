// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function SettingsScreen({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1280px' }}>
        <div
          style={{
            background: 'var(--card)',
            borderRadius: '28px',
            boxShadow: 'var(--shadow)',
            padding: '32px 36px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
          }}
        >
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Settings</span>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t($v.workspaceName)} · Enterprise</span>
          </div>
          <div style={{ font: '300 44px/1.05 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
            Your <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>workspace.</em>
          </div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '4px',
              background: 'var(--card2)',
              borderRadius: '999px',
              padding: '4px',
              alignSelf: 'flex-start',
            }}
          >
            {$arr($v.stTabs).map((t: any, $index: number) => (
              <Fragment key={$index}>
                <button
                  onClick={t?.onClick}
                  style={{
                    background: $s(t?.bg),
                    color: $s(t?.color),
                    border: '0',
                    borderRadius: '999px',
                    padding: '8px 16px',
                    font: '14px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  {$t(t?.t)}
                </button>
              </Fragment>
            ))}
          </div>
        </div>
        {$v.st_?.profile ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
            <div
              style={{
                flex: '1.4 1 min(100%,460px)',
                background: 'var(--card)',
                borderRadius: '24px',
                boxShadow: 'var(--shadow)',
                padding: '24px 28px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                minWidth: '0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: 'var(--tint2)',
                    color: 'var(--ink)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                  }}
                >
                  {$t($v.userInitials)}
                </div>
                <div>
                  <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>{$t($v.userName)}</div>
                  <div style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t($v.userRoleLine)}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,220px),1fr))', gap: '14px' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Name</span>
                  <input
                    value={$val($v.profName)}
                    onChange={$v.onProfName}
                    style={{
                      height: '46px',
                      padding: '0 16px',
                      border: '1px solid var(--line2)',
                      borderRadius: '14px',
                      background: 'var(--card)',
                      color: 'var(--text)',
                      font: '15px var(--sans)',
                    }}
                  />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Job title</span>
                  <input
                    defaultValue="Head of SEO"
                    style={{
                      height: '46px',
                      padding: '0 16px',
                      border: '1px solid var(--line2)',
                      borderRadius: '14px',
                      background: 'var(--card)',
                      color: 'var(--text)',
                      font: '15px var(--sans)',
                    }}
                  />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Work email</span>
                  <input
                    defaultValue="maya@northwind.agency"
                    style={{
                      height: '46px',
                      padding: '0 16px',
                      border: '1px solid var(--line2)',
                      borderRadius: '14px',
                      background: 'var(--card)',
                      color: 'var(--text)',
                      font: '15px var(--sans)',
                    }}
                  />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Time zone</span>
                  <select
                    style={{
                      height: '46px',
                      padding: '0 14px',
                      border: '1px solid var(--line2)',
                      borderRadius: '14px',
                      background: 'var(--card)',
                      color: 'var(--text)',
                      font: '15px var(--sans)',
                    }}
                  >
                    <option>Eastern Time (New York)</option>
                    <option>Pacific Time</option>
                    <option>London</option>
                  </select>
                </label>
              </div>
              <button
                className="ph-17lefk7"
                onClick={$v.saveProfile}
                style={{
                  height: '40px',
                  padding: '0 18px',
                  background: 'var(--ink)',
                  border: '0',
                  borderRadius: '999px',
                  color: 'var(--onink)',
                  font: '500 14px var(--sans)',
                  cursor: 'pointer',
                }}
              >
                Save profile
              </button>
            </div>
            <div style={{ flex: '1 1 min(100%,320px)', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div
                style={{
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: '24px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  minWidth: '0',
                }}
              >
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Appearance</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {$arr($v.themeOpts).map((t: any, $index: number) => (
                    <Fragment key={$index}>
                      <button
                        onClick={t?.onClick}
                        style={{
                          border: `1px solid ${$s(t?.border)}`,
                          background: $s(t?.bg),
                          color: $s(t?.color),
                          borderRadius: '999px',
                          padding: '6px 14px',
                          font: '13px var(--sans)',
                          cursor: 'pointer',
                        }}
                      >
                        {$t(t?.t)}
                      </button>
                    </Fragment>
                  ))}
                </div>
              </div>
              <div
                style={{
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: '24px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  minWidth: '0',
                }}
              >
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Sign-in & sessions</span>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px', color: 'var(--ink)' }}>
                  <span>Two-step verification</span>
                  <span style={{ borderRadius: '999px', padding: '3px 10px', fontSize: '12px', background: 'var(--goodbg)', color: 'var(--good)' }}>
                    On · authenticator
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', borderTop: '1px solid var(--line)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontSize: '13px', borderBottom: '1px solid var(--line)' }}>
                    <span style={{ color: 'var(--ink)' }}>MacBook · Chrome · New York</span>
                    <span style={{ color: 'var(--good)' }}>This device</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontSize: '13px', borderBottom: '1px solid var(--line)' }}>
                    <span style={{ color: 'var(--ink)' }}>iPhone · Safari</span>
                    <span style={{ color: 'var(--muted)' }}>2h ago</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontSize: '13px' }}>
                    <span style={{ color: 'var(--ink)' }}>Windows · Edge</span>
                    <span style={{ color: 'var(--muted)' }}>3 days ago</span>
                  </div>
                </div>
                <button
                  onClick={$v.signOutAll}
                  style={{
                    alignSelf: 'flex-start',
                    height: '36px',
                    padding: '0 14px',
                    background: 'var(--card)',
                    border: '1px solid var(--line2)',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Sign out other sessions
                </button>
              </div>
            </div>
          </div>
        ) : null}
        {$v.st_?.notifs ? (
          <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '10px 26px', overflowX: 'auto' }}>
            <div style={{ minWidth: '520px' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(200px,1fr) repeat(3,90px)',
                  gap: '12px',
                  padding: '14px 0 10px',
                  fontSize: '12px',
                  color: 'var(--muted)',
                }}
              >
                <div>Tell me about…</div>
                {$arr($v.nmCh).map((c: any, $index: number) => (
                  <Fragment key={$index}>
                    <div style={{ textAlign: 'center' }}>{$t(c?.c)}</div>
                  </Fragment>
                ))}
              </div>
              {$arr($v.nmRows).map((r: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(200px,1fr) repeat(3,90px)',
                      gap: '12px',
                      alignItems: 'center',
                      padding: '14px 0',
                      borderTop: '1px solid var(--line)',
                    }}
                  >
                    <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t(r?.e)}</span>
                    {$arr(r?.ch).map((x: any, $index: number) => (
                      <Fragment key={$index}>
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                          <button
                            onClick={x?.onClick}
                            aria-label="Toggle"
                            style={{
                              width: '36px',
                              height: '22px',
                              borderRadius: '999px',
                              border: '0',
                              background: $s(x?.track),
                              position: 'relative',
                              cursor: 'pointer',
                              padding: '0',
                              flex: 'none',
                            }}
                          >
                            <span
                              style={{
                                position: 'absolute',
                                top: '3px',
                                left: `${$s(x?.knob)}px`,
                                width: '16px',
                                height: '16px',
                                borderRadius: '50%',
                                background: 'var(--card)',
                                boxShadow: '0 1px 2px rgba(0,0,0,.2)',
                              }}
                            ></span>
                          </button>
                        </div>
                      </Fragment>
                    ))}
                  </div>
                </Fragment>
              ))}
              <div style={{ padding: '14px 0', borderTop: '1px solid var(--line)', fontSize: '13px', color: 'var(--muted)' }}>
                Quiet hours 8pm–8am · urgent alerts still come through
              </div>
            </div>
          </div>
        ) : null}
        {$v.st_?.branding ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
            <div
              style={{
                flex: '1 1 min(100%,360px)',
                background: 'var(--card)',
                borderRadius: '24px',
                boxShadow: 'var(--shadow)',
                padding: '24px 28px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                minWidth: '0',
              }}
            >
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Client brand · Halcyon Health</span>
              <div
                style={{
                  border: '1.5px dashed var(--line2)',
                  borderRadius: '18px',
                  padding: '26px',
                  textAlign: 'center',
                  fontSize: '13px',
                  color: 'var(--muted)',
                }}
              >
                Drop the client’s logo here · SVG or PNG
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Brand color</span>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {$arr($v.swatches).map((s: any, $index: number) => (
                    <Fragment key={$index}>
                      <button
                        onClick={s?.onClick}
                        aria-label="Color"
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          background: $s(s?.c),
                          border: '3px solid var(--card)',
                          outline: `2px solid ${$s(s?.ring)}`,
                          cursor: 'pointer',
                          padding: '0',
                        }}
                      ></button>
                    </Fragment>
                  ))}
                </div>
              </div>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Report & portal address</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    defaultValue="reports.halcyonhealth.com"
                    style={{
                      flex: '1',
                      minWidth: '0',
                      height: '46px',
                      padding: '0 16px',
                      border: '1px solid var(--line2)',
                      borderRadius: '14px',
                      background: 'var(--card)',
                      color: 'var(--text)',
                      font: '15px var(--sans)',
                    }}
                  />
                  <span style={{ borderRadius: '999px', padding: '3px 10px', fontSize: '12px', background: 'var(--goodbg)', color: 'var(--good)' }}>
                    Verified
                  </span>
                </span>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Send emails as</span>
                <input
                  defaultValue="reports@halcyonhealth.com"
                  style={{
                    height: '46px',
                    padding: '0 16px',
                    border: '1px solid var(--line2)',
                    borderRadius: '14px',
                    background: 'var(--card)',
                    color: 'var(--text)',
                    font: '15px var(--sans)',
                  }}
                />
              </label>
              <button
                className="ph-17lefk7"
                onClick={$v.saveBrand}
                style={{
                  height: '40px',
                  padding: '0 18px',
                  background: 'var(--ink)',
                  border: '0',
                  borderRadius: '999px',
                  color: 'var(--onink)',
                  font: '500 14px var(--sans)',
                  cursor: 'pointer',
                }}
              >
                Save white-label
              </button>
            </div>
            <div
              style={{
                flex: '1.3 1 min(100%,420px)',
                background: 'var(--card)',
                borderRadius: '24px',
                boxShadow: 'var(--shadow)',
                padding: '24px 28px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                minWidth: '0',
              }}
            >
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Preview · what the client sees</span>
              <div style={{ borderRadius: '20px', overflow: 'hidden', border: '1px solid var(--line)' }}>
                <div
                  style={{
                    background: $s($v.brandC),
                    color: '#fff',
                    padding: '18px 22px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ fontSize: '16px', fontWeight: '700' }}>Halcyon Health</span>
                  <span style={{ fontSize: '12px', opacity: '.85' }}>September report</span>
                </div>
                <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '14px', background: 'var(--card)' }}>
                  <div style={{ font: '300 26px/1.1 var(--sans)', color: 'var(--ink)' }}>Search grew 3.1 points this month.</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
                    <div style={{ borderRadius: '14px', padding: '10px 12px', background: `color-mix(in srgb, ${$s($v.brandC)} 10%, transparent)` }}>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Visibility</div>
                      <div style={{ font: '300 22px var(--sans)', color: 'var(--ink)' }}>34.2%</div>
                    </div>
                    <div style={{ borderRadius: '14px', padding: '10px 12px', background: `color-mix(in srgb, ${$s($v.brandC)} 10%, transparent)` }}>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Visits</div>
                      <div style={{ font: '300 22px var(--sans)', color: 'var(--ink)' }}>412K</div>
                    </div>
                    <div style={{ borderRadius: '14px', padding: '10px 12px', background: `color-mix(in srgb, ${$s($v.brandC)} 10%, transparent)` }}>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>AI answers</div>
                      <div style={{ font: '300 22px var(--sans)', color: 'var(--ink)' }}>22%</div>
                    </div>
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>No Seofied or agency branding is shown to the client.</div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
        {$v.st_?.ai ? (
          <Fragment>
            <div
              style={{
                background: 'var(--card)',
                borderRadius: '24px',
                boxShadow: 'var(--shadow)',
                padding: '24px 28px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                minWidth: '0',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>AI providers</span>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Bring your own keys, or use Seofied AI</span>
              </div>
              {$arr($v.aipRows).map((p: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '40px minmax(0,1.4fr) minmax(0,1fr) 56px auto',
                      gap: '12px',
                      alignItems: 'center',
                      padding: '12px 0',
                      borderTop: '1px solid var(--line)',
                      opacity: $s(p?.op),
                    }}
                  >
                    <span
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '12px',
                        background: 'var(--tint)',
                        color: 'var(--ink)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px',
                      }}
                    >
                      {$t(p?.ini)}
                    </span>
                    <span style={{ minWidth: '0' }}>
                      <span style={{ display: 'block', fontSize: '15px', color: 'var(--ink)' }}>{$t(p?.n)}</span>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(p?.d)}</span>
                    </span>
                    <span
                      style={{
                        minWidth: '0',
                        font: '12px ui-monospace,Menlo,monospace',
                        color: 'var(--ink2)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {$t(p?.key)}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(p?.spend)}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'flex-end' }}>
                      {p?.canKey ? (
                        <button
                          onClick={p?.onKey}
                          style={{
                            height: '30px',
                            padding: '0 12px',
                            background: 'var(--card)',
                            border: '1px solid var(--line2)',
                            borderRadius: '999px',
                            color: 'var(--ink)',
                            font: '12px var(--sans)',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {$t(p?.keyL)}
                        </button>
                      ) : null}
                      <button onClick={p?.onToggle} aria-label="Enable" style={{ background: 'transparent', border: '0', padding: '0', cursor: 'pointer' }}>
                        <span style={{ width: '36px', height: '22px', flex: 'none', borderRadius: '999px', background: $s(p?.track), position: 'relative' }}>
                          <span
                            style={{
                              position: 'absolute',
                              top: '3px',
                              left: `${$s(p?.knob)}px`,
                              width: '16px',
                              height: '16px',
                              borderRadius: '50%',
                              background: 'var(--card)',
                              boxShadow: '0 1px 2px rgba(0,0,0,.2)',
                            }}
                          ></span>
                        </span>
                      </button>
                    </span>
                  </div>
                </Fragment>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
              <div
                style={{
                  flex: '1.2 1 min(100%,300px)',
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: '24px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  minWidth: '0',
                }}
              >
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Which AI does what</span>
                <div style={{ fontSize: '13px', color: 'var(--muted)' }}>
                  Defaults for each job. People can still switch per task when they have permission.
                </div>
                {$arr($v.jobRows).map((j: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '10px 0',
                        borderTop: '1px solid var(--line)',
                      }}
                    >
                      <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t(j?.n)}</span>
                      <select
                        value={$val(j?.v)}
                        onChange={j?.onChange}
                        style={{
                          height: '36px',
                          padding: '0 12px',
                          border: '1px solid var(--line2)',
                          borderRadius: '999px',
                          background: 'var(--card)',
                          color: 'var(--ink)',
                          font: '13px var(--sans)',
                          minWidth: '180px',
                        }}
                      >
                        {$arr(j?.opts).map((o: any, $index: number) => (
                          <Fragment key={$index}>
                            <option value={$val(o?.id)}>{$t(o?.n)}</option>
                          </Fragment>
                        ))}
                      </select>
                    </div>
                  </Fragment>
                ))}
              </div>
              <div style={{ flex: '1 1 min(100%,320px)', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div
                  style={{
                    background: 'var(--card)',
                    borderRadius: '24px',
                    boxShadow: 'var(--shadow)',
                    padding: '24px 28px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                    minWidth: '0',
                  }}
                >
                  <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Data & privacy</span>
                  {$arr($v.dcRows).map((d: any, $index: number) => (
                    <Fragment key={$index}>
                      <button
                        onClick={d?.onClick}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '12px',
                          background: 'transparent',
                          border: '0',
                          borderTop: '1px solid var(--line)',
                          padding: '10px 0',
                          color: 'var(--ink)',
                          font: '13px var(--sans)',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <span>{$t(d?.t)}</span>
                        <span style={{ width: '36px', height: '22px', flex: 'none', borderRadius: '999px', background: $s(d?.track), position: 'relative' }}>
                          <span
                            style={{
                              position: 'absolute',
                              top: '3px',
                              left: `${$s(d?.knob)}px`,
                              width: '16px',
                              height: '16px',
                              borderRadius: '50%',
                              background: 'var(--card)',
                              boxShadow: '0 1px 2px rgba(0,0,0,.2)',
                            }}
                          ></span>
                        </span>
                      </button>
                    </Fragment>
                  ))}
                </div>
                <div
                  style={{
                    background: 'var(--card)',
                    borderRadius: '24px',
                    boxShadow: 'var(--shadow)',
                    padding: '24px 28px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                    minWidth: '0',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Monthly AI budget</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t($v.aiSpent)}</span>
                  </div>
                  <div style={{ height: '8px', borderRadius: '999px', background: 'var(--card2)' }}>
                    <div style={{ height: '8px', borderRadius: '999px', width: `${$s($v.aiCapW)}%`, background: 'var(--c3)' }}></div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', color: 'var(--ink)' }}>Limit {$t($v.aiCap)}</span>
                    <span style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={$v.capMinus}
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '50%',
                          border: '1px solid var(--line2)',
                          background: 'var(--card)',
                          color: 'var(--ink)',
                          cursor: 'pointer',
                        }}
                      >
                        −
                      </button>
                      <button
                        onClick={$v.capPlus}
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '50%',
                          border: '1px solid var(--line2)',
                          background: 'var(--card)',
                          color: 'var(--ink)',
                          cursor: 'pointer',
                        }}
                      >
                        +
                      </button>
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>At 90% we alert admins; at 100% jobs fall back to Seofied AI.</div>
                </div>
              </div>
            </div>
          </Fragment>
        ) : null}
        {$v.st_?.team ? (
          <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '8px 12px', overflowX: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px' }}>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t($v.seatsTxt)}</span>
              <button
                onClick={$v.inviteMember}
                style={{
                  height: '38px',
                  padding: '0 16px',
                  background: 'var(--ink)',
                  border: '0',
                  borderRadius: '999px',
                  color: 'var(--onink)',
                  font: '13px var(--sans)',
                  cursor: 'pointer',
                }}
              >
                Invite people
              </button>
            </div>
            <div style={{ minWidth: '940px' }}>
              {$arr($v.members).map((m: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '36px minmax(200px,1.4fr) 150px minmax(110px,1fr) 80px 190px',
                      gap: '14px',
                      alignItems: 'center',
                      padding: '12px 16px',
                      borderTop: '1px solid var(--line)',
                    }}
                  >
                    <span
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: 'var(--tint)',
                        color: 'var(--ink)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px',
                      }}
                    >
                      {$t(m?.ini)}
                    </span>
                    <span>
                      <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink)' }}>{$t(m?.n)}</span>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(m?.e)}</span>
                    </span>
                    <select
                      value={$val(m?.role)}
                      onChange={m?.onRole}
                      style={{
                        height: '34px',
                        padding: '0 10px',
                        border: '1px solid var(--line2)',
                        borderRadius: '999px',
                        background: 'var(--card)',
                        color: 'var(--ink)',
                        font: '13px var(--sans)',
                      }}
                    >
                      <option>Admin</option>
                      <option>Strategist</option>
                      <option>Analyst</option>
                      <option>Client viewer</option>
                    </select>
                    <span style={{ fontSize: '13px', color: 'var(--text)' }}>{$t(m?.access)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(m?.last)}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'var(--muted)', marginRight: '4px' }}>
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(m?.sc) }}></span>
                        {$t(m?.s)}
                      </span>
                      <button
                        onClick={m?.onSuspend}
                        style={{
                          height: '30px',
                          padding: '0 10px',
                          background: 'var(--card)',
                          border: '1px solid var(--line2)',
                          borderRadius: '999px',
                          color: 'var(--ink)',
                          font: '12px var(--sans)',
                          cursor: 'pointer',
                        }}
                      >
                        {$t(m?.susL)}
                      </button>
                      <button
                        onClick={m?.onRemove}
                        style={{
                          height: '30px',
                          padding: '0 8px',
                          background: 'transparent',
                          border: '0',
                          color: 'var(--warn)',
                          font: '12px var(--sans)',
                          cursor: 'pointer',
                        }}
                      >
                        Remove
                      </button>
                    </span>
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        ) : null}
        {$v.st_?.security ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
            <div
              style={{
                flex: '1 1 min(100%,320px)',
                minWidth: '0',
                background: 'var(--card)',
                borderRadius: '24px',
                boxShadow: 'var(--shadow)',
                padding: '24px 26px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <span
                style={{
                  alignSelf: 'flex-start',
                  borderRadius: '999px',
                  padding: '4px 12px',
                  fontSize: '12px',
                  background: 'var(--tint)',
                  color: 'var(--ink)',
                }}
              >
                ✓ Single sign-on is on
              </span>
              <div style={{ font: '300 26px/1.15 var(--sans)', color: 'var(--ink)' }}>Okta · SAML 2.0</div>
              <div style={{ fontSize: '13px', color: 'var(--muted)' }}>Entity ID urn:seofied:northwind · certificate expires Mar 14, 2027</div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                <button
                  onClick={$v.testSso}
                  style={{
                    height: '36px',
                    padding: '0 14px',
                    background: 'var(--card)',
                    border: '1px solid var(--line2)',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Test sign-in
                </button>
                <button
                  onClick={$v.updCert}
                  style={{
                    height: '36px',
                    padding: '0 14px',
                    background: 'transparent',
                    border: '0',
                    color: 'var(--ink2)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Update certificate
                </button>
              </div>
            </div>
            <div
              style={{
                flex: '1.6 1 min(100%,480px)',
                minWidth: '0',
                background: 'var(--card)',
                borderRadius: '24px',
                boxShadow: 'var(--shadow)',
                padding: '10px 26px',
              }}
            >
              {$arr($v.secRows).map((r: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(0,1fr) auto',
                      gap: '16px',
                      alignItems: 'center',
                      padding: '14px 0',
                      borderBottom: '1px solid var(--line)',
                    }}
                  >
                    <span>
                      <span style={{ display: 'block', fontSize: '15px', color: 'var(--ink)' }}>{$t(r?.t)}</span>
                      <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t(r?.d)}</span>
                    </span>
                    <button
                      onClick={r?.onClick}
                      aria-label="Toggle"
                      style={{
                        width: '36px',
                        height: '22px',
                        borderRadius: '999px',
                        border: '0',
                        background: $s(r?.track),
                        position: 'relative',
                        cursor: 'pointer',
                        padding: '0',
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          top: '3px',
                          left: `${$s(r?.knob)}px`,
                          width: '16px',
                          height: '16px',
                          borderRadius: '50%',
                          background: 'var(--card)',
                          boxShadow: '0 1px 2px rgba(0,0,0,.2)',
                        }}
                      ></span>
                    </button>
                  </div>
                </Fragment>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', padding: '14px 0' }}>
                <span>
                  <span style={{ display: 'block', fontSize: '15px', color: 'var(--ink)' }}>Sign people out after</span>
                  <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Inactive sessions</span>
                </span>
                <span style={{ display: 'flex', gap: '6px' }}>
                  {$arr($v.sessions).map((t: any, $index: number) => (
                    <Fragment key={$index}>
                      <button
                        onClick={t?.onClick}
                        style={{
                          border: `1px solid ${$s(t?.border)}`,
                          background: $s(t?.bg),
                          color: $s(t?.color),
                          borderRadius: '999px',
                          padding: '5px 12px',
                          font: '13px var(--sans)',
                          cursor: 'pointer',
                        }}
                      >
                        {$t(t?.t)}
                      </button>
                    </Fragment>
                  ))}
                </span>
              </div>
            </div>
          </div>
        ) : null}
        {$v.st_?.plan ? (
          <Fragment>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
              <div
                style={{
                  flex: '1 1 min(100%,300px)',
                  minWidth: '0',
                  background: 'var(--ink)',
                  color: 'var(--onink)',
                  borderRadius: '24px',
                  padding: '26px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <span style={{ font: '500 17px/1.3 var(--sans)', opacity: '.9' }}>Your plan</span>
                <div style={{ font: '300 40px/1 var(--sans)', letterSpacing: '-0.03em' }}>Enterprise</div>
                <div style={{ fontSize: '14px', opacity: '.8' }}>$8,400 / month · renews Jan 1, 2027 · invoiced annually</div>
                <button
                  onClick={$v.contactCsm}
                  style={{
                    alignSelf: 'flex-start',
                    marginTop: '8px',
                    height: '38px',
                    padding: '0 16px',
                    background: 'var(--onink)',
                    border: '0',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Talk to your account manager
                </button>
              </div>
              <div
                style={{
                  flex: '1.6 1 min(100%,480px)',
                  minWidth: '0',
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: '24px 26px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Usage & limits</span>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Raise or lower any limit · prorated</span>
                </div>
                {$arr($v.quotas).map((q: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(150px,1.2fr) minmax(110px,1fr) auto',
                        gap: '14px',
                        alignItems: 'center',
                        padding: '10px 0',
                        borderTop: '1px solid var(--line)',
                      }}
                    >
                      <span>
                        <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink)' }}>{$t(q?.n)}</span>
                        <span style={{ fontSize: '11px', color: 'var(--muted)' }}>
                          {$t(q?.u)} · {$t(q?.price)}
                        </span>
                      </span>
                      <span style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ height: '8px', borderRadius: '999px', background: 'var(--card2)' }}>
                          <span style={{ display: 'block', height: '8px', borderRadius: '999px', width: `${$s(q?.w)}%`, background: $s(q?.c) }}></span>
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t(q?.pct)}</span>
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            onClick={q?.onMinus}
                            aria-label="Decrease"
                            style={{
                              width: '30px',
                              height: '30px',
                              borderRadius: '50%',
                              border: '1px solid var(--line2)',
                              background: 'var(--card)',
                              color: 'var(--ink)',
                              fontSize: '16px',
                              cursor: 'pointer',
                              padding: '0',
                            }}
                          >
                            −
                          </button>
                          <span style={{ minWidth: '64px', textAlign: 'center', fontSize: '14px', color: 'var(--ink)' }}>{$t(q?.a)}</span>
                          <button
                            onClick={q?.onPlus}
                            aria-label="Increase"
                            style={{
                              width: '30px',
                              height: '30px',
                              borderRadius: '50%',
                              border: '1px solid var(--line2)',
                              background: 'var(--card)',
                              color: 'var(--ink)',
                              fontSize: '16px',
                              cursor: 'pointer',
                              padding: '0',
                            }}
                          >
                            +
                          </button>
                        </span>
                        {q?.hasChg ? (
                          <span style={{ fontSize: '11px', borderRadius: '999px', padding: '2px 8px', background: 'var(--tint)', color: 'var(--ink)' }}>
                            {$t(q?.chg)}
                          </span>
                        ) : null}
                      </span>
                    </div>
                  </Fragment>
                ))}
                {$v.hasDelta ? (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                      flexWrap: 'wrap',
                      background: 'var(--tint)',
                      borderRadius: '16px',
                      padding: '12px 16px',
                    }}
                  >
                    <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t($v.deltaTxt)}</span>
                    <span style={{ display: 'flex', gap: '8px' }}>
                      <button
                        className="ph-17t2asy"
                        onClick={$v.resetQ}
                        style={{
                          height: '40px',
                          padding: '0 16px',
                          background: 'var(--card)',
                          border: '1px solid var(--line2)',
                          borderRadius: '999px',
                          color: 'var(--ink)',
                          font: '14px var(--sans)',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Reset
                      </button>
                      <button
                        className="ph-17lefk7"
                        onClick={$v.applyQ}
                        style={{
                          height: '40px',
                          padding: '0 18px',
                          background: 'var(--ink)',
                          border: '0',
                          borderRadius: '999px',
                          color: 'var(--onink)',
                          font: '500 14px var(--sans)',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Apply changes
                      </button>
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
            <div
              style={{
                background: 'var(--card)',
                borderRadius: '24px',
                boxShadow: 'var(--shadow)',
                padding: '24px 28px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                minWidth: '0',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Keyword allocation by client</span>
                <span style={{ fontSize: '13px', color: 'var(--ink)' }}>{$t($v.caTotTxt)}</span>
              </div>
              {$arr($v.caRows).map((c: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '150px minmax(0,1fr) auto',
                      gap: '14px',
                      alignItems: 'center',
                      padding: '6px 0',
                      borderTop: '1px solid var(--line)',
                    }}
                  >
                    <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t(c?.n)}</span>
                    <span style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ height: '8px', borderRadius: '999px', background: 'var(--card2)' }}>
                        <span style={{ display: 'block', height: '8px', borderRadius: '999px', width: `${$s(c?.w)}%`, background: $s(c?.c) }}></span>
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t(c?.u)} used</span>
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        onClick={c?.onMinus}
                        aria-label="Decrease"
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '50%',
                          border: '1px solid var(--line2)',
                          background: 'var(--card)',
                          color: 'var(--ink)',
                          fontSize: '16px',
                          cursor: 'pointer',
                          padding: '0',
                        }}
                      >
                        −
                      </button>
                      <span style={{ minWidth: '64px', textAlign: 'center', fontSize: '14px', color: 'var(--ink)' }}>{$t(c?.a)}</span>
                      <button
                        onClick={c?.onPlus}
                        aria-label="Increase"
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '50%',
                          border: '1px solid var(--line2)',
                          background: 'var(--card)',
                          color: 'var(--ink)',
                          fontSize: '16px',
                          cursor: 'pointer',
                          padding: '0',
                        }}
                      >
                        +
                      </button>
                    </span>
                  </div>
                </Fragment>
              ))}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap',
                  background: 'var(--tint)',
                  borderRadius: '14px',
                  padding: '10px 14px',
                }}
              >
                <span style={{ fontSize: '13px', color: 'var(--ink)' }}>
                  ✦ Kestrel Bank is at 82% of its keywords. Move 2,000 from clients with spare room?
                </span>
                <button
                  className="ph-17t2asy"
                  onClick={$v.autoBal}
                  style={{
                    height: '40px',
                    padding: '0 16px',
                    background: 'var(--card)',
                    border: '1px solid var(--line2)',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    font: '14px var(--sans)',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Rebalance
                </button>
              </div>
            </div>
            <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '10px 26px' }}>
              {$arr($v.invoices).map((i: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(0,1fr) 100px 80px auto',
                      gap: '14px',
                      alignItems: 'center',
                      padding: '12px 0',
                      borderBottom: '1px solid var(--line)',
                      fontSize: '14px',
                    }}
                  >
                    <span style={{ color: 'var(--ink)' }}>{$t(i?.d)}</span>
                    <span>{$t(i?.a)}</span>
                    <span
                      style={{
                        justifySelf: 'start',
                        borderRadius: '999px',
                        padding: '2px 10px',
                        fontSize: '12px',
                        background: 'var(--tint)',
                        color: 'var(--ink)',
                      }}
                    >
                      {$t(i?.s)}
                    </span>
                    <button
                      onClick={i?.onDl}
                      style={{ background: 'transparent', border: '0', color: 'var(--ink2)', font: '13px var(--sans)', cursor: 'pointer' }}
                    >
                      Download
                    </button>
                  </div>
                </Fragment>
              ))}
            </div>
          </Fragment>
        ) : null}
        {$v.st_?.integrations ? (
          <Fragment>
            <div
              style={{
                background: 'var(--card)',
                borderRadius: '24px',
                boxShadow: 'var(--shadow)',
                padding: '24px 28px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                minWidth: '0',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Integrations</span>
                  <span style={{ fontSize: '13px', color: 'var(--ink)' }}>{$t($v.icCount)}</span>
                </span>
                <input
                  value={$val($v.icQ)}
                  onChange={$v.onIcQ}
                  placeholder="Search integrations"
                  style={{
                    flex: '0 1 300px',
                    minWidth: '180px',
                    height: '40px',
                    padding: '0 16px',
                    border: '1px solid var(--line2)',
                    borderRadius: '999px',
                    background: 'var(--card)',
                    color: 'var(--text)',
                    font: '14px var(--sans)',
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.icCats).map((t: any, $index: number) => (
                  <Fragment key={$index}>
                    <button
                      onClick={t?.onClick}
                      style={{
                        border: `1px solid ${$s(t?.border)}`,
                        background: $s(t?.bg),
                        color: $s(t?.color),
                        borderRadius: '999px',
                        padding: '6px 13px',
                        font: '13px var(--sans)',
                        cursor: 'pointer',
                      }}
                    >
                      {$t(t?.t)}
                    </button>
                  </Fragment>
                ))}
              </div>
            </div>
            {$arr($v.icGroups).map((g: any, $index: number) => (
              <Fragment key={$index}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ padding: '6px 8px 0', font: '300 20px var(--sans)', color: 'var(--ink)' }}>{$t(g?.g)}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(250px,1fr))', gap: '12px' }}>
                    {$arr(g?.items).map((i: any, $index: number) => (
                      <Fragment key={$index}>
                        <div
                          style={{
                            background: 'var(--card)',
                            borderRadius: '20px',
                            boxShadow: 'var(--shadow)',
                            padding: '16px 18px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '12px',
                          }}
                        >
                          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <span
                              style={{
                                width: '38px',
                                height: '38px',
                                borderRadius: '12px',
                                background: 'var(--tint)',
                                color: 'var(--ink)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '12px',
                                flex: 'none',
                              }}
                            >
                              {$t(i?.ini)}
                            </span>
                            <span style={{ minWidth: '0' }}>
                              <span style={{ display: 'block', fontSize: '15px', color: 'var(--ink)' }}>{$t(i?.n)}</span>
                              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(i?.d)}</span>
                            </span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--muted)' }}>
                              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(i?.sc) }}></span>
                              {$t(i?.status)}
                            </span>
                            <button
                              onClick={i?.onClick}
                              style={{
                                height: '32px',
                                padding: '0 14px',
                                borderRadius: '999px',
                                border: `1px solid ${$s(i?.border)}`,
                                background: $s(i?.bg),
                                color: $s(i?.color),
                                font: '12px var(--sans)',
                                cursor: 'pointer',
                              }}
                            >
                              {$t(i?.label)}
                            </button>
                          </div>
                        </div>
                      </Fragment>
                    ))}
                  </div>
                </div>
              </Fragment>
            ))}
            <div
              style={{
                background: 'var(--card)',
                borderRadius: '24px',
                boxShadow: 'var(--shadow)',
                padding: '24px 28px',
                display: 'flex',
                gap: '14px',
                minWidth: '0',
                flexDirection: 'row',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span>
                <span style={{ display: 'block', fontSize: '15px', color: 'var(--ink)' }}>Don’t see your tool?</span>
                <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Request it, or use the API and webhooks in “API & exports”.</span>
              </span>
              <button
                className="ph-17t2asy"
                onClick={$v.reqInteg}
                style={{
                  height: '40px',
                  padding: '0 16px',
                  background: 'var(--card)',
                  border: '1px solid var(--line2)',
                  borderRadius: '999px',
                  color: 'var(--ink)',
                  font: '14px var(--sans)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Request an integration
              </button>
            </div>
          </Fragment>
        ) : null}
        {$v.st_?.api ? (
          <Fragment>
            <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '10px 26px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
                <span style={{ fontSize: '13px', color: 'var(--muted)' }}>1,000 requests / minute · docs.seofied.com/api</span>
                <button
                  onClick={$v.newKey}
                  style={{
                    height: '38px',
                    padding: '0 16px',
                    background: 'var(--ink)',
                    border: '0',
                    borderRadius: '999px',
                    color: 'var(--onink)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Create key
                </button>
              </div>
              {$arr($v.keyRows).map((k: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '140px minmax(0,1fr) minmax(0,1fr) auto',
                      gap: '14px',
                      alignItems: 'center',
                      padding: '12px 0',
                      borderTop: '1px solid var(--line)',
                      fontSize: '14px',
                    }}
                  >
                    <span style={{ color: 'var(--ink)' }}>{$t(k?.n)}</span>
                    <span style={{ font: '13px ui-monospace,Menlo,monospace', color: 'var(--ink2)' }}>{$t(k?.k)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(k?.m)}</span>
                    <button
                      onClick={k?.onRevoke}
                      style={{ background: 'transparent', border: '0', color: 'var(--warn)', font: '13px var(--sans)', cursor: 'pointer' }}
                    >
                      Revoke
                    </button>
                  </div>
                </Fragment>
              ))}
            </div>
            <div
              style={{
                background: 'var(--card)',
                borderRadius: '24px',
                boxShadow: 'var(--shadow)',
                padding: '22px 26px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '16px',
                flexWrap: 'wrap',
              }}
            >
              <span>
                <span style={{ display: 'block', fontSize: '15px', color: 'var(--ink)' }}>Daily export to BigQuery</span>
                <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Rankings, crawl, links and AI answers · dataset northwind_seofied · 04:00 UTC</span>
              </span>
              <span style={{ borderRadius: '999px', padding: '4px 12px', fontSize: '12px', background: 'var(--tint)', color: 'var(--ink)' }}>
                Last export succeeded
              </span>
            </div>
          </Fragment>
        ) : null}
        {$v.st_?.log ? (
          <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '10px 26px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>People and agents · kept for 2 years</span>
              <button
                onClick={$v.exportLog}
                style={{
                  height: '36px',
                  padding: '0 14px',
                  background: 'var(--card)',
                  border: '1px solid var(--line2)',
                  borderRadius: '999px',
                  color: 'var(--ink)',
                  font: '13px var(--sans)',
                  cursor: 'pointer',
                }}
              >
                Export CSV
              </button>
            </div>
            {$arr($v.logRows).map((l: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '130px 180px minmax(0,1fr)',
                    gap: '14px',
                    padding: '12px 0',
                    borderTop: '1px solid var(--line)',
                    fontSize: '13px',
                  }}
                >
                  <span style={{ color: 'var(--muted)' }}>{$t(l?.t)}</span>
                  <span style={{ color: 'var(--ink)' }}>{$t(l?.who)}</span>
                  <span style={{ color: 'var(--text)' }}>{$t(l?.m)}</span>
                </div>
              </Fragment>
            ))}
          </div>
        ) : null}
      </div>
    </>
  );
}
