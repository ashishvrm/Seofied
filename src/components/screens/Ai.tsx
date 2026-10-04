// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { DonutChart, RadarChart, TrendChart } from '@/components/charts';

export default function AiScreen({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1280px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
          <div
            style={{
              flex: '1.4 1 min(100%,480px)',
              minWidth: '0',
              background: 'radial-gradient(90% 120% at 100% 100%,var(--tint) 0%,transparent 55%),var(--card)',
              borderRadius: '28px',
              boxShadow: 'var(--shadow)',
              padding: '32px 36px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>AI answers</span>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>250 questions · 6 assistants · asked daily</span>
            </div>
            <div style={{ font: '300 44px/1.05 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
              AI assistants mention you in <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>22%</em> of answers.
            </div>
            <div style={{ fontSize: '15px', color: 'var(--muted)', maxWidth: '560px' }}>
              Up 5 points in 90 days. Carewell leads at 34% — mostly on insurance questions where you have no page.
            </div>
            <button
              className="ph-17lefk7"
              onClick={$v.addPrompt}
              style={{
                alignSelf: 'flex-start',
                height: '42px',
                padding: '0 18px',
                background: 'var(--ink)',
                border: '0',
                borderRadius: '999px',
                color: 'var(--onink)',
                font: '500 14px var(--sans)',
                cursor: 'pointer',
                marginTop: '4px',
              }}
            >
              Track more questions
            </button>
          </div>
          <div
            style={{
              flex: '1 1 min(100%,320px)',
              minWidth: '0',
              background: 'var(--card)',
              borderRadius: '28px',
              boxShadow: 'var(--shadow)',
              padding: '28px 30px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Share of voice</span>
            <DonutChart segs={$v.sovSegs} total="22%" centerLabel="your share" hideValues={true} size="150" />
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
          {$arr($v.aiTabs).map((t: any, $index: number) => (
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
        {$v.aiIsVis ? (
          <Fragment>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: '16px' }}>
              {$arr($v.engineCards).map((e: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      background: 'var(--card)',
                      borderRadius: '22px',
                      boxShadow: 'var(--shadow)',
                      padding: '18px 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t(e?.n)}</div>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px' }}>
                      <span style={{ font: '300 34px/1 var(--sans)', color: 'var(--ink)' }}>{$t(e?.v)}</span>
                      <span style={{ borderRadius: '999px', padding: '2px 8px', fontSize: '11px', background: $s(e?.dbg), color: $s(e?.dc) }}>{$t(e?.dt)}</span>
                    </div>
                    <div style={{ height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                      <div style={{ height: '6px', borderRadius: '999px', width: `${$s(e?.w)}%`, background: 'var(--ink)' }}></div>
                    </div>
                  </div>
                </Fragment>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>By assistant</span>
                <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                  Carewell leads on <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>every</em> assistant.
                </div>
                <RadarChart
                  axes={$v.aiAxes}
                  series={$v.aiRadar}
                  max="50"
                  size="300"
                  note="Your closest gap is Perplexity (31% vs 41%). It rewards sourced, dated facts — the insurance hub would help most here."
                />
              </div>
              <div
                style={{
                  flex: '1.4 1 min(100%,420px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Share of voice over time</span>
                <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                  Up from 14% to <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>22%</em> in a year.
                </div>
                <TrendChart series={$v.sovTrend} labels={$v.months12} unit="%" height="200" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid var(--line)', paddingTop: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ color: 'var(--ink)' }}>How AI describes you</span>
                    <span style={{ color: 'var(--muted)' }}>1,740 mentions</span>
                  </div>
                  <div style={{ display: 'flex', height: '14px', borderRadius: '999px', overflow: 'hidden', gap: '2px' }}>
                    {$arr($v.sentiment).map((s: any, $index: number) => (
                      <Fragment key={$index}>
                        <div style={{ width: `${$s(s?.w)}%`, background: $s(s?.c) }}></div>
                      </Fragment>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '12px', flexWrap: 'wrap' }}>
                    {$arr($v.sentiment).map((s: any, $index: number) => (
                      <Fragment key={$index}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--muted)' }}>
                          <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: $s(s?.c) }}></span>
                          {$t(s?.t)} <span style={{ color: 'var(--ink)' }}>{$t(s?.v)}</span>
                        </span>
                      </Fragment>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '8px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '18px 24px 10px', flexWrap: 'wrap' }}>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>What AI says when people ask…</span>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Tap a question to read the answer</span>
              </div>
              {$arr($v.promptRows).map((p: any, $index: number) => (
                <Fragment key={$index}>
                  <div style={{ borderTop: '1px solid var(--line)' }}>
                    {' '}
                    <button
                      className="ph-dv6g73"
                      onClick={p?.onToggle}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0,1fr) 120px 130px 90px 32px',
                        gap: '16px',
                        alignItems: 'center',
                        width: '100%',
                        textAlign: 'left',
                        background: 'transparent',
                        border: '0',
                        color: 'var(--text)',
                        padding: '16px 24px',
                        cursor: 'pointer',
                        font: '14px var(--sans)',
                      }}
                    >
                      <span style={{ fontSize: '15px', color: 'var(--ink)' }}>{$t(p?.q)}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }} title="Assistants that mention you">
                        {$arr(p?.dots).map((d: any, $index: number) => (
                          <Fragment key={$index}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: $s(d?.bg) }}></span>
                          </Fragment>
                        ))}
                        <span style={{ fontSize: '12px', color: 'var(--muted)', marginLeft: '6px' }}>{$t(p?.hits)}</span>
                      </span>
                      <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t(p?.pos)}</span>
                      <span
                        style={{ justifySelf: 'start', borderRadius: '999px', padding: '2px 10px', fontSize: '12px', background: $s(p?.sbg), color: $s(p?.sc) }}
                      >
                        {$t(p?.sent)}
                      </span>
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
                        {$t(p?.chev)}
                      </span>
                    </button>{' '}
                    {p?.open ? (
                      <Fragment>
                        {' '}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 24px 20px' }}>
                          <div
                            style={{
                              background: 'var(--card2)',
                              borderRadius: '18px',
                              padding: '16px 18px',
                              fontSize: '15px',
                              lineHeight: '1.65',
                              color: 'var(--text)',
                            }}
                          >
                            <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '6px' }}>{$t(p?.eng)} · today</div>
                            {$t(p?.a)}
                            <mark style={{ background: 'var(--tint2)', color: 'var(--ink)', padding: '1px 4px', borderRadius: '6px' }}>{$t(p?.m)}</mark>
                            {$t(p?.b)}
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>
                              Most recommended: <span style={{ color: 'var(--ink)' }}>{$t(p?.lead)}</span>
                            </span>
                            <button
                              onClick={p?.onFix}
                              style={{
                                height: '36px',
                                padding: '0 16px',
                                background: 'var(--ink)',
                                border: '0',
                                borderRadius: '999px',
                                color: 'var(--onink)',
                                font: '13px var(--sans)',
                                cursor: 'pointer',
                              }}
                            >
                              Improve this answer
                            </button>
                          </div>
                        </div>{' '}
                      </Fragment>
                    ) : null}{' '}
                  </div>
                </Fragment>
              ))}
            </div>
            <div style={{ padding: '8px 8px 0', font: '300 26px var(--sans)', letterSpacing: '-0.02em', color: 'var(--ink)' }}>
              Where AI sends people to <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>competitors</em>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '16px' }}>
              {$arr($v.gapRows).map((g: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      background: 'var(--card)',
                      borderRadius: '24px',
                      boxShadow: 'var(--shadow)',
                      padding: '22px 24px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <div style={{ font: '400 19px/1.25 var(--sans)', color: 'var(--ink)' }}>{$t(g?.t)}</div>
                    <div style={{ fontSize: '14px', color: 'var(--muted)', flex: '1' }}>{$t(g?.m)}</div>
                    <button
                      className="ph-17t2asy"
                      onClick={g?.on}
                      style={{
                        alignSelf: 'flex-start',
                        height: '36px',
                        padding: '0 16px',
                        background: 'transparent',
                        border: '1px solid var(--line2)',
                        borderRadius: '999px',
                        color: 'var(--ink)',
                        font: '13px var(--sans)',
                        cursor: 'pointer',
                      }}
                    >
                      {$t(g?.b)}
                    </button>
                  </div>
                </Fragment>
              ))}
            </div>
          </Fragment>
        ) : null}
        {$v.aiIsAeo ? (
          <Fragment>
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>AEO readiness</span>
                <div style={{ display: 'flex', gap: '18px', alignItems: 'center' }}>
                  <div style={{ position: 'relative', width: '110px', height: '110px', flex: 'none' }}>
                    <svg viewBox="0 0 100 100" style={{ width: '110px', height: '110px', transform: 'rotate(-90deg)' }}>
                      <circle cx="50" cy="50" r="40" fill="none" stroke="var(--tint)" strokeWidth="8"></circle>
                      <circle cx="50" cy="50" r="40" fill="none" stroke="var(--c1)" strokeWidth="8" strokeLinecap="round" strokeDasharray={$v.aeoDash}></circle>
                    </svg>
                    <div style={{ position: 'absolute', inset: '0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ font: '300 34px/1 var(--sans)', color: 'var(--ink)' }}>{$t($v.aeoScore)}</span>
                      <span style={{ fontSize: '10px', color: 'var(--muted)' }}>of 100</span>
                    </div>
                  </div>
                  <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                    AI can read you — but rarely <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>quotes</em> you.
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
                    Answer engine optimization (AEO): how easily ChatGPT, Gemini, Perplexity and AI Overviews can find, trust and quote your pages. It drives
                    the share of voice on the Visibility tab. Carewell scores 77.
                  </span>
                </div>
              </div>
              <div
                style={{
                  flex: '1.4 1 min(100%,480px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>What drives the score</span>
                <RadarChart axes={$v.aeoAx} series={$v.aeoRadar} size="300" />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
              <div
                style={{
                  flex: '1.4 1 min(100%,480px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Can AI crawlers read your site?</span>
                <div style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t($v.blockedTxt)}</div>
                <div style={{ overflowX: 'auto' }}>
                  <div style={{ minWidth: '460px' }}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(160px,1fr) 100px 80px',
                        gap: '12px',
                        padding: '4px 0 8px',
                        fontSize: '12px',
                        color: 'var(--muted)',
                      }}
                    >
                      <span>Crawler</span>
                      <span>Access</span>
                      <span></span>
                    </div>
                    {$arr($v.botRows).map((r: any, $index: number) => (
                      <Fragment key={$index}>
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(160px,1fr) 100px 80px',
                            gap: '12px',
                            alignItems: 'center',
                            padding: '11px 0',
                            borderTop: '1px solid var(--line)',
                            fontSize: '13px',
                            color: 'var(--text)',
                          }}
                        >
                          <span>
                            <span style={{ display: 'block', color: 'var(--ink)' }}>{$t(r?.n)}</span>
                            <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t(r?.d)}</span>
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
                          {r?.fix ? (
                            <button
                              onClick={r?.onFix}
                              style={{
                                height: '30px',
                                padding: '0 12px',
                                background: 'var(--ink)',
                                border: '0',
                                borderRadius: '999px',
                                color: 'var(--onink)',
                                font: '12px var(--sans)',
                                cursor: 'pointer',
                              }}
                            >
                              Allow
                            </button>
                          ) : null}
                        </div>
                      </Fragment>
                    ))}
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap',
                    background: 'var(--card2)',
                    borderRadius: '16px',
                    padding: '12px 16px',
                  }}
                >
                  <span style={{ fontSize: '13px', color: 'var(--ink)' }}>{$t($v.llmsTxt)}</span>
                  {$v.llms ? <span style={{ fontSize: '12px', color: 'var(--good)' }}>✓ Done</span> : null}
                </div>
                <button
                  className="ph-17t2asy"
                  onClick={$v.genLlms}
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
                  Generate llms.txt
                </button>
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Structured data coverage</span>
                <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                  <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>63%</em> of pages have no markup.
                </div>
                <DonutChart segs={$v.schemaSegs} total="3,029" centerLabel="pages" hideValues={true} size="150" />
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Readiness over 13 weeks</span>
              <TrendChart series={$v.aeoTrend} labels={$v.weeks} height="180" />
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Page by page</span>
              <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                Fix the pages AI <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>almost</em> quotes first.
              </div>
              <div style={{ overflowX: 'auto' }}>
                <div style={{ minWidth: '860px' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(160px,1.2fr) 110px 90px minmax(110px,1fr) 60px 80px minmax(170px,1.3fr)',
                      gap: '12px',
                      padding: '4px 0 8px',
                      fontSize: '12px',
                      color: 'var(--muted)',
                    }}
                  >
                    <span>Page</span>
                    <span>AEO score</span>
                    <span>Direct answer</span>
                    <span>Markup</span>
                    <span>Sources</span>
                    <span>Updated</span>
                    <span>Best fix</span>
                  </div>
                  {$arr($v.aeoPages).map((r: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(160px,1.2fr) 110px 90px minmax(110px,1fr) 60px 80px minmax(170px,1.3fr)',
                          gap: '12px',
                          alignItems: 'center',
                          padding: '11px 0',
                          borderTop: '1px solid var(--line)',
                          fontSize: '13px',
                          color: 'var(--text)',
                        }}
                      >
                        <span style={{ color: 'var(--ink)' }}>{$t(r?.u)}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: '26px', color: 'var(--ink)' }}>{$t(r?.v)}</span>
                          <span style={{ flex: '1' }}>
                            <span style={{ display: 'block', height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                              <span style={{ display: 'block', height: '6px', borderRadius: '999px', width: `${$s(r?.w)}%`, background: $s(r?.c) }}></span>
                            </span>
                          </span>
                        </span>
                        <span style={{ color: $s(r?.ac) }}>{$t(r?.ans)}</span>
                        <span style={{ color: 'var(--muted)' }}>{$t(r?.schema)}</span>
                        {$t(r?.src)}
                        <span style={{ color: 'var(--muted)' }}>{$t(r?.fresh)}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>
                          <span>{$t(r?.fix)}</span>
                          <button
                            onClick={r?.onFix}
                            style={{
                              height: '28px',
                              padding: '0 10px',
                              background: 'var(--tint)',
                              border: '0',
                              borderRadius: '999px',
                              color: 'var(--ink)',
                              font: '12px var(--sans)',
                              cursor: 'pointer',
                              flex: 'none',
                            }}
                          >
                            Fix
                          </button>
                        </span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
            </div>
          </Fragment>
        ) : null}
        {$v.aiIsSrc ? (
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Domains AI cites for your questions</span>
              <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                Reddit and Healthline shape <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>most</em> answers.
              </div>
              <div style={{ overflowX: 'auto' }}>
                <div style={{ minWidth: '720px' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(140px,1fr) 90px 140px 80px minmax(180px,1.4fr)',
                      gap: '12px',
                      padding: '4px 0 8px',
                      fontSize: '12px',
                      color: 'var(--muted)',
                    }}
                  >
                    <span>Domain</span>
                    <span>Type</span>
                    <span>Citations</span>
                    <span>You there?</span>
                    <span>What to do</span>
                  </div>
                  {$arr($v.aiSrcRows).map((r: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(140px,1fr) 90px 140px 80px minmax(180px,1.4fr)',
                          gap: '12px',
                          alignItems: 'center',
                          padding: '11px 0',
                          borderTop: '1px solid var(--line)',
                          fontSize: '13px',
                          color: 'var(--text)',
                        }}
                      >
                        <span style={{ color: 'var(--ink)' }}>{$t(r?.d)}</span>
                        <span style={{ color: 'var(--muted)' }}>{$t(r?.type)}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: '30px' }}>{$t(r?.cites)}</span>
                          <span style={{ flex: '1' }}>
                            <span style={{ display: 'block', height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                              <span style={{ display: 'block', height: '6px', borderRadius: '999px', width: `${$s(r?.w)}%`, background: 'var(--c2)' }}></span>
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
                            background: $s(r?.p?.sbg),
                            color: 'var(--ink)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(r?.p?.sc) }}></span>
                          {$t(r?.p?.s)}
                        </span>
                        <span style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
                          <span>{$t(r?.act)}</span>
                          <button
                            onClick={r?.onAct}
                            style={{
                              height: '28px',
                              padding: '0 10px',
                              background: 'var(--tint)',
                              border: '0',
                              borderRadius: '999px',
                              color: 'var(--ink)',
                              font: '12px var(--sans)',
                              cursor: 'pointer',
                              flex: 'none',
                            }}
                          >
                            Add task
                          </button>
                        </span>
                      </div>
                    </Fragment>
                  ))}
                </div>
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>By source type</span>
              <DonutChart segs={$v.srcSegs} centerLabel="citations" size="150" />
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
                <span>Publishers and forums make up 61% of what AI cites. Being mentioned there matters as much as your own pages.</span>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
