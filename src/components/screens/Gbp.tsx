// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { DonutChart, TrendChart } from '@/components/charts';

export default function GbpScreen({ $v }: { $v: Vals }) {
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
            gap: '14px',
            minWidth: '0',
          }}
        >
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Business profiles</span>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Google Business Profile · 4 locations · synced 5 min ago</span>
          </div>
          <div style={{ font: '300 44px/1.05 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
            Calls from Google are up <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>8%</em> this month.
          </div>
          <div style={{ fontSize: '15px', color: 'var(--muted)', maxWidth: '660px' }}>
            Profiles, reviews, posts and Q&A for every location in one place — with AI-drafted replies your team approves.
          </div>
          <div style={{ position: 'relative', display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              onClick={$v.toggleGbPick}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                height: '44px',
                padding: '0 16px',
                background: 'var(--card)',
                border: '1px solid var(--line2)',
                borderRadius: '999px',
                color: 'var(--ink)',
                font: '14px var(--sans)',
                cursor: 'pointer',
                maxWidth: '100%',
              }}
            >
              <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Listing</span>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{$t($v.gbCur)}</span>
              <span style={{ color: 'var(--muted)' }}>⌄</span>
            </button>
            <button
              className="ph-17t2asy"
              onClick={$v.openAl}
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
              + Add listing
            </button>
            {$v.gbPickOpen ? (
              <Fragment>
                <div onClick={$v.toggleGbPick} style={{ position: 'fixed', inset: '0', zIndex: '55' }}></div>
                <div
                  style={{
                    position: 'absolute',
                    top: '52px',
                    left: '0',
                    width: 'min(440px,calc(100vw - 48px))',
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
                    value={$val($v.gbQ)}
                    onChange={$v.onGbQ}
                    placeholder="Find a listing"
                    style={{
                      height: '44px',
                      padding: '0 16px',
                      border: '1px solid var(--line2)',
                      borderRadius: '999px',
                      background: 'var(--card)',
                      color: 'var(--text)',
                      font: '14px var(--sans)',
                      minWidth: '0',
                    }}
                  />
                  <button
                    className="ph-dv6g73"
                    onClick={$v.gbAll}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      textAlign: 'left',
                      background: 'transparent',
                      border: '0',
                      borderRadius: '12px',
                      padding: '10px 12px',
                      cursor: 'pointer',
                      font: '14px var(--sans)',
                      color: 'var(--ink)',
                      marginTop: '4px',
                    }}
                  >
                    <span>All listings</span>
                    {$v.gbAllCur ? <span>✓</span> : null}
                  </button>
                  <div style={{ maxHeight: '320px', overflow: 'auto', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {$arr($v.gbPickRows).map((r: any, $index: number) => (
                      <Fragment key={$index}>
                        <button
                          className="ph-dv6g73"
                          onClick={r?.onClick}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(0,1fr) auto auto',
                            gap: '10px',
                            alignItems: 'center',
                            textAlign: 'left',
                            background: 'transparent',
                            border: '0',
                            borderRadius: '12px',
                            padding: '9px 12px',
                            cursor: 'pointer',
                            fontFamily: 'var(--sans)',
                          }}
                        >
                          <span style={{ minWidth: '0' }}>
                            <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink)' }}>{$t(r?.n)}</span>
                            <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t(r?.m)}</span>
                          </span>
                          <span
                            style={{
                              justifySelf: 'start',
                              alignSelf: 'center',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              borderRadius: '999px',
                              padding: '2px 10px 2px 8px',
                              fontSize: '12px',
                              background: $s(r?.sbg),
                              color: 'var(--ink)',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(r?.sc) }}></span>
                            {$t(r?.s)}
                          </span>
                          {r?.cur ? <span style={{ color: 'var(--ink)' }}>✓</span> : null}
                        </button>
                      </Fragment>
                    ))}
                  </div>
                  <div style={{ borderTop: '1px solid var(--line)', paddingTop: '8px', marginTop: '4px', display: 'flex' }}>
                    <button
                      className="ph-17t2asy"
                      onClick={$v.openAl}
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
                      + Add or connect a listing
                    </button>
                  </div>
                </div>
              </Fragment>
            ) : null}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            background: 'var(--card)',
            borderRadius: '999px',
            padding: '4px',
            boxShadow: 'var(--shadow)',
            flexWrap: 'wrap',
            alignSelf: 'flex-start',
          }}
        >
          {$arr($v.gbTabs).map((t: any, $index: number) => (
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
        {$v.gbIsOv ? (
          <Fragment>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '12px' }}>
              {$arr($v.gbKpis).map((k: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      background: 'var(--card)',
                      borderRadius: '20px',
                      boxShadow: 'var(--shadow)',
                      padding: '16px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(k?.l)}</span>
                    <span style={{ font: '300 32px/1 var(--sans)', color: 'var(--ink)' }}>{$t(k?.v)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--good)' }}>{$t(k?.d)}</span>
                  </div>
                </Fragment>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
              <div
                style={{
                  flex: '1.6 1 min(100%,480px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>How people find you · thousands</span>
                <TrendChart series={$v.gbTrend} labels={$v.months12} unit="K" height="190" />
              </div>
              <div
                style={{
                  flex: '1 1 min(100%,320px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>What they do next</span>
                <DonutChart segs={$v.gbActs} centerLabel="actions / month" size="150" />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
              <div
                style={{
                  flex: '1 1 min(100%,320px)',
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
                <span
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}
                >
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--warn)', flex: 'none' }}></span>Needs attention
                </span>
                {$arr($v.gbAttn).map((a: any, $index: number) => (
                  <Fragment key={$index}>
                    <button
                      onClick={a?.on}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        textAlign: 'left',
                        background: 'transparent',
                        border: '0',
                        borderTop: '1px solid var(--line)',
                        padding: '12px 0',
                        color: 'var(--ink)',
                        font: '14px var(--sans)',
                        cursor: 'pointer',
                      }}
                    >
                      <span>{$t(a?.t)}</span>
                      <span style={{ color: 'var(--muted)' }}>→</span>
                    </button>
                  </Fragment>
                ))}
              </div>
              <div
                style={{
                  flex: '1.3 1 min(100%,480px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Locations</span>
                <div style={{ overflowX: 'auto' }}>
                  <div style={{ minWidth: '420px' }}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(130px,1fr) 70px 70px 130px',
                        gap: '12px',
                        padding: '4px 0 8px',
                        fontSize: '12px',
                        color: 'var(--muted)',
                      }}
                    >
                      <span>Location</span>
                      <span>Rating</span>
                      <span>Reviews</span>
                      <span>Profile health</span>
                    </div>
                    {$arr($v.gbLocRows).map((r: any, $index: number) => (
                      <Fragment key={$index}>
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(130px,1fr) 70px 70px 130px',
                            gap: '12px',
                            alignItems: 'center',
                            padding: '11px 0',
                            borderTop: '1px solid var(--line)',
                            fontSize: '13px',
                            color: 'var(--text)',
                          }}
                        >
                          <span style={{ color: 'var(--ink)' }}>{$t(r?.n)}</span>
                          <span style={{ color: 'var(--c4)' }}>★ {$t(r?.r)}</span>
                          {$t(r?.rev)}
                          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ width: '24px' }}>{$t(r?.h)}</span>
                            <span style={{ flex: '1' }}>
                              <span style={{ display: 'block', height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                                <span style={{ display: 'block', height: '6px', borderRadius: '999px', width: `${$s(r?.h)}%`, background: $s(r?.c) }}></span>
                              </span>
                            </span>
                          </span>
                        </div>
                      </Fragment>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Fragment>
        ) : null}
        {$v.gbIsList ? (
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Connected listings</span>
                <span style={{ fontSize: '13px', color: 'var(--ink)' }}>{$t($v.gbListN)}</span>
              </span>
              <button
                className="ph-17lefk7"
                onClick={$v.openAl}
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
                + Add listing
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: '860px' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(220px,1.6fr) 130px 150px 60px 70px 110px 150px',
                    gap: '12px',
                    padding: '4px 0 8px',
                    fontSize: '12px',
                    color: 'var(--muted)',
                  }}
                >
                  <span>Listing</span>
                  <span>Location</span>
                  <span>Status</span>
                  <span>Rating</span>
                  <span>Reviews</span>
                  <span>Health</span>
                  <span></span>
                </div>
                {$arr($v.gbListRows).map((r: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(220px,1.6fr) 130px 150px 60px 70px 110px 150px',
                        gap: '12px',
                        alignItems: 'center',
                        padding: '11px 0',
                        borderTop: '1px solid var(--line)',
                        fontSize: '13px',
                        color: 'var(--text)',
                      }}
                    >
                      <span style={{ minWidth: '0' }}>
                        <span style={{ display: 'block', color: 'var(--ink)' }}>{$t(r?.n)}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'var(--muted)' }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: $s(r?.tc) }}></span>
                          {$t(r?.type)}
                        </span>
                      </span>
                      <span style={{ color: 'var(--muted)' }}>{$t(r?.loc)}</span>
                      <span
                        style={{
                          justifySelf: 'start',
                          alignSelf: 'center',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          borderRadius: '999px',
                          padding: '2px 10px 2px 8px',
                          fontSize: '12px',
                          background: $s(r?.sbg),
                          color: 'var(--ink)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(r?.sc) }}></span>
                        {$t(r?.s)}
                      </span>
                      <span style={{ color: 'var(--c4)' }}>★ {$t(r?.r)}</span>
                      {$t(r?.rev)}
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '22px' }}>{$t(r?.h)}</span>
                        <span style={{ flex: '1' }}>
                          <span style={{ display: 'block', height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                            <span style={{ display: 'block', height: '6px', borderRadius: '999px', width: `${$s(r?.h)}%`, background: $s(r?.c) }}></span>
                          </span>
                        </span>
                      </span>
                      <span style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                        <button
                          onClick={r?.onOpen}
                          style={{
                            height: '30px',
                            padding: '0 12px',
                            background: 'var(--card)',
                            border: '1px solid var(--line2)',
                            borderRadius: '999px',
                            color: 'var(--ink)',
                            font: '12px var(--sans)',
                            cursor: 'pointer',
                          }}
                        >
                          Open
                        </button>
                        <button
                          onClick={r?.onRemove}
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
                          Disconnect
                        </button>
                      </span>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                gap: '10px',
                alignItems: 'flex-start',
                background: 'var(--tint)',
                borderRadius: '14px',
                padding: '10px 12px',
                fontSize: '13px',
                lineHeight: '1.45',
                color: 'var(--ink)',
              }}
            >
              <span
                style={{
                  flex: 'none',
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  background: 'var(--ink)',
                  color: 'var(--onink)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  font: 'italic 14px/1 var(--serif)',
                }}
              >
                s
              </span>
              <span>
                One business can have several listings — clinics, departments and individual practitioners. Each gets its own reviews, posts and insights, and
                rolls up to “All listings”.
              </span>
            </div>
          </div>
        ) : null}
        {$v.gbIsAuto ? (
          <Fragment>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '12px' }}>
              {$arr($v.arStats).map((k: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      background: 'var(--card)',
                      borderRadius: '20px',
                      boxShadow: 'var(--shadow)',
                      padding: '14px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(k?.l)}</span>
                    <span style={{ font: '300 28px/1 var(--sans)', color: 'var(--ink)' }}>{$t(k?.v)}</span>
                  </div>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Reply rules · checked top to bottom</span>
                <button
                  className="ph-17lefk7"
                  onClick={$v.newRule}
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
                  New rule +
                </button>
              </div>
              {$arr($v.arRows).map((r: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'auto minmax(0,1fr) auto',
                      gap: '16px',
                      alignItems: 'center',
                      padding: '14px 0',
                      borderTop: '1px solid var(--line)',
                      opacity: $s(r?.op),
                    }}
                  >
                    <button onClick={r?.onToggle} aria-label="Toggle rule" style={{ background: 'transparent', border: '0', padding: '0', cursor: 'pointer' }}>
                      <span style={{ width: '36px', height: '22px', flex: 'none', borderRadius: '999px', background: $s(r?.track), position: 'relative' }}>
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
                      </span>
                    </button>
                    <span style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <span style={{ fontSize: '15px', color: 'var(--ink)' }}>{$t(r?.n)}</span>
                      <span style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', fontSize: '12px', color: 'var(--muted)' }}>
                        <span style={{ borderRadius: '999px', padding: '2px 9px', background: 'var(--card2)', color: 'var(--ink)' }}>{$t(r?.when)}</span>
                        <span>on {$t(r?.src)} →</span>
                        <span style={{ color: $s(r?.ac) }}>{$t(r?.act)}</span>
                        <span>
                          · {$t(r?.tone)} tone · {$t(r?.delay)}
                        </span>
                      </span>
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{$t(r?.cnt)}</span>
                  </div>
                </Fragment>
              ))}
              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  alignItems: 'flex-start',
                  background: 'var(--tint)',
                  borderRadius: '14px',
                  padding: '10px 12px',
                  fontSize: '13px',
                  lineHeight: '1.45',
                  color: 'var(--ink)',
                }}
              >
                <span
                  style={{
                    flex: 'none',
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    background: 'var(--ink)',
                    color: 'var(--onink)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    font: 'italic 14px/1 var(--serif)',
                  }}
                >
                  s
                </span>
                <span>Low ratings never post without a human — Seofied drafts the reply and alerts the right person.</span>
              </div>
            </div>
          </Fragment>
        ) : null}
        {$v.gbIsWid ? (
          <Fragment>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
              <div
                style={{
                  flex: '1 1 min(100%,300px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Widget settings</span>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Style</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {$arr($v.wgTypes).map((t: any, $index: number) => (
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
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Theme</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {$arr($v.wgThemes).map((t: any, $index: number) => (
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
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Show</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {$arr($v.wgMins).map((t: any, $index: number) => (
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
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Sources</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {$arr($v.wgSrcs).map((t: any, $index: number) => (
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
                <button
                  onClick={$v.toggleWgCount}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    background: 'transparent',
                    border: '0',
                    padding: '0',
                    color: 'var(--ink)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ width: '36px', height: '22px', borderRadius: '999px', background: $s($v.wgCountTr), position: 'relative' }}>
                    <span
                      style={{
                        position: 'absolute',
                        top: '3px',
                        left: `${$s($v.wgCountKn)}px`,
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        background: 'var(--card)',
                      }}
                    ></span>
                  </span>
                  Show rating and review count
                </button>
              </div>
              <div
                style={{
                  flex: '1.6 1 min(100%,480px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Live preview</span>
                <div
                  style={{
                    background: $s($v.th?.bg),
                    borderRadius: '20px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    minHeight: '220px',
                    position: 'relative',
                  }}
                >
                  {$v.wgShowCount ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: $s($v.th?.fg), fontSize: '14px' }}>
                      <span style={{ font: '300 26px var(--sans)' }}>4.6</span>
                      <span style={{ color: '#E2A93B', letterSpacing: '1px' }}>★★★★★</span>
                      <span style={{ color: $s($v.th?.mu), fontSize: '12px' }}>1,874 reviews</span>
                    </div>
                  ) : null}
                  {$v.wgIsCards ? (
                    <div style={{ display: 'grid', gridTemplateColumns: $s($v.wgCols), gap: '10px' }}>
                      {$arr($v.wgRev).map((r: any, $index: number) => (
                        <Fragment key={$index}>
                          <div
                            style={{
                              background: $s($v.th?.card),
                              borderRadius: '16px',
                              padding: '12px 14px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px',
                              minWidth: '0',
                            }}
                          >
                            <span style={{ color: '#E2A93B', fontSize: '12px', letterSpacing: '1px' }}>{$t(r?.s)}</span>
                            <span
                              style={{
                                fontSize: '12px',
                                lineHeight: '1.45',
                                color: $s($v.th?.fg),
                                overflow: 'hidden',
                                display: '-webkit-box',
                                WebkitLineClamp: '4',
                                WebkitBoxOrient: 'vertical',
                              }}
                            >
                              {$t(r?.t)}
                            </span>
                            <span style={{ fontSize: '11px', color: $s($v.th?.mu) }}>
                              {$t(r?.n)} · {$t(r?.src)}
                            </span>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  ) : null}
                  {$v.wgIsBadge ? (
                    <div
                      style={{
                        alignSelf: 'flex-start',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        background: $s($v.th?.card),
                        borderRadius: '999px',
                        padding: '10px 18px',
                        color: $s($v.th?.fg),
                      }}
                    >
                      <span style={{ fontSize: '13px' }}>Halcyon Health</span>
                      <span style={{ color: '#E2A93B' }}>★ 4.6</span>
                      <span style={{ fontSize: '12px', color: $s($v.th?.mu) }}>1,874 reviews</span>
                    </div>
                  ) : null}
                  {$v.wgIsFloat ? (
                    <div
                      style={{
                        flex: '1',
                        minHeight: '150px',
                        border: `1.5px dashed ${$s($v.th?.mu)}`,
                        borderRadius: '14px',
                        position: 'relative',
                        opacity: '.9',
                      }}
                    >
                      <span style={{ position: 'absolute', top: '12px', left: '14px', fontSize: '11px', color: $s($v.th?.mu) }}>Your website</span>
                      <div
                        style={{
                          position: 'absolute',
                          right: '12px',
                          bottom: '12px',
                          width: '220px',
                          background: $s($v.th?.card),
                          borderRadius: '16px',
                          padding: '12px',
                          boxShadow: '0 10px 24px rgba(0,0,0,.18)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        <span style={{ color: '#E2A93B', fontSize: '12px' }}>★★★★★</span>
                        <span style={{ fontSize: '12px', color: $s($v.th?.fg) }}>“Booked a therapist the same day…”</span>
                        <span style={{ fontSize: '11px', color: $s($v.th?.mu) }}>Danielle R. · Google</span>
                      </div>
                    </div>
                  ) : null}
                </div>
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Embed code</span>
              <pre
                style={{
                  margin: '0',
                  background: 'var(--card2)',
                  border: '1px solid var(--line)',
                  borderRadius: '16px',
                  color: 'var(--ink)',
                  padding: '14px 16px',
                  font: '12px/1.6 ui-monospace,Menlo,monospace',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-all',
                }}
              >
                {$t($v.wgCode)}
              </pre>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                  Works on WordPress, Webflow, Shopify or any HTML page. New reviews appear automatically.
                </span>
                <button
                  className="ph-17lefk7"
                  onClick={$v.copyWg}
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
                  Copy code
                </button>
              </div>
            </div>
          </Fragment>
        ) : null}
        {$v.gbIsRev ? (
          <Fragment>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
              <div
                style={{
                  flex: '1.2 1 min(100%,420px)',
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
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {$arr($v.rvFilters).map((t: any, $index: number) => (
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
                {$arr($v.rvRows).map((r: any, $index: number) => (
                  <Fragment key={$index}>
                    <button
                      onClick={r?.onClick}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                        textAlign: 'left',
                        background: $s(r?.bg),
                        border: '0',
                        borderTop: '1px solid var(--line)',
                        borderRadius: '14px',
                        padding: '12px 10px',
                        cursor: 'pointer',
                        fontFamily: 'var(--sans)',
                      }}
                    >
                      <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ color: $s(r?.sc2), letterSpacing: '1px' }}>{$t(r?.stars)}</span>
                          <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t(r?.n)}</span>
                        </span>
                        <span
                          style={{
                            justifySelf: 'start',
                            alignSelf: 'center',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            borderRadius: '999px',
                            padding: '2px 10px 2px 8px',
                            fontSize: '12px',
                            background: $s(r?.sbg),
                            color: 'var(--ink)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(r?.sc) }}></span>
                          {$t(r?.s)}
                        </span>
                      </span>
                      <span
                        style={{
                          fontSize: '13px',
                          color: 'var(--text)',
                          overflow: 'hidden',
                          display: '-webkit-box',
                          WebkitLineClamp: '2',
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {$t(r?.t)}
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--muted)' }}>
                        {$t(r?.src)} · {$t(r?.loc)} · {$t(r?.ago)}
                      </span>
                    </button>
                  </Fragment>
                ))}
              </div>
              <div
                style={{
                  flex: '1 1 min(100%,320px)',
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: '24px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  minWidth: '0',
                  position: 'sticky',
                  top: '0',
                }}
              >
                <span style={{ color: $s($v.rv?.sc2), fontSize: '20px', letterSpacing: '2px' }}>{$t($v.rv?.stars)}</span>
                <div style={{ font: '300 22px var(--sans)', color: 'var(--ink)' }}>{$t($v.rv?.n)}</div>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                  {$t($v.rv?.src)} · {$t($v.rv?.loc)} · {$t($v.rv?.ago)}
                </div>
                <div
                  style={{ fontSize: '15px', lineHeight: '1.6', color: 'var(--text)', background: 'var(--card2)', borderRadius: '16px', padding: '14px 16px' }}
                >
                  {$t($v.rv?.t)}
                </div>
                {$v.rv?.notRep ? (
                  <Fragment>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>✦ Suggested reply</span>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {$arr($v.rvTones).map((t: any, $index: number) => (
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
                    <textarea
                      value={$val($v.rvText)}
                      onChange={$v.onRvText}
                      rows={5}
                      style={{
                        padding: '14px 16px',
                        border: '1px solid var(--line2)',
                        borderRadius: '18px',
                        background: 'var(--card)',
                        color: 'var(--text)',
                        font: '14px/1.6 var(--sans)',
                        resize: 'vertical',
                      }}
                    ></textarea>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        className="ph-17lefk7"
                        onClick={$v.postReply}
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
                        Post reply
                      </button>
                      <button
                        className="ph-17t2asy"
                        onClick={$v.approveReply}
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
                        Send for approval
                      </button>
                    </div>
                  </Fragment>
                ) : null}
                {$v.rv?.isRep ? <div style={{ fontSize: '13px', color: 'var(--good)' }}>✓ Replied — the reply is live on {$t($v.rv?.src)}.</div> : null}
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
              <div
                style={{
                  flex: '1 1 min(100%,320px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Rating breakdown</span>
                {$arr($v.rvDist).map((d: any, $index: number) => (
                  <Fragment key={$index}>
                    <div style={{ display: 'grid', gridTemplateColumns: '36px minmax(0,1fr) 40px', gap: '10px', alignItems: 'center', fontSize: '13px' }}>
                      <span style={{ color: 'var(--ink)' }}>{$t(d?.s)}</span>
                      <span style={{ height: '10px', borderRadius: '999px', background: 'var(--card2)' }}>
                        <span style={{ display: 'block', height: '10px', borderRadius: '999px', width: `${$s(d?.w)}%`, background: $s(d?.c) }}></span>
                      </span>
                      <span style={{ textAlign: 'right', color: 'var(--muted)' }}>{$t(d?.v)}</span>
                    </div>
                  </Fragment>
                ))}
              </div>
              <div
                style={{
                  flex: '1.6 1 min(100%,480px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Average rating · 12 months</span>
                <TrendChart series={$v.rvTrend} labels={$v.months12} min="4.3" max="4.7" height="170" legend={false} />
              </div>
            </div>
          </Fragment>
        ) : null}
        {$v.gbIsReq ? (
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Review request campaigns</span>
              <div style={{ overflowX: 'auto' }}>
                <div style={{ minWidth: '640px' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(180px,1.4fr) 70px 70px 70px 70px 90px 80px',
                      gap: '12px',
                      padding: '4px 0 8px',
                      fontSize: '12px',
                      color: 'var(--muted)',
                    }}
                  >
                    <span>Campaign</span>
                    <span>Channel</span>
                    <span>Sent</span>
                    <span>Opened</span>
                    <span>Clicked</span>
                    <span>New reviews</span>
                    <span>Conversion</span>
                  </div>
                  {$arr($v.rqRows).map((r: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(180px,1.4fr) 70px 70px 70px 70px 90px 80px',
                          gap: '12px',
                          alignItems: 'center',
                          padding: '11px 0',
                          borderTop: '1px solid var(--line)',
                          fontSize: '13px',
                          color: 'var(--text)',
                        }}
                      >
                        <span style={{ color: 'var(--ink)' }}>{$t(r?.n)}</span>
                        {$t(r?.ch)}
                        {$t(r?.sent)}
                        {$t(r?.open)}
                        {$t(r?.click)}
                        <span style={{ color: 'var(--good)' }}>{$t(r?.got)}</span>
                        {$t(r?.conv)}
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
              <div
                style={{
                  flex: '1.2 1 min(100%,320px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>New campaign</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {$arr($v.rqChannels).map((t: any, $index: number) => (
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
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                  Message · personalize with {'{'}first name{'}'} and {'{'}review link{'}'}
                </span>
                <textarea
                  value={$val($v.rqMsg)}
                  onChange={$v.onRqMsg}
                  rows={4}
                  style={{
                    padding: '14px 16px',
                    border: '1px solid var(--line2)',
                    borderRadius: '18px',
                    background: 'var(--card)',
                    color: 'var(--text)',
                    font: '14px/1.6 var(--sans)',
                    resize: 'vertical',
                  }}
                ></textarea>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>When to send</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {$arr($v.rqWhen).map((t: any, $index: number) => (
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
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    className="ph-17t2asy"
                    onClick={$v.importRq}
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
                    Import patients
                  </button>
                  <button
                    className="ph-17lefk7"
                    onClick={$v.launchRq}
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
                    Launch campaign
                  </button>
                </div>
              </div>
              <div
                style={{
                  flex: '1 1 min(100%,320px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Preview</span>
                <div
                  style={{
                    alignSelf: 'center',
                    width: 'min(280px,100%)',
                    background: 'var(--card2)',
                    borderRadius: '28px',
                    padding: '20px 16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <span style={{ fontSize: '11px', color: 'var(--muted)', textAlign: 'center' }}>Halcyon Health · now</span>
                  <div
                    style={{
                      background: 'var(--card)',
                      borderRadius: '18px 18px 18px 4px',
                      padding: '12px 14px',
                      fontSize: '13px',
                      lineHeight: '1.5',
                      color: 'var(--text)',
                      boxShadow: 'var(--shadow)',
                    }}
                  >
                    {$t($v.rqMsg)}
                  </div>
                </div>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Reviews gained from requests</span>
                <TrendChart series={$v.rqTrend} labels={$v.months12} height="130" legend={false} />
              </div>
            </div>
          </Fragment>
        ) : null}
        {$v.gbIsPosts ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
            <div
              style={{
                flex: '1 1 min(100%,320px)',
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>New post</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.pTypes).map((t: any, $index: number) => (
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
              <textarea
                value={$val($v.pText)}
                onChange={$v.onPText}
                rows={5}
                style={{
                  padding: '14px 16px',
                  border: '1px solid var(--line2)',
                  borderRadius: '18px',
                  background: 'var(--card)',
                  color: 'var(--text)',
                  font: '14px/1.6 var(--sans)',
                  resize: 'vertical',
                }}
              ></textarea>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  onClick={$v.aiPost}
                  style={{
                    height: '32px',
                    padding: '0 12px',
                    background: 'var(--tint)',
                    border: '0',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    font: '12px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  ✦ Write for me
                </button>
                <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Up to 1,500 characters</span>
              </div>
              <div
                style={{
                  border: '1.5px dashed var(--line2)',
                  borderRadius: '16px',
                  padding: '20px',
                  textAlign: 'center',
                  fontSize: '13px',
                  color: 'var(--muted)',
                }}
              >
                Drop a photo · 1200 × 900 recommended
              </div>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Button</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.pCtas).map((t: any, $index: number) => (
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
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Post to</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.pLocs).map((t: any, $index: number) => (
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
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>When</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.pWhens).map((t: any, $index: number) => (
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
              <button
                className="ph-17lefk7"
                onClick={$v.schedule}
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
                Schedule post
              </button>
            </div>
            <div
              style={{
                flex: '1.3 1 min(100%,480px)',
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Scheduled & published</span>
              {$arr($v.postRows).map((p: any, $index: number) => (
                <Fragment key={$index}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '12px 0', borderTop: '1px solid var(--line)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--ink)' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: $s(p?.tc) }}></span>
                        {$t(p?.type)}
                      </span>
                      <span
                        style={{
                          justifySelf: 'start',
                          alignSelf: 'center',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          borderRadius: '999px',
                          padding: '2px 10px 2px 8px',
                          fontSize: '12px',
                          background: $s(p?.sbg),
                          color: 'var(--ink)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(p?.sc) }}></span>
                        {$t(p?.s)}
                      </span>
                    </div>
                    <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t(p?.t)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                      {$t(p?.loc)} · {$t(p?.when)} · {$t(p?.v)}
                    </span>
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        ) : null}
        {$v.gbIsQna ? (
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Questions on your profiles</span>
              <button
                className="ph-17t2asy"
                onClick={$v.seedFaq}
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
                ✦ Add common FAQs
              </button>
            </div>
            {$arr($v.qnaRows).map((q: any, $index: number) => (
              <Fragment key={$index}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '14px 0', borderTop: '1px solid var(--line)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '15px', color: 'var(--ink)' }}>{$t(q?.q)}</span>
                    <span
                      style={{
                        justifySelf: 'start',
                        alignSelf: 'center',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        borderRadius: '999px',
                        padding: '2px 10px 2px 8px',
                        fontSize: '12px',
                        background: $s(q?.sbg),
                        color: 'var(--ink)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(q?.sc) }}></span>
                      {$t(q?.s)}
                    </span>
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    {$t(q?.loc)} · {$t(q?.ago)}
                  </span>
                  {q?.hasA ? (
                    <div style={{ fontSize: '14px', color: 'var(--text)', background: 'var(--card2)', borderRadius: '14px', padding: '10px 12px' }}>
                      {$t(q?.a)}
                    </div>
                  ) : null}
                  {q?.noA ? (
                    <div
                      style={{
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                        background: 'var(--tint)',
                        borderRadius: '14px',
                        padding: '10px 12px',
                      }}
                    >
                      <span style={{ flex: '1', minWidth: '220px', fontSize: '13px', color: 'var(--ink)' }}>✦ {$t(q?.sug)}</span>
                      <button
                        onClick={q?.onPost}
                        style={{
                          height: '32px',
                          padding: '0 14px',
                          background: 'var(--ink)',
                          border: '0',
                          borderRadius: '999px',
                          color: 'var(--onink)',
                          font: '12px var(--sans)',
                          cursor: 'pointer',
                        }}
                      >
                        Post answer
                      </button>
                    </div>
                  ) : null}
                </div>
              </Fragment>
            ))}
          </div>
        ) : null}
        {$v.gbIsProf ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
            <div
              style={{
                flex: '1.6 1 min(100%,480px)',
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Profile details</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,220px),1fr))', gap: '14px' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Business name</span>
                  <input
                    defaultValue="Halcyon Health"
                    style={{
                      height: '44px',
                      padding: '0 14px',
                      border: '1px solid var(--line2)',
                      borderRadius: '14px',
                      background: 'var(--card)',
                      color: 'var(--text)',
                      font: '14px var(--sans)',
                    }}
                  />
                </label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Primary category</span>
                  <input
                    defaultValue="Telehealth service"
                    style={{
                      height: '44px',
                      padding: '0 14px',
                      border: '1px solid var(--line2)',
                      borderRadius: '14px',
                      background: 'var(--card)',
                      color: 'var(--text)',
                      font: '14px var(--sans)',
                    }}
                  />
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Description · {$t($v.gbDescN)}</span>
                <button
                  onClick={$v.aiDesc}
                  style={{
                    height: '28px',
                    padding: '0 10px',
                    background: 'var(--tint)',
                    border: '0',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    font: '12px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  ✦ Improve
                </button>
              </div>
              <textarea
                value={$val($v.gbDesc)}
                onChange={$v.onGbDesc}
                rows={4}
                style={{
                  padding: '14px 16px',
                  border: '1px solid var(--line2)',
                  borderRadius: '18px',
                  background: 'var(--card)',
                  color: 'var(--text)',
                  font: '14px/1.6 var(--sans)',
                  resize: 'vertical',
                }}
              ></textarea>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Hours</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(120px,1fr))', gap: '8px' }}>
                {$arr($v.hours).map((h: any, $index: number) => (
                  <Fragment key={$index}>
                    <div style={{ background: 'var(--card2)', borderRadius: '12px', padding: '8px 10px' }}>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t(h?.d)}</div>
                      <div style={{ fontSize: '13px', color: 'var(--ink)' }}>{$t(h?.h)}</div>
                    </div>
                  </Fragment>
                ))}
              </div>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Attributes</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.attrChips).map((t: any, $index: number) => (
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
            <div
              style={{
                flex: '1 1 min(100%,320px)',
                background: 'var(--card)',
                borderRadius: '24px',
                boxShadow: 'var(--shadow)',
                padding: '24px 28px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                minWidth: '0',
                position: 'sticky',
                top: '0',
              }}
            >
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ position: 'relative', width: '110px', height: '110px', flex: 'none' }}>
                  <svg viewBox="0 0 100 100" style={{ width: '110px', height: '110px', transform: 'rotate(-90deg)' }}>
                    <circle cx="50" cy="50" r="40" fill="none" stroke="var(--tint)" strokeWidth="8"></circle>
                    <circle cx="50" cy="50" r="40" fill="none" stroke="var(--c3)" strokeWidth="8" strokeLinecap="round" strokeDasharray={$v.profDash}></circle>
                  </svg>
                  <div style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ font: '300 34px/1 var(--sans)', color: 'var(--ink)' }}>{$t($v.profScore)}</span>
                    <span style={{ fontSize: '10px', color: 'var(--muted)' }}>of 100</span>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '15px', color: 'var(--ink)' }}>Profile completeness</div>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Complete profiles get up to 7× more clicks.</div>
                </div>
              </div>
              {$arr($v.profChecks).map((c: any, $index: number) => (
                <Fragment key={$index}>
                  <div style={{ display: 'grid', gridTemplateColumns: '22px 1fr', gap: '10px', alignItems: 'center', fontSize: '13px', color: 'var(--text)' }}>
                    <span
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        border: `1.5px solid ${$s(c?.border)}`,
                        background: $s(c?.bg),
                        color: '#fff',
                        fontSize: '11px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {$t(c?.mark)}
                    </span>
                    <span>{$t(c?.t)}</span>
                  </div>
                </Fragment>
              ))}
              <button
                className="ph-17lefk7"
                onClick={$v.syncGbp}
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
                Save & sync to Google
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
