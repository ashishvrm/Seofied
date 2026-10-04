// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { DonutChart, TrendChart } from '@/components/charts';

export default function TasksScreen({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1280px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
          <div
            style={{
              flex: '1.4 1 min(100%,480px)',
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
              <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Tasks</span>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Everything to do for {$t($v.client)}</span>
            </div>
            <div style={{ font: '300 44px/1.05 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
              <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>{$t($v.tkOpen)} open</em> tasks across 6 areas.
            </div>
            <div style={{ fontSize: '15px', color: 'var(--muted)', maxWidth: '620px' }}>
              Every recommendation can become a task in one click. Finished tasks feed back to Seofied, so it learns what your team acts on.
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.tkFilters).map((t: any, $index: number) => (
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
              <button
                className="ph-17lefk7"
                onClick={$v.addTask}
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
                New task +
              </button>
            </div>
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
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>This sprint</span>
            <DonutChart segs={$v.tkSegs} centerLabel="tasks" size="150" />
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
          <div style={{ flex: '1.6 1 min(100%,540px)', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {$arr($v.tkGroups).map((g: any, $index: number) => (
              <Fragment key={$index}>
                <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '8px 12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 14px 8px', fontSize: '14px', color: 'var(--ink)' }}>
                    <span>{$t(g?.g)}</span>
                    <span style={{ color: 'var(--muted)', fontSize: '12px' }}>{$t(g?.n)}</span>
                  </div>
                  {$arr(g?.items).map((t: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '26px minmax(0,1fr) auto',
                          gap: '12px',
                          alignItems: 'center',
                          padding: '12px 14px',
                          borderTop: '1px solid var(--line)',
                          opacity: $s(t?.op),
                        }}
                      >
                        <button
                          onClick={t?.onToggle}
                          aria-label="Done"
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            border: `1.5px solid ${$s(t?.bborder)}`,
                            background: $s(t?.box),
                            color: '#fff',
                            fontSize: '12px',
                            lineHeight: '1',
                            cursor: 'pointer',
                            padding: '0',
                          }}
                        >
                          {$t(t?.mark)}
                        </button>
                        <span style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                          <span style={{ fontSize: '14px', color: 'var(--ink)', textDecoration: $s(t?.deco) }}>{$t(t?.t)}</span>
                          <span style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', fontSize: '11px' }}>
                            <button
                              onClick={t?.onGo}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                                border: '0',
                                borderRadius: '999px',
                                padding: '2px 9px 2px 7px',
                                background: $s(t?.mbg),
                                color: 'var(--ink)',
                                font: '11px var(--sans)',
                                cursor: 'pointer',
                              }}
                            >
                              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(t?.mc) }}></span>
                              {$t(t?.mod)}
                            </button>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--muted)' }}>
                              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(t?.pc) }}></span>
                              {$t(t?.pr)}
                            </span>
                            <span style={{ color: 'var(--muted)' }}>Due {$t(t?.due)}</span>
                          </span>
                        </span>
                        <span
                          title={t?.owner}
                          style={{
                            width: '30px',
                            height: '30px',
                            borderRadius: '50%',
                            background: 'var(--tint)',
                            color: 'var(--ink)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '11px',
                          }}
                        >
                          {$t(t?.ini)}
                        </span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </Fragment>
            ))}
          </div>
          <div style={{ flex: '1 1 min(100%,340px)', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Burndown · 10 days</span>
              <TrendChart series={$v.burn} labels={$v.days10} height="160" min="0" />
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Open by area</span>
              <DonutChart segs={$v.modSegs} centerLabel="open tasks" size="140" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
