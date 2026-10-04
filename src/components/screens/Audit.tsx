// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { DonutChart, RadarChart, TrendChart } from '@/components/charts';

export default function AuditScreen({ $v }: { $v: Vals }) {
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
            alignItems: 'center',
            gap: '36px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ position: 'relative', width: '140px', height: '140px', flex: 'none' }}>
            {' '}
            <svg viewBox="0 0 120 120" style={{ width: '140px', height: '140px', transform: 'rotate(-90deg)' }}>
              <circle cx="60" cy="60" r="54" fill="none" stroke="var(--tint)" strokeWidth="8"></circle>
              <circle cx="60" cy="60" r="54" fill="none" stroke="var(--ink)" strokeWidth="8" strokeLinecap="round" strokeDasharray={$v.ring?.dash}></circle>
            </svg>{' '}
            <div style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ font: '300 42px/1 var(--sans)', color: 'var(--ink)' }}>{$t($v.ring?.score)}</span>
              <span style={{ fontSize: '11px', color: 'var(--muted)' }}>of 100</span>
            </div>{' '}
          </div>
          <div style={{ flex: '1 1 280px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Site health</span>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>48,211 pages · checked Saturday</span>
            </div>
            <div style={{ font: '300 44px/1.05 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
              Fix <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>3 things</em> and you’re at 94.
            </div>
            <div style={{ fontSize: '15px', color: 'var(--muted)', maxWidth: '620px' }}>
              We sorted everything by how much traffic it costs you — not by how many pages it touches. The top three are worth ~27K visits a month.
            </div>
          </div>
          <button
            className="ph-17t2asy"
            onClick={$v.rerun}
            style={{
              height: '42px',
              padding: '0 18px',
              background: 'var(--card)',
              border: '1px solid var(--line2)',
              borderRadius: '999px',
              color: 'var(--ink)',
              font: '14px var(--sans)',
              cursor: 'pointer',
            }}
          >
            Check again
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
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Health score · 13 weeks</span>
            <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
              Dropped 3 points after the <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>Sep 21</em> release.
            </div>
            <TrendChart series={$v.healthTrend} labels={$v.weeks} events={$v.hEvents} min="80" max="97" height="200" />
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
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Pages affected</span>
            <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
              <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>1,240</em> pages are urgent.
            </div>
            <DonutChart segs={$v.sevSegs} total="9,052" centerLabel="pages with issues" size="160" />
          </div>
        </div>
        <div style={{ padding: '8px 8px 0', font: '300 26px var(--sans)', letterSpacing: '-0.02em', color: 'var(--ink)' }}>Fix these first</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {$arr($v.fixFirst).map((x: any, $index: number) => (
            <Fragment key={$index}>
              <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', overflow: 'hidden' }}>
                {' '}
                <button
                  onClick={x?.onToggle}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0,1fr) auto 36px',
                    gap: '16px',
                    alignItems: 'center',
                    width: '100%',
                    textAlign: 'left',
                    background: 'transparent',
                    border: '0',
                    color: 'var(--text)',
                    padding: '20px 24px',
                    cursor: 'pointer',
                    fontFamily: 'var(--sans)',
                  }}
                >
                  <span style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '0' }}>
                    <span style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span style={{ borderRadius: '999px', padding: '2px 10px', fontSize: '12px', background: $s(x?.sevBg), color: $s(x?.sevColor) }}>
                        {$t(x?.sev)}
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                        {$t(x?.tech)} · {$t(x?.where)}
                      </span>
                    </span>
                    <span style={{ font: '400 19px/1.25 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>{$t(x?.t)}</span>
                    <span style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '13px', color: 'var(--muted)' }}>
                      <span>{$t(x?.visits)}</span>
                      <span>{$t(x?.pages)}</span>
                      <span>{$t(x?.effort)}</span>
                      <span style={{ color: 'var(--ink)' }}>{$t(x?.pts)}</span>
                    </span>
                  </span>
                  {x?.hasStatus ? (
                    <span
                      style={{
                        borderRadius: '999px',
                        padding: '4px 12px',
                        fontSize: '12px',
                        background: 'var(--tint)',
                        color: 'var(--ink)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {$t(x?.status)}
                    </span>
                  ) : null}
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
                      fontSize: '18px',
                    }}
                  >
                    {$t(x?.chev)}
                  </span>
                </button>{' '}
                {x?.open ? (
                  <Fragment>
                    {' '}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))',
                        gap: '24px',
                        padding: '4px 24px 24px',
                        borderTop: '1px solid var(--line)',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '18px' }}>
                        <div style={{ fontSize: '12px', color: 'var(--muted)' }}>In plain words</div>
                        <div style={{ fontSize: '15px', lineHeight: '1.6', color: 'var(--text)' }}>{$t(x?.why)}</div>
                        <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>How to fix it</div>
                        {$arr(x?.steps).map((s: any, $index: number) => (
                          <Fragment key={$index}>
                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns: '26px 1fr',
                                gap: '10px',
                                alignItems: 'start',
                                fontSize: '14px',
                                color: 'var(--ink)',
                              }}
                            >
                              <span
                                style={{
                                  width: '24px',
                                  height: '24px',
                                  borderRadius: '50%',
                                  background: 'var(--tint)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '12px',
                                }}
                              >
                                {$t(s?.n)}
                              </span>
                              <span style={{ paddingTop: '2px' }}>{$t(s?.s)}</span>
                            </div>
                          </Fragment>
                        ))}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '18px', minWidth: '0' }}>
                        <div style={{ fontSize: '12px', color: 'var(--muted)' }}>The fix</div>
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
                            wordBreak: 'break-word',
                          }}
                        >
                          {$t(x?.fix)}
                        </pre>
                        <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Example pages</div>
                        {$arr(x?.urls).map((u: any, $index: number) => (
                          <Fragment key={$index}>
                            <div style={{ fontSize: '13px', color: 'var(--ink2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {$t(u?.u)}
                            </div>
                          </Fragment>
                        ))}
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
                          <button
                            className="ph-17lefk7"
                            onClick={x?.onTicket}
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
                            Send to developer
                          </button>
                          <button
                            onClick={x?.onCopy}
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
                            Copy fix
                          </button>
                          <button
                            onClick={x?.onFixed}
                            style={{
                              height: '40px',
                              padding: '0 12px',
                              background: 'transparent',
                              border: '0',
                              color: 'var(--ink2)',
                              font: '14px var(--sans)',
                              cursor: 'pointer',
                            }}
                          >
                            Mark fixed
                          </button>
                        </div>
                      </div>
                    </div>{' '}
                  </Fragment>
                ) : null}{' '}
              </div>
            </Fragment>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 8px 0' }}>
          <div style={{ font: '300 26px var(--sans)', letterSpacing: '-0.02em', color: 'var(--ink)' }}>Everything else</div>
          <button
            onClick={$v.toggleAll}
            style={{
              height: '36px',
              padding: '0 16px',
              background: 'var(--card)',
              border: '1px solid var(--line2)',
              borderRadius: '999px',
              color: 'var(--ink)',
              font: '13px var(--sans)',
              cursor: 'pointer',
            }}
          >
            {$t($v.allLabel)}
          </button>
        </div>
        {$v.showAll ? (
          <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '6px 0' }}>
            {$arr($v.rest).map((x: any, $index: number) => (
              <Fragment key={$index}>
                <div style={{ borderTop: '1px solid var(--line)' }}>
                  {' '}
                  <button
                    className="ph-dv6g73"
                    onClick={x?.onToggle}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '90px minmax(0,1fr) 160px 32px',
                      gap: '16px',
                      alignItems: 'center',
                      width: '100%',
                      textAlign: 'left',
                      background: 'transparent',
                      border: '0',
                      color: 'var(--text)',
                      padding: '14px 24px',
                      cursor: 'pointer',
                      font: '14px var(--sans)',
                    }}
                  >
                    <span
                      style={{
                        justifySelf: 'start',
                        borderRadius: '999px',
                        padding: '2px 10px',
                        fontSize: '12px',
                        background: $s(x?.sevBg),
                        color: $s(x?.sevColor),
                      }}
                    >
                      {$t(x?.sev)}
                    </span>
                    <span>
                      <span style={{ display: 'block', color: 'var(--ink)' }}>{$t(x?.t)}</span>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                        {$t(x?.tech)} · {$t(x?.pages)}
                      </span>
                    </span>
                    <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t(x?.visits)}</span>
                    <span
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        background: 'var(--tint)',
                        color: 'var(--ink)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {$t(x?.chev)}
                    </span>
                  </button>{' '}
                  {x?.open ? (
                    <Fragment>
                      {' '}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '0 24px 18px 130px' }}>
                        <div style={{ fontSize: '14px', lineHeight: '1.6' }}>{$t(x?.why)}</div>
                        <pre
                          style={{
                            margin: '0',
                            background: 'var(--card2)',
                            border: '1px solid var(--line)',
                            borderRadius: '14px',
                            color: 'var(--ink)',
                            padding: '12px 14px',
                            font: '12px/1.6 ui-monospace,Menlo,monospace',
                            whiteSpace: 'pre-wrap',
                          }}
                        >
                          {$t(x?.fix)}
                        </pre>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={x?.onTicket}
                            style={{
                              height: '36px',
                              padding: '0 14px',
                              background: 'var(--ink)',
                              border: '0',
                              borderRadius: '999px',
                              color: 'var(--onink)',
                              font: '13px var(--sans)',
                              cursor: 'pointer',
                            }}
                          >
                            Send to developer
                          </button>
                          <button
                            onClick={x?.onFixed}
                            style={{
                              height: '36px',
                              padding: '0 12px',
                              background: 'transparent',
                              border: '0',
                              color: 'var(--ink2)',
                              font: '13px var(--sans)',
                              cursor: 'pointer',
                            }}
                          >
                            Mark fixed
                          </button>
                        </div>
                      </div>{' '}
                    </Fragment>
                  ) : null}{' '}
                </div>
              </Fragment>
            ))}
          </div>
        ) : null}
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
          <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>By area</span>
          <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
            Strong on security, weakest on <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>international</em> and speed.
          </div>
          <RadarChart
            axes={$v.catAxes}
            series={$v.catRadar}
            size="320"
            note="You beat the industry median in 5 of 7 areas. International (UK language tags) and Speed are below it — both are in your fix list above."
          />
        </div>
      </div>
    </>
  );
}
