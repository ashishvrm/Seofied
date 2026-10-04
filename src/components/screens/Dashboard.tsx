// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { DonutChart, TrendChart } from '@/components/charts';

export default function DashboardScreen({ $v }: { $v: Vals }) {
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
            <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Dashboard</span>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>GA4 · Search Console · Business Profile · reviews · citations · campaigns</span>
          </div>
          <div style={{ font: '300 44px/1.05 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
            Everything for {$t($v.client)}, <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>at a glance.</em>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.dbRanges).map((t: any, $index: number) => (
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
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.dbCmps).map((t: any, $index: number) => (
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
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="ph-17t2asy"
                onClick={$v.toggleDbCust}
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
                Customize
              </button>
              <button
                className="ph-17t2asy"
                onClick={$v.openDs}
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
                Send & schedule
              </button>
            </div>
          </div>
          {$v.dbCustOpen ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))',
                gap: '6px 20px',
                borderTop: '1px solid var(--line)',
                paddingTop: '12px',
              }}
            >
              {$arr($v.dbSecs).map((i: any, $index: number) => (
                <Fragment key={$index}>
                  <button
                    onClick={i?.onClick}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      background: 'transparent',
                      border: '0',
                      padding: '6px 0',
                      color: 'var(--ink)',
                      font: '13px var(--sans)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span>{$t(i?.n)}</span>
                    <span style={{ width: '36px', height: '22px', flex: 'none', borderRadius: '999px', background: $s(i?.track), position: 'relative' }}>
                      <span
                        style={{
                          position: 'absolute',
                          top: '3px',
                          left: `${$s(i?.knob)}px`,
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
          ) : null}
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {$arr($v.dbSrc).map((s: any, $index: number) => (
            <Fragment key={$index}>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'var(--card)',
                  borderRadius: '999px',
                  boxShadow: 'var(--shadow)',
                  padding: '6px 8px 6px 12px',
                  fontSize: '12px',
                  color: 'var(--ink)',
                }}
              >
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: $s(s?.c) }}></span>
                {$t(s?.n)}
                <span style={{ color: 'var(--muted)' }}>{$t(s?.m)}</span>
                {s?.isOff ? (
                  <button
                    onClick={s?.onConnect}
                    style={{
                      height: '24px',
                      padding: '0 10px',
                      background: 'var(--ink)',
                      border: '0',
                      borderRadius: '999px',
                      color: 'var(--onink)',
                      font: '11px var(--sans)',
                      cursor: 'pointer',
                    }}
                  >
                    Connect
                  </button>
                ) : null}
              </span>
            </Fragment>
          ))}
        </div>
        {$v.db?.kpis ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: '12px' }}>
            {$arr($v.dbK).map((k: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{
                    background: 'var(--card)',
                    borderRadius: '20px',
                    boxShadow: 'var(--shadow)',
                    padding: '16px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <span
                    style={{
                      alignSelf: 'flex-start',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      borderRadius: '999px',
                      padding: '2px 9px 2px 7px',
                      fontSize: '11px',
                      background: $s(k?.bg),
                      color: 'var(--ink)',
                    }}
                  >
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: $s(k?.c) }}></span>
                    {$t(k?.src)}
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(k?.l)}</span>
                  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ font: '300 30px/1 var(--sans)', color: 'var(--ink)' }}>{$t(k?.v)}</span>
                    <svg viewBox="0 0 100 30" preserveAspectRatio="none" style={{ width: '72px', height: '28px', flex: 'none', overflow: 'visible' }}>
                      <polygon points={k?.area} fill={k?.c} opacity="0.15"></polygon>
                      <polyline points={k?.spark} fill="none" stroke={k?.c} strokeWidth="2" vectorEffect="non-scaling-stroke"></polyline>
                    </svg>
                  </div>
                  <span style={{ fontSize: '12px', color: 'var(--good)' }}>
                    {$t(k?.d)} · {$t($v.dbRange)}
                  </span>
                </div>
              </Fragment>
            ))}
          </div>
        ) : null}
        {$v.db?.ga4 ? (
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Website traffic · Google Analytics 4</span>
                <button
                  className="ph-1bjenck"
                  onClick={$v.goGa4}
                  style={{
                    background: 'transparent',
                    border: '0',
                    padding: '4px 0',
                    color: 'var(--ink2)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Open GA4 report →
                </button>
              </div>
              <div style={{ font: '300 22px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                Sessions up <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>9%</em> — organic search leads.
              </div>
              <TrendChart series={$v.dbGa4} labels={$v.months12} height="190" events={$v.dbGa4Ev} />
            </div>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Sessions by channel</span>
                <button
                  className="ph-1bjenck"
                  onClick={$v.goGa4}
                  style={{
                    background: 'transparent',
                    border: '0',
                    padding: '4px 0',
                    color: 'var(--ink2)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Details →
                </button>
              </div>
              <DonutChart segs={$v.dbCh} size="150" total="186K" centerLabel="sessions" unit="K" />
            </div>
          </div>
        ) : null}
        {$v.db?.gsc ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Search clicks · Search Console</span>
                <button
                  className="ph-1bjenck"
                  onClick={$v.goGsc}
                  style={{
                    background: 'transparent',
                    border: '0',
                    padding: '4px 0',
                    color: 'var(--ink2)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Open Search Console report →
                </button>
              </div>
              <TrendChart series={$v.dbGsc} labels={$v.months12} height="180" />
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Top queries</span>
                <button
                  className="ph-1bjenck"
                  onClick={$v.goGsc}
                  style={{
                    background: 'transparent',
                    border: '0',
                    padding: '4px 0',
                    color: 'var(--ink2)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  All queries →
                </button>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <div style={{ minWidth: '460px' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(150px,1.4fr) 60px 60px 50px 40px',
                      gap: '12px',
                      padding: '4px 0 8px',
                      fontSize: '12px',
                      color: 'var(--muted)',
                    }}
                  >
                    <span>Query</span>
                    <span>Clicks</span>
                    <span>Impr.</span>
                    <span>CTR</span>
                    <span>Pos.</span>
                  </div>
                  {$arr($v.dbQ).map((r: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(150px,1.4fr) 60px 60px 50px 40px',
                          gap: '12px',
                          alignItems: 'center',
                          padding: '11px 0',
                          borderTop: '1px solid var(--line)',
                          fontSize: '13px',
                          color: 'var(--text)',
                        }}
                      >
                        <span style={{ color: 'var(--ink)' }}>{$t(r?.q)}</span>
                        {$t(r?.c)}
                        <span style={{ color: 'var(--muted)' }}>{$t(r?.i)}</span>
                        {$t(r?.ctr)}
                        {$t(r?.p)}
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}
        {$v.db?.local ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Business Profile · all listings</span>
                <button
                  className="ph-1bjenck"
                  onClick={$v.goGbpOv}
                  style={{
                    background: 'transparent',
                    border: '0',
                    padding: '4px 0',
                    color: 'var(--ink2)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Open Business profiles →
                </button>
              </div>
              <TrendChart series={$v.gbTrend} labels={$v.months12} height="170" unit="K" />
            </div>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Reviews</span>
                <button
                  className="ph-1bjenck"
                  onClick={$v.goGbpRev}
                  style={{
                    background: 'transparent',
                    border: '0',
                    padding: '4px 0',
                    color: 'var(--ink2)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Open reviews →
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                <span style={{ font: '300 40px/1 var(--sans)', color: 'var(--ink)' }}>4.6</span>
                <span style={{ color: 'var(--c4)', letterSpacing: '1px' }}>★★★★★</span>
              </div>
              {$arr($v.rvDist).map((d: any, $index: number) => (
                <Fragment key={$index}>
                  <div style={{ display: 'grid', gridTemplateColumns: '34px minmax(0,1fr) 36px', gap: '8px', alignItems: 'center', fontSize: '12px' }}>
                    <span>{$t(d?.s)}</span>
                    <span style={{ height: '8px', borderRadius: '999px', background: 'var(--card2)', display: 'block' }}>
                      <span style={{ display: 'block', height: '8px', borderRadius: '999px', width: `${$s(d?.w)}%`, background: $s(d?.c) }}></span>
                    </span>
                    <span style={{ color: 'var(--muted)' }}>{$t(d?.v)}</span>
                  </div>
                </Fragment>
              ))}
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>212 new this period · 94% replied</span>
            </div>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Citations</span>
                <button
                  className="ph-1bjenck"
                  onClick={$v.goCit}
                  style={{
                    background: 'transparent',
                    border: '0',
                    padding: '4px 0',
                    color: 'var(--ink2)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Open citations →
                </button>
              </div>
              <DonutChart segs={$v.citSegs} size="130" centerLabel="directories" />
            </div>
          </div>
        ) : null}
        {$v.db?.camps ? (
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Active campaigns across Seofied</span>
              <button
                className="ph-1bjenck"
                onClick={$v.goTasks}
                style={{
                  background: 'transparent',
                  border: '0',
                  padding: '4px 0',
                  color: 'var(--ink2)',
                  font: '13px var(--sans)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Open tasks →
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: '800px' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(200px,1.5fr) 110px 130px 110px 50px minmax(160px,1.2fr)',
                    gap: '12px',
                    padding: '4px 0 8px',
                    fontSize: '12px',
                    color: 'var(--muted)',
                  }}
                >
                  <span>Campaign</span>
                  <span>Type</span>
                  <span>Progress</span>
                  <span>Status</span>
                  <span>Owner</span>
                  <span>Next step</span>
                </div>
                {$arr($v.dbCamps).map((r: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(200px,1.5fr) 110px 130px 110px 50px minmax(160px,1.2fr)',
                        gap: '12px',
                        alignItems: 'center',
                        padding: '11px 0',
                        borderTop: '1px solid var(--line)',
                        fontSize: '13px',
                        color: 'var(--text)',
                      }}
                    >
                      <span style={{ color: 'var(--ink)' }}>{$t(r?.n)}</span>
                      <span
                        style={{
                          justifySelf: 'start',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          borderRadius: '999px',
                          padding: '2px 9px 2px 7px',
                          fontSize: '11px',
                          background: $s(r?.tbg),
                          color: 'var(--ink)',
                        }}
                      >
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: $s(r?.tc) }}></span>
                        {$t(r?.t)}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '30px' }}>{$t(r?.pct)}</span>
                        <span style={{ flex: '1' }}>
                          <span style={{ display: 'block', height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                            <span style={{ display: 'block', height: '6px', borderRadius: '999px', width: `${$s(r?.w)}%`, background: $s(r?.tc) }}></span>
                          </span>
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
                      {$t(r?.own)}
                      <span style={{ color: 'var(--muted)' }}>{$t(r?.next)}</span>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
          </div>
        ) : null}
        {$v.db?.events ? (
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Events</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.dbEvF).map((t: any, $index: number) => (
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
            {$arr($v.dbEv).map((e: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '56px 14px minmax(0,1fr) auto',
                    gap: '12px',
                    alignItems: 'start',
                    padding: '10px 0',
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(e?.d)}</span>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: $s(e?.c), marginTop: '4px' }}></span>
                  <span>
                    <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink)' }}>{$t(e?.ti)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(e?.m)}</span>
                  </span>
                  <span
                    style={{ borderRadius: '999px', padding: '2px 9px', fontSize: '11px', background: $s(e?.bg), color: 'var(--ink)', whiteSpace: 'nowrap' }}
                  >
                    {$t(e?.t)}
                  </span>
                </div>
              </Fragment>
            ))}
          </div>
        ) : null}
      </div>
    </>
  );
}
