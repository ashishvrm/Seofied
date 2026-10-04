// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { DonutChart, TrendChart } from '@/components/charts';

export default function CitationsScreen({ $v }: { $v: Vals }) {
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
            <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Citations</span>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Business listings · 18 directories · 4 locations</span>
          </div>
          <div style={{ font: '300 44px/1.05 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
            Keep every listing <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>right,</em> everywhere.
          </div>
          <div style={{ fontSize: '15px', color: 'var(--muted)', maxWidth: '660px' }}>
            Wrong phone numbers and duplicate listings confuse Google and patients. Audit them, fix them in bulk, and run campaigns to get listed where it
            counts.
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              className="ph-17lefk7"
              onClick={$v.newCamp}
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
              New campaign +
            </button>
            <button
              className="ph-17t2asy"
              onClick={$v.fixAll}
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
              Fix all issues
            </button>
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
          {$arr($v.citTabs).map((t: any, $index: number) => (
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
        {$v.citIsOv ? (
          <Fragment>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '12px' }}>
              {$arr($v.citKpis).map((k: any, $index: number) => (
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
                    <span style={{ font: '300 32px/1 var(--sans)', color: $s(k?.c) }}>{$t(k?.v)}</span>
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Consistency · 12 months</span>
                <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                  Up from 61 to <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>86</em> since the clean-up started.
                </div>
                <TrendChart series={$v.citTrend} labels={$v.months12} height="190" legend={false} />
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Listing status · Midtown</span>
                <DonutChart segs={$v.citSegs} centerLabel="directories" size="150" />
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Locations</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '12px' }}>
                {$arr($v.citLocs).map((l: any, $index: number) => (
                  <Fragment key={$index}>
                    <button
                      className="ph-17t2asy"
                      onClick={l?.onClick}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        textAlign: 'left',
                        background: 'var(--card2)',
                        border: '0',
                        borderRadius: '18px',
                        padding: '16px',
                        cursor: 'pointer',
                        fontFamily: 'var(--sans)',
                      }}
                    >
                      <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', color: 'var(--ink)' }}>
                        <span>{$t(l?.n)}</span>
                        <span>{$t(l?.v)}</span>
                      </span>
                      <span style={{ display: 'block', height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                        <span style={{ display: 'block', height: '6px', borderRadius: '999px', width: `${$s(l?.w)}%`, background: $s(l?.c) }}></span>
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(l?.a)}</span>
                    </button>
                  </Fragment>
                ))}
              </div>
            </div>
          </Fragment>
        ) : null}
        {$v.citIsAudit ? (
          <Fragment>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {$arr($v.citLocChips).map((t: any, $index: number) => (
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
            <div
              style={{
                background: 'var(--card)',
                borderRadius: '24px',
                boxShadow: 'var(--shadow)',
                padding: '24px 28px',
                display: 'flex',
                minWidth: '0',
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: '24px',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: '1 1 220px' }}>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Master listing · source of truth</span>
                <span style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>
                  {$t($v.nap?.n)} · {$t($v.nap?.loc)}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: '12px', flex: '3 1 480px' }}>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Address</span>
                  <div style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t($v.nap?.a)}</div>
                </div>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Phone</span>
                  <div style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t($v.nap?.p)}</div>
                </div>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Website</span>
                  <div style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t($v.nap?.w)}</div>
                </div>
              </div>
              <button
                className="ph-17t2asy"
                onClick={$v.editNap}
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
                Edit details
              </button>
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
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.citFilters).map((t: any, $index: number) => (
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
              <div style={{ overflowX: 'auto' }}>
                <div style={{ minWidth: '820px' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(200px,1.4fr) 120px minmax(180px,1.4fr) 70px 130px',
                      gap: '12px',
                      padding: '4px 0 8px',
                      fontSize: '12px',
                      color: 'var(--muted)',
                    }}
                  >
                    <span>Directory</span>
                    <span>Status</span>
                    <span>What’s wrong</span>
                    <span>Authority</span>
                    <span></span>
                  </div>
                  {$arr($v.dirRows).map((r: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(200px,1.4fr) 120px minmax(180px,1.4fr) 70px 130px',
                          gap: '12px',
                          alignItems: 'center',
                          padding: '11px 0',
                          borderTop: '1px solid var(--line)',
                          fontSize: '13px',
                          color: 'var(--text)',
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '10px',
                              background: 'var(--tint)',
                              color: 'var(--ink)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '11px',
                              flex: 'none',
                            }}
                          >
                            {$t(r?.ini)}
                          </span>
                          <span>
                            <span style={{ display: 'block', color: 'var(--ink)' }}>{$t(r?.n)}</span>
                            <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t(r?.cat)}</span>
                          </span>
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
                        <span style={{ color: 'var(--text)' }}>{$t(r?.issue)}</span>
                        {$t(r?.a)}
                        <button
                          onClick={r?.onAct}
                          style={{
                            justifySelf: 'end',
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
                          {$t(r?.act)}
                        </button>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
            </div>
          </Fragment>
        ) : null}
        {$v.citIsCamp ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
            <div style={{ flex: '1.3 1 min(100%,460px)', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {$arr($v.campRows).map((c: any, $index: number) => (
                <Fragment key={$index}>
                  <button
                    onClick={c?.onClick}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      textAlign: 'left',
                      background: 'var(--card)',
                      border: '0',
                      borderRadius: '22px',
                      boxShadow: 'var(--shadow)',
                      outline: `2px solid ${$s(c?.ring)}`,
                      outlineOffset: '-2px',
                      padding: '18px 20px',
                      cursor: 'pointer',
                      fontFamily: 'var(--sans)',
                    }}
                  >
                    <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '16px', color: 'var(--ink)' }}>{$t(c?.n)}</span>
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
                          background: $s(c?.sbg),
                          color: 'var(--ink)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(c?.sc) }}></span>
                        {$t(c?.s)}
                      </span>
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                      {$t(c?.loc)} · {$t(c?.type)} · due {$t(c?.due)}
                    </span>
                    <span style={{ display: 'flex', height: '10px', borderRadius: '999px', overflow: 'hidden', background: 'var(--card2)' }}>
                      <span style={{ width: `${$s(c?.lw)}%`, background: 'var(--good)' }}></span>
                      <span style={{ width: `${$s(c?.sw)}%`, background: 'var(--c4)' }}></span>
                    </span>
                    <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--muted)' }}>
                      <span>
                        {$t(c?.live)} live · {$t(c?.sub)} submitted · {$t(c?.tot)} total
                      </span>
                      <span
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          background: 'var(--tint)',
                          color: 'var(--ink)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '10px',
                        }}
                      >
                        {$t(c?.own)}
                      </span>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Campaign detail</span>
                <span style={{ fontSize: '13px', color: 'var(--ink)' }}>{$t($v.cmp?.pct)}</span>
              </div>
              <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>{$t($v.cmp?.n)}</div>
              {$arr($v.campDirs).map((d: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 0',
                      borderTop: '1px solid var(--line)',
                      fontSize: '13px',
                    }}
                  >
                    <span style={{ color: 'var(--ink)' }}>{$t(d?.n)}</span>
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
                        background: $s(d?.sbg),
                        color: 'var(--ink)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(d?.sc) }}></span>
                      {$t(d?.s)}
                    </span>
                  </div>
                </Fragment>
              ))}
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Activity</span>
              {$arr($v.campLog).map((l: any, $index: number) => (
                <Fragment key={$index}>
                  <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr', gap: '8px', fontSize: '12px' }}>
                    <span style={{ color: 'var(--muted)' }}>{$t(l?.t)}</span>
                    <span style={{ color: 'var(--ink)' }}>{$t(l?.m)}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        ) : null}
        {$v.citIsLoc ? (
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Locations · 4 of 25 on your plan</span>
              <button
                className="ph-17t2asy"
                onClick={$v.addLoc}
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
                Add location +
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: '760px' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(140px,1fr) minmax(220px,1.6fr) 140px 130px 80px',
                    gap: '12px',
                    padding: '4px 0 8px',
                    fontSize: '12px',
                    color: 'var(--muted)',
                  }}
                >
                  <span>Location</span>
                  <span>Address</span>
                  <span>Phone</span>
                  <span>Consistency</span>
                  <span></span>
                </div>
                {$arr($v.citLocs).map((r: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(140px,1fr) minmax(220px,1.6fr) 140px 130px 80px',
                        gap: '12px',
                        alignItems: 'center',
                        padding: '11px 0',
                        borderTop: '1px solid var(--line)',
                        fontSize: '13px',
                        color: 'var(--text)',
                      }}
                    >
                      <span style={{ color: 'var(--ink)' }}>{$t(r?.n)}</span>
                      <span style={{ color: 'var(--muted)' }}>{$t(r?.a)}</span>
                      {$t(r?.p)}
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '24px' }}>{$t(r?.v)}</span>
                        <span style={{ flex: '1' }}>
                          <span style={{ display: 'block', height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                            <span style={{ display: 'block', height: '6px', borderRadius: '999px', width: `${$s(r?.w)}%`, background: $s(r?.c) }}></span>
                          </span>
                        </span>
                      </span>
                      <button
                        onClick={r?.onClick}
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
                        Audit
                      </button>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
