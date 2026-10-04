// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { DonutChart, TrendChart } from '@/components/charts';

export default function ReportsScreen({ $v }: { $v: Vals }) {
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
          }}
        >
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Reports</span>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Written by Seofied AI · you approve before anything is sent</span>
          </div>
          <div style={{ font: '300 48px/1.04 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
            September’s report is <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>already written.</em>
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
              {$arr($v.rpViews).map((t: any, $index: number) => (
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
            <span style={{ fontSize: '13px', color: 'var(--ink)' }}>
              {$t($v.rpLabel)} <span style={{ color: 'var(--muted)' }}>{$t($v.rpCmpLab)}</span>
            </span>
          </div>
          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
            {$v.rpIsCustom ? (
              <Fragment>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>From</span>
                  <input
                    type="date"
                    value={$val($v.rpFrom)}
                    onChange={$v.onRpFrom}
                    style={{
                      height: '38px',
                      padding: '0 12px',
                      border: '1px solid var(--line2)',
                      borderRadius: '999px',
                      background: 'var(--card)',
                      color: 'var(--text)',
                      font: '13px var(--sans)',
                    }}
                  />
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>To</span>
                  <input
                    type="date"
                    value={$val($v.rpTo)}
                    onChange={$v.onRpTo}
                    style={{
                      height: '38px',
                      padding: '0 12px',
                      border: '1px solid var(--line2)',
                      borderRadius: '999px',
                      background: 'var(--card)',
                      color: 'var(--text)',
                      font: '13px var(--sans)',
                    }}
                  />
                </label>
              </Fragment>
            ) : null}
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Compare</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {$arr($v.rpCmps).map((t: any, $index: number) => (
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
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
          <div style={{ flex: '1 1 min(100%,280px)', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {$arr($v.rpList).map((r: any, $index: number) => (
              <Fragment key={$index}>
                <button
                  className="ph-17gw3v1"
                  onClick={r?.onClick}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                    textAlign: 'left',
                    background: $s(r?.bg),
                    boxShadow: $s(r?.shadow),
                    border: '0',
                    borderRadius: '18px',
                    padding: '14px 16px',
                    cursor: 'pointer',
                    fontFamily: 'var(--sans)',
                  }}
                >
                  <span style={{ fontSize: '15px', color: 'var(--ink)' }}>{$t(r?.t)}</span>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                    {$t(r?.s)} · {$t(r?.tpl)}
                  </span>
                </button>
              </Fragment>
            ))}
            <div
              style={{
                background: 'var(--card)',
                borderRadius: '20px',
                boxShadow: 'var(--shadow)',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                marginTop: '12px',
              }}
            >
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Writing style</div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.tones).map((t: any, $index: number) => (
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
              <button
                onClick={$v.toggleWhite}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  background: 'transparent',
                  border: '0',
                  padding: '0',
                  color: 'var(--text)',
                  font: '14px var(--sans)',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ width: '36px', height: '22px', flex: 'none', borderRadius: '999px', background: $s($v.rp?.wtrack), position: 'relative' }}>
                  <span
                    style={{
                      position: 'absolute',
                      top: '3px',
                      left: `${$s($v.rp?.wknob)}px`,
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      background: 'var(--card)',
                      boxShadow: '0 1px 2px rgba(0,0,0,.2)',
                    }}
                  ></span>
                </span>
                White-label for the client
              </button>
              <div style={{ fontSize: '12px', color: 'var(--muted)', borderTop: '1px solid var(--line)', paddingTop: '12px' }}>
                Sends monthly on the 1st to priya@halcyonhealth.com + 2
              </div>
            </div>
            <div
              style={{
                background: 'var(--card)',
                borderRadius: '20px',
                boxShadow: 'var(--shadow)',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                marginTop: '12px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                <span style={{ fontSize: '14px', color: 'var(--ink)' }}>Widgets · {$t($v.rpViewName)}</span>
                <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t($v.rpCount)}</span>
              </div>
              {$arr($v.rpGroups).map((g: any, $index: number) => (
                <Fragment key={$index}>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', paddingTop: '10px' }}>{$t(g?.g)}</div>
                  {$arr(g?.items).map((i: any, $index: number) => (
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
                          padding: '5px 0',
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
                </Fragment>
              ))}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', borderTop: '1px solid var(--line)', paddingTop: '12px', marginTop: '8px' }}>
                <button
                  onClick={$v.rpAllOn}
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
                  All on
                </button>
                <button
                  onClick={$v.rpReset}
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
                  Reset
                </button>
                <button
                  onClick={$v.rpSaveTpl}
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
                  Save as template
                </button>
              </div>
            </div>
          </div>
          <div style={{ flex: '2.2 1 min(100%,560px)', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', padding: '0 4px' }}>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>
                {$t($v.rp?.title)} · {$t($v.rp?.status)}
              </span>
              <span style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={$v.rpSched}
                  style={{
                    height: '38px',
                    padding: '0 16px',
                    background: 'var(--card)',
                    border: '1px solid var(--line2)',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Schedule
                </button>
                <button
                  onClick={$v.dlReport}
                  style={{
                    height: '38px',
                    padding: '0 16px',
                    background: 'var(--card)',
                    border: '1px solid var(--line2)',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Download PDF
                </button>
                <button
                  onClick={$v.sendReport}
                  style={{
                    height: '38px',
                    padding: '0 18px',
                    background: 'var(--ink)',
                    border: '0',
                    borderRadius: '999px',
                    color: 'var(--onink)',
                    font: '500 13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Approve & send
                </button>
              </span>
            </div>
            <div
              style={{
                background: 'var(--card)',
                borderRadius: '28px',
                boxShadow: 'var(--shadow)',
                padding: '36px 40px',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--ink)' }}>
                <span style={{ fontWeight: '700' }}>{$t($v.rp?.brand)}</span>
                <span style={{ color: 'var(--muted)' }}>{$t($v.rp?.brandSub)}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ font: '300 36px/1.05 var(--sans)', letterSpacing: '-0.025em', color: 'var(--ink)' }}>
                  {$t($v.rpViewName)} report · <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>{$t($v.rpLabel)}</em>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t($v.rpCmpLab)}</div>
              </div>
              {$v.w?.narrative ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Summary</div>
                  <div style={{ fontSize: '16px', lineHeight: '1.65', color: 'var(--text)', maxWidth: '680px', textWrap: 'pretty' }}>{$t($v.rpNarr)}</div>
                </div>
              ) : null}
              {$v.w?.kpis ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Headline numbers</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: '10px' }}>
                    {$arr($v.rpK).map((k: any, $index: number) => (
                      <Fragment key={$index}>
                        <div style={{ background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                          <div style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t(k?.l)}</div>
                          <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>{$t(k?.v)}</div>
                          <div style={{ fontSize: '11px', color: 'var(--good)' }}>{$t(k?.d)}</div>
                        </div>
                      </Fragment>
                    ))}
                  </div>
                </div>
              ) : null}
              {$v.w?.vis ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Visibility vs competitors</div>
                  <TrendChart series={$v.rpVis} labels={$v.rpLabels} height="160" unit="%" />
                </div>
              ) : null}
              {$v.w?.gl ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Keyword gains & losses</div>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <div style={{ flex: '1 1 140px', background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Moved up</div>
                      <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>
                        <span style={{ color: 'var(--good)' }}>{$t($v.rpGl?.up)}</span>
                      </div>
                    </div>
                    <div style={{ flex: '1 1 140px', background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Moved down</div>
                      <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>
                        <span style={{ color: 'var(--warn)' }}>{$t($v.rpGl?.down)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
              {$v.w?.topkw ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Top keywords</div>
                  {$arr($v.rpTopKw).map((x: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(0,1fr) 50px 60px 70px',
                          gap: '10px',
                          fontSize: '13px',
                          padding: '6px 0',
                          borderTop: '1px solid var(--line)',
                        }}
                      >
                        <span style={{ color: 'var(--ink)' }}>{$t(x?.k)}</span>
                        <span>{$t(x?.p)}</span>
                        <span style={{ color: $s(x?.dc) }}>{$t(x?.d)}</span>
                        <span style={{ color: 'var(--muted)' }}>{$t(x?.v)}/mo</span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              ) : null}
              {$v.w?.bands ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Where keywords rank</div>
                  <DonutChart segs={$v.bandSegs} size="120" total="3,154" centerLabel="keywords" hideValues={true} />
                </div>
              ) : null}
              {$v.w?.ga4 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Website traffic · Google Analytics 4</div>
                  <TrendChart series={$v.rpGa4} labels={$v.rpLabels} height="150" />
                </div>
              ) : null}
              {$v.w?.conv ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Conversions & revenue · Google Analytics 4</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
                    <div style={{ flex: '1.4 1 260px', minWidth: '0' }}>
                      <DonutChart segs={$v.rpConv} size="120" total="3,820" centerLabel="conversions" />
                    </div>
                    <div style={{ flex: '1 1 200px', minWidth: '0' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ flex: '1 1 140px', background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                          <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Revenue</div>
                          <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>$412K</div>
                        </div>
                        <div style={{ flex: '1 1 140px', background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                          <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Conversion rate</div>
                          <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>2.1%</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
              {$v.w?.gsc ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Clicks & impressions · Search Console</div>
                  <TrendChart series={$v.rpGsc} labels={$v.rpLabels} height="150" />
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <div style={{ flex: '1 1 140px', background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Impressions</div>
                      <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>6.2M</div>
                    </div>
                    <div style={{ flex: '1 1 140px', background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Click-through rate</div>
                      <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>2.4%</div>
                    </div>
                    <div style={{ flex: '1 1 140px', background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Average position</div>
                      <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>17.4</div>
                    </div>
                  </div>
                </div>
              ) : null}
              {$v.w?.pages ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Top pages</div>
                  {$arr($v.rpPages).map((x: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(0,1fr) 70px 60px',
                          gap: '10px',
                          fontSize: '13px',
                          padding: '6px 0',
                          borderTop: '1px solid var(--line)',
                        }}
                      >
                        <span style={{ color: 'var(--ink)' }}>{$t(x?.u)}</span>
                        <span>{$t(x?.v)}</span>
                        <span style={{ color: $s(x?.dc) }}>{$t(x?.d)}</span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              ) : null}
              {$v.w?.ai ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>AI answer share of voice</div>
                  <TrendChart series={$v.rpAi} labels={$v.rpLabels} height="140" unit="%" />
                </div>
              ) : null}
              {$v.w?.aeo ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>AEO readiness</div>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <div style={{ flex: '1 1 140px', background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>AEO score</div>
                      <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>{$t($v.aeoScore)} / 100</div>
                    </div>
                    <div style={{ flex: '1 1 140px', background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Pages with direct answers</div>
                      <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>3 of 6</div>
                    </div>
                    <div style={{ flex: '1 1 140px', background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>AI crawlers allowed</div>
                      <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>6 of 7</div>
                    </div>
                  </div>
                </div>
              ) : null}
              {$v.w?.gbp ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Business Profile actions</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
                    <div style={{ flex: '1.4 1 260px', minWidth: '0' }}>
                      <TrendChart series={$v.rpCalls} labels={$v.rpLabels} height="130" />
                    </div>
                    <div style={{ flex: '1 1 200px', minWidth: '0' }}>
                      <DonutChart segs={$v.gbActs} size="120" centerLabel="actions" hideValues={true} />
                    </div>
                  </div>
                </div>
              ) : null}
              {$v.w?.reviews ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Reviews & rating</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
                    <div style={{ flex: '1.4 1 260px', minWidth: '0' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {$arr($v.rvDist).map((d: any, $index: number) => (
                          <Fragment key={$index}>
                            <div
                              style={{ display: 'grid', gridTemplateColumns: '36px minmax(0,1fr) 40px', gap: '10px', alignItems: 'center', fontSize: '12px' }}
                            >
                              <span>{$t(d?.s)}</span>
                              <span style={{ height: '8px', borderRadius: '999px', background: 'var(--card)', display: 'block' }}>
                                <span style={{ display: 'block', height: '8px', borderRadius: '999px', width: `${$s(d?.w)}%`, background: $s(d?.c) }}></span>
                              </span>
                              <span style={{ color: 'var(--muted)' }}>{$t(d?.v)}</span>
                            </div>
                          </Fragment>
                        ))}
                      </div>
                    </div>
                    <div style={{ flex: '1 1 200px', minWidth: '0' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ flex: '1 1 140px', background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                          <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Average rating</div>
                          <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>4.6 ★</div>
                        </div>
                        <div style={{ flex: '1 1 140px', background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                          <div style={{ fontSize: '11px', color: 'var(--muted)' }}>New reviews</div>
                          <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>212</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
              {$v.w?.cit ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Citation consistency</div>
                  <DonutChart segs={$v.citSegs} size="120" centerLabel="directories" />
                </div>
              ) : null}
              {$v.w?.grid ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Local rank coverage · top 3</div>
                  {$arr($v.rpGrid).map((x: any, $index: number) => (
                    <Fragment key={$index}>
                      <div style={{ display: 'grid', gridTemplateColumns: '150px minmax(0,1fr) 40px', gap: '10px', alignItems: 'center', fontSize: '13px' }}>
                        <span>{$t(x?.k)}</span>
                        <span style={{ height: '8px', borderRadius: '999px', background: 'var(--card)', display: 'block' }}>
                          <span style={{ display: 'block', height: '8px', borderRadius: '999px', width: `${$s(x?.w)}%`, background: 'var(--good)' }}></span>
                        </span>
                        <span>{$t(x?.v)}</span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              ) : null}
              {$v.w?.links ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>New & lost links</div>
                  <TrendChart series={$v.linkTrend} labels={$v.months12} height="130" />
                </div>
              ) : null}
              {$v.w?.rd ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Referring domains</div>
                  <TrendChart series={$v.rpRd} labels={$v.rpLabels} height="130" />
                </div>
              ) : null}
              {$v.w?.content ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Content published</div>
                  {$arr($v.rpContent).map((x: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '10px',
                          fontSize: '13px',
                          padding: '6px 0',
                          borderTop: '1px solid var(--line)',
                        }}
                      >
                        <span>
                          <span style={{ display: 'block', color: 'var(--ink)' }}>{$t(x?.t)}</span>
                          <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t(x?.s)}</span>
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: $s(x?.c) }}></span>
                          {$t(x?.sc)}
                        </span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              ) : null}
              {$v.w?.health ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Site health & fixes</div>
                  <TrendChart series={$v.rpHealth} labels={$v.rpLabels} height="130" />
                  <div style={{ fontSize: '13px', color: 'var(--ink)' }}>37 issues fixed this period · 3 urgent issues open</div>
                </div>
              ) : null}
              {$v.w?.ads ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Ad spend vs organic</div>
                  <DonutChart segs={$v.paidSegs} size="120" total="450K" centerLabel="clicks" unit="K" />
                </div>
              ) : null}
              {$v.w?.tasks ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Work completed</div>
                  {$arr($v.rpTasks).map((x: any, $index: number) => (
                    <Fragment key={$index}>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', fontSize: '14px', color: 'var(--ink)', padding: '4px 0' }}>
                        <span
                          style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '50%',
                            background: 'var(--good)',
                            color: '#fff',
                            fontSize: '10px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flex: 'none',
                          }}
                        >
                          ✓
                        </span>
                        {$t(x?.t)}
                      </div>
                    </Fragment>
                  ))}
                </div>
              ) : null}
              {$v.w?.next ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Plan for next period</div>
                  {$arr($v.rpNext).map((x: any, $index: number) => (
                    <Fragment key={$index}>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', padding: '4px 0', fontSize: '14px', color: 'var(--ink)' }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--ink)' }}></span>
                        {$t(x?.t)}
                      </div>
                    </Fragment>
                  ))}
                </div>
              ) : null}
              <div
                style={{
                  borderTop: '1px solid var(--line2)',
                  paddingTop: '10px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '11px',
                  color: 'var(--muted)',
                }}
              >
                <span>{$t($v.rp?.brand)}</span>
                <span>Page 1 of 6</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
