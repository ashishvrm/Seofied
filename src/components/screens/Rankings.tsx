// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { DonutChart, TrendChart } from '@/components/charts';

export default function RankingsScreen({ $v }: { $v: Vals }) {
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
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Rankings</span>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>1,420 keywords · New York · checked hourly</span>
          </div>
          <div style={{ font: '300 48px/1.04 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
            <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>62 more</em> keywords on page one.
          </div>
          <div style={{ fontSize: '16px', color: 'var(--muted)', maxWidth: '720px' }}>
            612 moved up, 298 moved down. Almost every drop traces back to one release on the care site.
          </div>
          <div style={{ display: 'flex', height: '14px', borderRadius: '999px', overflow: 'hidden', gap: '2px', marginTop: '8px' }}>
            {$arr($v.bandRows).map((b: any, $index: number) => (
              <Fragment key={$index}>
                <div style={{ width: `${$s(b?.w)}%`, background: $s(b?.c) }}></div>
              </Fragment>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '13px' }}>
            {$arr($v.bandRows).map((b: any, $index: number) => (
              <Fragment key={$index}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: $s(b?.c) }}></span>
                  <span style={{ color: 'var(--muted)' }}>{$t(b?.t)}</span>
                  <span style={{ color: 'var(--ink)' }}>{$t(b?.n)}</span>
                </span>
              </Fragment>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', background: 'var(--card)', borderRadius: '999px', padding: '4px', boxShadow: 'var(--shadow)', flexWrap: 'wrap' }}>
            {$arr($v.rkTabs).map((t: any, $index: number) => (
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
          <button
            className="ph-17lefk7"
            onClick={$v.goTrack}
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
            + Track keywords
          </button>
        </div>
        {$v.rkIsOverview ? (
          <Fragment>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'auto minmax(0,1fr) auto',
                gap: '16px',
                alignItems: 'center',
                background: 'var(--warnbg)',
                borderRadius: '20px',
                padding: '16px 20px',
              }}
            >
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--warn)' }}></span>
              <span style={{ fontSize: '14px', color: 'var(--text)' }}>
                <span style={{ color: 'var(--warn)' }}>Heads up —</span> 14 care-site keywords fell 9–12 places after the Sep 21 release. We found the cause.
              </span>
              <button
                onClick={$v.goAudit}
                style={{
                  height: '36px',
                  padding: '0 16px',
                  background: 'var(--card)',
                  border: '0',
                  borderRadius: '999px',
                  color: 'var(--ink)',
                  font: '13px var(--sans)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Show the fix →
              </button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
              <div
                style={{
                  flex: '1.8 1 min(100%,520px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Page one over 12 weeks</span>
                <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                  Steady climb, one dip on <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>Sep 22.</em>
                </div>
                <TrendChart
                  series={$v.rkTrend}
                  labels={$v.weeks}
                  events={$v.rkEvents}
                  height="210"
                  note="The dip lines up with the Sep 21 care-site release. Page two is shrinking because keywords are moving up, not dropping out."
                />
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Where your keywords sit</span>
                <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                  <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>39%</em> are on page one.
                </div>
                <DonutChart segs={$v.bandSegs} total="3,154" centerLabel="tracked keywords" size="160" />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))', gap: '16px' }}>
              <div
                style={{
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: '24px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)', marginBottom: '6px' }}>Moving up</span>
                {$arr($v.moversUp).map((m: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0,1fr) auto',
                        gap: '12px',
                        padding: '10px 0',
                        borderBottom: '1px solid var(--line)',
                      }}
                    >
                      <span>
                        <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink)' }}>{$t(m?.k)}</span>
                        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                          {$t(m?.m)} · {$t(m?.why)}
                        </span>
                      </span>
                      <span
                        style={{
                          alignSelf: 'center',
                          borderRadius: '999px',
                          padding: '2px 10px',
                          fontSize: '12px',
                          background: 'var(--tint)',
                          color: 'var(--ink)',
                        }}
                      >
                        {$t(m?.d)}
                      </span>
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
                  gap: '6px',
                }}
              >
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)', marginBottom: '6px' }}>Moving down</span>
                {$arr($v.moversDown).map((m: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0,1fr) auto',
                        gap: '12px',
                        padding: '10px 0',
                        borderBottom: '1px solid var(--line)',
                      }}
                    >
                      <span>
                        <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink)' }}>{$t(m?.k)}</span>
                        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                          {$t(m?.m)} · {$t(m?.why)}
                        </span>
                      </span>
                      <span
                        style={{
                          alignSelf: 'center',
                          borderRadius: '999px',
                          padding: '2px 10px',
                          fontSize: '12px',
                          background: 'var(--warnbg)',
                          color: 'var(--warn)',
                        }}
                      >
                        {$t(m?.d)}
                      </span>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
              <div
                style={{
                  flex: '1.4 1 min(100%,520px)',
                  minWidth: '0',
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: '8px 12px',
                }}
              >
                {' '}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', padding: '14px 16px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t($v.rkCount)}</span>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {$arr($v.rkFilters).map((t: any, $index: number) => (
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
                  </div>
                </div>{' '}
                {$arr($v.rkRows).map((r: any, $index: number) => (
                  <Fragment key={$index}>
                    {' '}
                    <button
                      className="ph-dv6g73"
                      onClick={r?.onClick}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '44px minmax(0,1fr) 110px 80px',
                        gap: '14px',
                        alignItems: 'center',
                        width: '100%',
                        textAlign: 'left',
                        background: $s(r?.bg),
                        border: '0',
                        borderTop: '1px solid var(--line)',
                        borderRadius: '14px',
                        color: 'var(--text)',
                        padding: '12px 16px',
                        cursor: 'pointer',
                        font: '14px var(--sans)',
                      }}
                    >
                      <span style={{ font: '300 26px/1 var(--sans)', color: 'var(--ink)' }}>{$t(r?.pos)}</span>
                      <span style={{ minWidth: '0' }}>
                        <span
                          style={{
                            display: 'block',
                            fontSize: '14px',
                            color: 'var(--ink)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {$t(r?.kw)}
                        </span>
                        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                          {$t(r?.url)} · {$t(r?.vol)}/mo
                        </span>
                      </span>
                      <span
                        style={{ justifySelf: 'start', borderRadius: '999px', padding: '2px 10px', fontSize: '12px', background: $s(r?.cbg), color: $s(r?.cc) }}
                      >
                        {$t(r?.chg)}
                      </span>
                      <svg viewBox="0 0 100 28" preserveAspectRatio="none" style={{ width: '76px', height: '24px' }}>
                        <polyline points={r?.spark} fill="none" stroke="var(--ink2)" strokeWidth="1.5" vectorEffect="non-scaling-stroke"></polyline>
                      </svg>
                    </button>{' '}
                  </Fragment>
                ))}{' '}
              </div>
              <div
                style={{
                  flex: '1 1 340px',
                  minWidth: '0',
                  position: 'sticky',
                  top: '0',
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: '24px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                }}
              >
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Selected keyword</span>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px' }}>
                  <div style={{ font: '300 24px/1.15 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>{$t($v.rkHist?.kw)}</div>
                  <div style={{ font: '300 44px/1 var(--sans)', color: 'var(--ink)' }}>{$t($v.rkHist?.pos)}</div>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--muted)' }}>
                  {$t($v.rkHist?.chg)} · {$t($v.rkHist?.best)}
                </div>
                <TrendChart series={$v.rkSelSeries} labels={$v.weeks} invert={true} prefix="#" height="170" />
                <div style={{ borderTop: '1px solid var(--line)', paddingTop: '12px', fontSize: '13px', color: 'var(--muted)' }}>
                  Ranking page <span style={{ color: 'var(--ink)' }}>{$t($v.rkHist?.url)}</span>
                </div>
              </div>
            </div>
          </Fragment>
        ) : null}
        {$v.rkIsChanges ? (
          <Fragment>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.glPeriods).map((t: any, $index: number) => (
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
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className="ph-17t2asy"
                  onClick={$v.exportGl}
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
                  Export CSV
                </button>
                <button
                  className="ph-17t2asy"
                  onClick={$v.scheduleGl}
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
                  Email weekly
                </button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '12px' }}>
              {$arr($v.glKpis).map((k: any, $index: number) => (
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
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
              <div
                style={{
                  flex: '1.1 1 min(100%,400px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>By topic · {$t($v.glPeriod)}</span>
                <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                  Mental health gained most, <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>insurance</em> lost most.
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 130px minmax(0,1fr)', gap: '8px', fontSize: '11px', color: 'var(--muted)' }}>
                  <span style={{ textAlign: 'right' }}>Moved down</span>
                  <span></span>
                  <span>Moved up</span>
                </div>
                {$arr($v.glTopics).map((t: any, $index: number) => (
                  <Fragment key={$index}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 130px minmax(0,1fr)', gap: '8px', alignItems: 'center' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--warn)' }}>{$t(t?.l)}</span>
                        <span
                          style={{
                            display: 'block',
                            height: '14px',
                            borderRadius: '999px 4px 4px 999px',
                            width: `${$s(t?.lw)}%`,
                            background: 'var(--warn)',
                            opacity: '.85',
                          }}
                        ></span>
                      </div>
                      <span style={{ textAlign: 'center', fontSize: '12px', color: 'var(--ink)' }}>{$t(t?.n)}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span
                          style={{
                            display: 'block',
                            height: '14px',
                            borderRadius: '4px 999px 999px 4px',
                            width: `${$s(t?.gw)}%`,
                            background: 'var(--good)',
                            opacity: '.85',
                          }}
                        ></span>
                        <span style={{ fontSize: '11px', color: 'var(--good)' }}>{$t(t?.g)}</span>
                      </div>
                    </div>
                  </Fragment>
                ))}
              </div>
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Weekly movement</span>
                <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                  One bad week: <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>Sep 22.</em>
                </div>
                <TrendChart
                  series={$v.glTrend}
                  labels={$v.weeks}
                  events={$v.rkEvents}
                  height="200"
                  note="61 keywords dropped the week of Sep 22 — 48 of them are on the care site. Every other week, gains beat losses."
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {$arr($v.glFilters).map((t: any, $index: number) => (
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
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
              <div
                style={{
                  flex: '1 1 min(100%,420px)',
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      font: '500 17px/1.3 var(--sans)',
                      letterSpacing: '-0.01em',
                      color: 'var(--ink)',
                    }}
                  >
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--good)', flex: 'none' }}></span>
                    Biggest gains · {$t($v.glGN)}
                  </span>
                </div>
                {$arr($v.glGains).map((g: any, $index: number) => (
                  <Fragment key={$index}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '12px 0', borderTop: '1px solid var(--line)' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: '10px', alignItems: 'center' }}>
                        <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t(g?.k)}</span>
                        <span style={{ borderRadius: '999px', padding: '2px 10px', fontSize: '12px', background: $s(g?.cbg), color: $s(g?.cc) }}>
                          {$t(g?.ch)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', fontSize: '12px', color: 'var(--muted)' }}>
                        <span style={{ color: 'var(--ink)' }}>
                          {$t(g?.from)} → {$t(g?.to)}
                        </span>
                        <span>{$t(g?.vol)}/mo</span>
                        <span style={{ color: $s(g?.dvc) }}>{$t(g?.dv)}</span>
                        <span
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            borderRadius: '999px',
                            padding: '1px 8px 1px 6px',
                            background: $s(g?.tbg),
                            color: 'var(--ink)',
                          }}
                        >
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: $s(g?.tc) }}></span>
                          {$t(g?.topic)}
                        </span>
                        <span>{$t(g?.cause)}</span>
                        <span style={{ color: 'var(--ink2)' }}>{$t(g?.page)}</span>
                      </div>
                    </div>
                  </Fragment>
                ))}
                {$v.noGains ? <div style={{ fontSize: '13px', color: 'var(--muted)', padding: '10px 0' }}>No gains match this filter.</div> : null}
              </div>
              <div
                style={{
                  flex: '1 1 min(100%,420px)',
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      font: '500 17px/1.3 var(--sans)',
                      letterSpacing: '-0.01em',
                      color: 'var(--ink)',
                    }}
                  >
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--warn)', flex: 'none' }}></span>
                    Biggest losses · {$t($v.glLN)}
                  </span>
                </div>
                {$arr($v.glLosses).map((g: any, $index: number) => (
                  <Fragment key={$index}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '12px 0', borderTop: '1px solid var(--line)' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: '10px', alignItems: 'center' }}>
                        <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t(g?.k)}</span>
                        <span style={{ borderRadius: '999px', padding: '2px 10px', fontSize: '12px', background: $s(g?.cbg), color: $s(g?.cc) }}>
                          {$t(g?.ch)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', fontSize: '12px', color: 'var(--muted)' }}>
                        <span style={{ color: 'var(--ink)' }}>
                          {$t(g?.from)} → {$t(g?.to)}
                        </span>
                        <span>{$t(g?.vol)}/mo</span>
                        <span style={{ color: $s(g?.dvc) }}>{$t(g?.dv)}</span>
                        <span
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            borderRadius: '999px',
                            padding: '1px 8px 1px 6px',
                            background: $s(g?.tbg),
                            color: 'var(--ink)',
                          }}
                        >
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: $s(g?.tc) }}></span>
                          {$t(g?.topic)}
                        </span>
                        <span>{$t(g?.cause)}</span>
                        <span style={{ color: 'var(--ink2)' }}>{$t(g?.page)}</span>
                      </div>
                    </div>
                  </Fragment>
                ))}
                {$v.noLosses ? <div style={{ fontSize: '13px', color: 'var(--muted)', padding: '10px 0' }}>No losses match this filter.</div> : null}
              </div>
            </div>
          </Fragment>
        ) : null}
        {$v.rkIsManage ? (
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Add keywords to track</span>
              <textarea
                value={$val($v.trText)}
                onChange={$v.onTrText}
                rows={6}
                placeholder="online therapy for teens\ntelehealth for panic attacks\nvirtual therapist near me"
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
              <span style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '-6px' }}>{$t($v.trCount)}</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  onClick={$v.importGsc}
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
                  From Search Console
                </button>
                <button
                  onClick={$v.suggestKw}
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
                  ✦ Suggest keywords
                </button>
                <button
                  onClick={$v.importCsv}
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
                  Upload CSV
                </button>
              </div>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Tag</span>
                <input
                  value={$val($v.trTag)}
                  onChange={$v.onTrTag}
                  placeholder="e.g. Mental health"
                  style={{
                    height: '42px',
                    padding: '0 14px',
                    border: '1px solid var(--line2)',
                    borderRadius: '999px',
                    background: 'var(--card)',
                    color: 'var(--text)',
                    font: '14px var(--sans)',
                  }}
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Location</span>
                <select
                  value={$val($v.trLoc)}
                  onChange={$v.onTrLoc}
                  style={{
                    height: '42px',
                    padding: '0 14px',
                    border: '1px solid var(--line2)',
                    borderRadius: '999px',
                    background: 'var(--card)',
                    color: 'var(--ink)',
                    font: '14px var(--sans)',
                  }}
                >
                  <option>New York, NY</option>
                  <option>United States</option>
                  <option>Los Angeles, CA</option>
                  <option>London, UK</option>
                </select>
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Device</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {$arr($v.trDevs).map((t: any, $index: number) => (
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Check rankings</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {$arr($v.trFreqs).map((t: any, $index: number) => (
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
              <button
                onClick={$v.addKw}
                style={{
                  height: '44px',
                  padding: '0 18px',
                  background: 'var(--ink)',
                  border: '0',
                  borderRadius: '999px',
                  color: 'var(--onink)',
                  font: '500 14px var(--sans)',
                  cursor: 'pointer',
                }}
              >
                {$t($v.addBtn)}
              </button>
            </div>
            <div
              style={{
                flex: '1.7 1 min(100%,520px)',
                minWidth: '0',
                background: 'var(--card)',
                borderRadius: '24px',
                boxShadow: 'var(--shadow)',
                padding: '20px 22px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t($v.trUsedTxt)}</span>
                  <button
                    onClick={$v.goPlan}
                    style={{ background: 'transparent', border: '0', color: 'var(--ink2)', font: '13px var(--sans)', cursor: 'pointer' }}
                  >
                    Adjust limit →
                  </button>
                </div>
                <div style={{ height: '8px', borderRadius: '999px', background: 'var(--card2)' }}>
                  <div style={{ height: '8px', borderRadius: '999px', width: `${$s($v.trW)}%`, background: 'var(--c2)' }}></div>
                </div>
              </div>
              <input
                value={$val($v.trQ)}
                onChange={$v.onTrQ}
                placeholder="Search tracked keywords or tags"
                style={{
                  height: '42px',
                  padding: '0 16px',
                  border: '1px solid var(--line2)',
                  borderRadius: '999px',
                  background: 'var(--card)',
                  color: 'var(--text)',
                  font: '14px var(--sans)',
                }}
              />
              <div style={{ overflowX: 'auto' }}>
                <div style={{ minWidth: '620px' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(180px,1.5fr) minmax(120px,1fr) 110px 70px 70px 60px 30px',
                      gap: '10px',
                      padding: '4px 0 8px',
                      fontSize: '12px',
                      color: 'var(--muted)',
                    }}
                  >
                    <span>Keyword</span>
                    <span>Tags</span>
                    <span>Location</span>
                    <span>Device</span>
                    <span>Checks</span>
                    <span>Added</span>
                    <span></span>
                  </div>
                  {$arr($v.trRows).map((r: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(180px,1.5fr) minmax(120px,1fr) 110px 70px 70px 60px 30px',
                          gap: '10px',
                          alignItems: 'center',
                          padding: '10px 0',
                          borderTop: '1px solid var(--line)',
                          fontSize: '13px',
                        }}
                      >
                        <span style={{ color: 'var(--ink)' }}>{$t(r?.k)}</span>
                        <span style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {$arr(r?.tags).map((t: any, $index: number) => (
                            <Fragment key={$index}>
                              <span
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  borderRadius: '999px',
                                  padding: '1px 8px 1px 6px',
                                  background: $s(t?.bg),
                                  color: 'var(--ink)',
                                  fontSize: '11px',
                                }}
                              >
                                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: $s(t?.c) }}></span>
                                {$t(t?.t)}
                              </span>
                            </Fragment>
                          ))}
                        </span>
                        <span style={{ color: 'var(--muted)' }}>{$t(r?.loc)}</span>
                        <span style={{ color: 'var(--muted)' }}>{$t(r?.dev)}</span>
                        <span style={{ color: 'var(--muted)' }}>{$t(r?.freq)}</span>
                        <span style={{ color: 'var(--muted)' }}>{$t(r?.added)}</span>
                        <button
                          onClick={r?.onRemove}
                          aria-label="Stop tracking"
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            border: '0',
                            background: 'transparent',
                            color: 'var(--muted)',
                            fontSize: '15px',
                            cursor: 'pointer',
                          }}
                        >
                          ×
                        </button>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
