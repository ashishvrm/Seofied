// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { DonutChart, RadarChart, TrendChart } from '@/components/charts';

export default function OverviewScreen({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1280px' }}>
        <div
          style={{
            background: 'radial-gradient(90% 120% at 100% 0%,var(--tint) 0%,transparent 55%),var(--card)',
            borderRadius: '28px',
            boxShadow: 'var(--shadow)',
            padding: '32px 36px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>{$t($v.client)}</span>
              <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Healthcare · US, UK</span>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Updated 12 min ago</span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="ph-17t2asy"
                onClick={$v.share}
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
                Share with client
              </button>
              <button
                className="ph-17lefk7"
                onClick={$v.genReport}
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
                Create report
              </button>
            </div>
          </div>
          <div style={{ font: '300 48px/1.04 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)', maxWidth: '820px', marginTop: '8px' }}>
            {$t($v.client)} is <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>up 3.1 points</em> this quarter.
          </div>
          <div style={{ fontSize: '16px', lineHeight: '1.55', color: 'var(--muted)', maxWidth: '760px', textWrap: 'pretty' }}>
            The therapy refresh put 212 keywords on page one. One problem on the care site is quietly costing traffic, and AI assistants still send insurance
            questions to Carewell.
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '8px 8px 0' }}>
          <div style={{ font: '300 26px var(--sans)', letterSpacing: '-0.02em', color: 'var(--ink)' }}>
            Do next <span style={{ fontSize: '15px', color: 'var(--muted)' }}>· {$t($v.openCount)}</span>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Ranked by impact ÷ effort</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '16px' }}>
          {$arr($v.actions).map((a: any, $index: number) => (
            <Fragment key={$index}>
              <div
                style={{
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  opacity: $s(a?.op),
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>{$t(a?.k)}</span>
                  {a?.isDone ? <span style={{ fontSize: '12px', color: 'var(--ink)' }}>✓ Done</span> : null}
                </div>
                <div style={{ font: '400 20px/1.25 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>{$t(a?.t)}</div>
                <div style={{ fontSize: '14px', color: 'var(--muted)', flex: '1' }}>{$t(a?.m)}</div>
                <div style={{ display: 'flex', gap: '16px', borderTop: '1px solid var(--line)', paddingTop: '12px', fontSize: '13px' }}>
                  <span>
                    <span style={{ display: 'block', fontSize: '11px', color: 'var(--muted)' }}>Impact</span>
                    <span style={{ color: 'var(--ink)' }}>{$t(a?.impact)}</span>
                  </span>
                  <span>
                    <span style={{ display: 'block', fontSize: '11px', color: 'var(--muted)' }}>Effort</span>
                    <span style={{ color: 'var(--ink)' }}>{$t(a?.effort)}</span>
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {a?.notDone ? (
                    <button
                      className="ph-17lefk7"
                      onClick={a?.on}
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
                      {$t(a?.b)}
                    </button>
                  ) : null}
                  <button
                    onClick={a?.onDone}
                    style={{
                      height: '40px',
                      padding: '0 14px',
                      background: 'transparent',
                      border: '0',
                      color: 'var(--ink2)',
                      font: '14px var(--sans)',
                      cursor: 'pointer',
                    }}
                  >
                    {$t(a?.doneLabel)}
                  </button>
                </div>
              </div>
            </Fragment>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '16px' }}>
          {$arr($v.homeKpis).map((k: any, $index: number) => (
            <Fragment key={$index}>
              <div
                title={k?.info}
                style={{
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: '22px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t(k?.label)}</span>
                  <span style={{ borderRadius: '999px', padding: '2px 8px', fontSize: '12px', background: $s(k?.dbg), color: $s(k?.dc) }}>{$t(k?.dt)}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '10px' }}>
                  <div style={{ font: '300 44px/1 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>{$t(k?.value)}</div>
                  <svg viewBox="0 0 100 30" preserveAspectRatio="none" style={{ width: '96px', height: '38px', flex: 'none', overflow: 'visible' }}>
                    <polygon points={k?.sparkArea} fill={k?.color} opacity="0.15"></polygon>
                    <polyline
                      points={k?.spark}
                      fill="none"
                      stroke={k?.color}
                      strokeWidth="2"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                    ></polyline>
                  </svg>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(k?.note)}</div>
              </div>
            </Fragment>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
          <div
            style={{
              flex: '2 1 min(100%,480px)',
              minWidth: '0',
              background: 'var(--card)',
              borderRadius: '24px',
              boxShadow: 'var(--shadow)',
              padding: '24px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
              <div>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Visibility</span>
                <div style={{ font: '300 26px/1.15 var(--sans)', letterSpacing: '-0.02em', color: 'var(--ink)', marginTop: '10px' }}>
                  Closing in on <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>Carewell</em>
                </div>
              </div>
            </div>
            <TrendChart
              series={$v.visSeries}
              labels={$v.flab}
              unit="%"
              forecastFrom="12"
              events={$v.visEvents}
              height="230"
              note="On this pace you reach 36.9% by December — level with Carewell — if the care-site fix ships this week. Hover to compare month by month; tap a name to hide it."
            />
          </div>
          <div
            style={{
              flex: '1 1 300px',
              minWidth: '0',
              background: 'var(--card)',
              borderRadius: '24px',
              boxShadow: 'var(--shadow)',
              padding: '24px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>What changed</span>
            <div style={{ fontSize: '13px', color: 'var(--muted)' }}>Events Seofied linked to movement in your data.</div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {$arr($v.events).map((e: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '56px 12px minmax(0,1fr)',
                      gap: '10px',
                      padding: '10px 0',
                      borderBottom: '1px solid var(--line)',
                    }}
                  >
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(e?.d)}</span>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: $s(e?.dot), marginTop: '6px' }}></span>
                    <span>
                      <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink)' }}>{$t(e?.t)}</span>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(e?.m)}</span>
                    </span>
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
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
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Strengths at a glance</span>
            <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
              Ahead on <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>content</em>, behind on links and AI.
            </div>
            <RadarChart axes={$v.radarAxes} series={$v.radarSeries} size="300" />
          </div>
          <div
            style={{
              flex: '1 1 min(100%,340px)',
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
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Where visits come from</span>
            <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
              Therapy pages bring <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>36%</em> of visits.
            </div>
            <DonutChart segs={$v.topicSegs} total="412K" centerLabel="visits / month" unit="K" size="160" />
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
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Q4 goals</span>
            <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
              3 of 4 <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>on track.</em>
            </div>
            {$arr($v.goals).map((g: any, $index: number) => (
              <Fragment key={$index}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '8px 0', borderTop: '1px solid var(--line)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t(g?.t)}</span>
                    <span style={{ borderRadius: '999px', padding: '2px 9px', fontSize: '11px', background: $s(g?.sbg), color: 'var(--ink)' }}>{$t(g?.s)}</span>
                  </div>
                  <div style={{ height: '8px', borderRadius: '999px', background: 'var(--card2)' }}>
                    <div style={{ height: '8px', borderRadius: '999px', width: `${$s(g?.w)}%`, background: $s(g?.c) }}></div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--muted)' }}>
                    <span>Now {$t(g?.now)}</span>
                    <span>Target {$t(g?.target)}</span>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,380px),1fr))', gap: '16px' }}>
          <div
            style={{
              background: 'var(--card)',
              borderRadius: '24px',
              boxShadow: 'var(--shadow)',
              padding: '24px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>You vs. competitors</span>
              <button
                onClick={$v.goRankings}
                style={{ background: 'transparent', border: '0', color: 'var(--ink2)', font: '13px var(--sans)', cursor: 'pointer' }}
              >
                Rankings →
              </button>
            </div>
            {$arr($v.compRows).map((r: any, $index: number) => (
              <Fragment key={$index}>
                <div style={{ display: 'grid', gridTemplateColumns: '120px minmax(0,1fr) 56px 64px', gap: '12px', alignItems: 'center', fontSize: '14px' }}>
                  <span style={{ fontWeight: $s(r?.weight), color: 'var(--ink)' }}>{$t(r?.name)}</span>
                  <span style={{ height: '10px', borderRadius: '999px', background: 'var(--card2)' }}>
                    <span style={{ display: 'block', height: '10px', borderRadius: '999px', width: `${$s(r?.w)}%`, background: $s(r?.bar) }}></span>
                  </span>
                  <span style={{ textAlign: 'right', color: 'var(--ink)' }}>{$t(r?.vis)}</span>
                  <span style={{ textAlign: 'right', fontSize: '12px', color: $s(r?.dc) }}>{$t(r?.dt)}</span>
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Working in the background</span>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Every action logged & reversible</span>
            </div>
            {$arr($v.agents).map((a: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 0',
                    borderBottom: '1px solid var(--line)',
                  }}
                >
                  <span>
                    <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink)' }}>{$t(a?.n)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(a?.m)}</span>
                  </span>
                  <span style={{ borderRadius: '999px', padding: '3px 10px', fontSize: '12px', background: $s(a?.sbg), color: $s(a?.sc) }}>{$t(a?.s)}</span>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderTop: '1px solid var(--line2)',
            padding: '10px 8px 0',
            fontSize: '11px',
            color: 'var(--muted)',
          }}
        >
          <span>Seofied</span>
          <span>{$t($v.client)} · data as of 12 min ago</span>
        </div>
      </div>
    </>
  );
}
