// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { DonutChart, TrendChart } from '@/components/charts';

export default function LinksScreen({ $v }: { $v: Vals }) {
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
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '24px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: '0', flex: '1 1 min(100%,480px)' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Links</span>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Other sites that point to {$t($v.client)}</span>
            </div>
            <div style={{ font: '300 48px/1.04 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
              <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>38 new</em> sites linked to you this month.
            </div>
            <div style={{ fontSize: '15px', color: 'var(--muted)', maxWidth: '620px' }}>
              Four big publishers link to your competitors but not to you. Those are the links worth chasing.
            </div>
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
          {$arr($v.lnTabs).map((t: any, $index: number) => (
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
        {$v.lnIsOv ? (
          <Fragment>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '16px' }}>
              {$arr($v.linkKpis).map((k: any, $index: number) => (
                <Fragment key={$index}>
                  <div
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
                    <div style={{ font: '300 40px/1 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>{$t(k?.value)}</div>
                    <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(k?.note)}</div>
                  </div>
                </Fragment>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
              <div
                style={{
                  flex: '1.6 1 min(100%,520px)',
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>New vs. lost · 12 months</span>
                <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                  Gaining links <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>3× faster</em> than you lose them.
                </div>
                <TrendChart series={$v.linkTrend} labels={$v.months12} height="200" />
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>How sites link to you</span>
                <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                  Mostly your <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>brand name.</em>
                </div>
                <DonutChart segs={$v.anchorSegs} total="4,812" centerLabel="linking sites" hideValues={true} size="160" />
              </div>
            </div>
            <div style={{ padding: '8px 8px 0', font: '300 26px var(--sans)', letterSpacing: '-0.02em', color: 'var(--ink)' }}>
              Worth <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>getting</em>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '16px' }}>
              {$arr($v.linkGap).map((g: any, $index: number) => (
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '17px', color: 'var(--ink)' }}>{$t(g?.d)}</span>
                      <span style={{ borderRadius: '999px', padding: '2px 10px', fontSize: '12px', background: 'var(--tint)', color: 'var(--ink)' }}>
                        Strength {$t(g?.a)}
                      </span>
                    </div>
                    <div style={{ fontSize: '14px', color: 'var(--muted)', flex: '1' }}>{$t(g?.why)}</div>
                    <div
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: '12px' }}
                    >
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Links to {$t(g?.n)}</span>
                      <button
                        onClick={g?.on}
                        style={{
                          height: '34px',
                          padding: '0 14px',
                          background: 'var(--ink)',
                          border: '0',
                          borderRadius: '999px',
                          color: 'var(--onink)',
                          font: '13px var(--sans)',
                          cursor: 'pointer',
                        }}
                      >
                        {$t(g?.label)}
                      </button>
                    </div>
                  </div>
                </Fragment>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
              <div
                style={{
                  flex: '2 1 min(100%,520px)',
                  minWidth: '0',
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: '8px 12px',
                }}
              >
                <div style={{ display: 'flex', gap: '6px', padding: '14px 16px' }}>
                  {$arr($v.lnTabs).map((t: any, $index: number) => (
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
                {$arr($v.lnRows).map((r: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0,1.3fr) 80px minmax(0,1fr) 70px',
                        gap: '14px',
                        alignItems: 'center',
                        padding: '12px 16px',
                        borderTop: '1px solid var(--line)',
                      }}
                    >
                      <span>
                        <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink)' }}>{$t(r?.d)}</span>
                        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(r?.note)}</span>
                      </span>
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
                        {$t(r?.a)}
                      </span>
                      <span style={{ fontSize: '13px', color: 'var(--ink2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {$t(r?.to)}
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(r?.date)}</span>
                    </div>
                  </Fragment>
                ))}
              </div>
              <div
                style={{
                  flex: '1 1 min(100%,300px)',
                  minWidth: '0',
                  background: 'var(--warnbg)',
                  borderRadius: '24px',
                  padding: '24px 26px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <span
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}
                >
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--warn)', flex: 'none' }}></span>Spammy links
                </span>
                <div style={{ font: '300 24px/1.2 var(--sans)', color: 'var(--ink)' }}>7 low-quality sites link to you with casino anchors.</div>
                <div style={{ fontSize: '14px', color: 'var(--muted)' }}>
                  Probably a spam attack in July. No measurable harm yet — but you can tell Google to ignore them.
                </div>
                <button
                  onClick={$v.disavow}
                  style={{
                    alignSelf: 'flex-start',
                    height: '38px',
                    padding: '0 16px',
                    background: 'var(--card)',
                    border: '0',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Download disavow file
                </button>
              </div>
            </div>
          </Fragment>
        ) : null}
        {$v.lnIsBl ? (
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
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.blFilters).map((t: any, $index: number) => (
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
              <input
                value={$val($v.blQ)}
                onChange={$v.onBlQ}
                placeholder="Search domain, anchor or page"
                style={{
                  flex: '0 1 280px',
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
            {$v.blHasSel ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  flexWrap: 'wrap',
                  background: 'var(--ink)',
                  color: 'var(--onink)',
                  borderRadius: '999px',
                  padding: '6px 6px 6px 18px',
                }}
              >
                <span style={{ flex: '1', fontSize: '13px' }}>{$t($v.blSelTxt)}</span>
                <button
                  onClick={$v.blExport}
                  style={{
                    height: '32px',
                    padding: '0 14px',
                    background: 'transparent',
                    border: '1px solid currentColor',
                    borderRadius: '999px',
                    color: 'var(--onink)',
                    font: '12px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Export
                </button>
                <button
                  onClick={$v.blDisavow}
                  style={{
                    height: '32px',
                    padding: '0 14px',
                    background: 'var(--onink)',
                    border: '0',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    font: '12px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Add to disavow
                </button>
              </div>
            ) : null}
            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: '940px' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '24px minmax(220px,1.6fr) minmax(140px,1fr) 130px 70px 90px 80px 80px',
                    gap: '12px',
                    padding: '4px 0 8px',
                    fontSize: '12px',
                    color: 'var(--muted)',
                  }}
                >
                  <span></span>
                  <span>Linking page</span>
                  <span>Anchor text</span>
                  <span>Points to</span>
                  <span>Authority</span>
                  <span>Type</span>
                  <span>First seen</span>
                  <span>Status</span>
                </div>
                {$arr($v.blRows).map((r: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '24px minmax(220px,1.6fr) minmax(140px,1fr) 130px 70px 90px 80px 80px',
                        gap: '12px',
                        alignItems: 'center',
                        padding: '11px 0',
                        borderTop: '1px solid var(--line)',
                        fontSize: '13px',
                        color: 'var(--text)',
                      }}
                    >
                      <button
                        onClick={r?.onSel}
                        aria-label="Select"
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '6px',
                          border: `1.5px solid ${$s(r?.bb)}`,
                          background: $s(r?.box),
                          color: 'var(--onink)',
                          fontSize: '11px',
                          lineHeight: '1',
                          cursor: 'pointer',
                          padding: '0',
                        }}
                      >
                        {$t(r?.mark)}
                      </button>
                      <span style={{ minWidth: '0' }}>
                        <span style={{ display: 'block', color: 'var(--ink)' }}>{$t(r?.d)}</span>
                        <span
                          style={{
                            fontSize: '11px',
                            color: 'var(--muted)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            display: 'block',
                          }}
                        >
                          {$t(r?.p)}
                        </span>
                      </span>
                      <span>“{$t(r?.anchor)}”</span>
                      <span style={{ color: 'var(--ink2)' }}>{$t(r?.to)}</span>
                      <span style={{ color: $s(r?.ac) }}>{$t(r?.a)}</span>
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
                          background: $s(r?.f?.sbg),
                          color: 'var(--ink)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(r?.f?.sc) }}></span>
                        {$t(r?.f?.s)}
                      </span>
                      <span style={{ color: 'var(--muted)' }}>{$t(r?.seen)}</span>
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
                          background: $s(r?.s2?.sbg),
                          color: 'var(--ink)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(r?.s2?.sc) }}></span>
                        {$t(r?.s2?.s)}
                      </span>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
          </div>
        ) : null}
        {$v.lnIsRd ? (
          <Fragment>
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Referring domains · 12 months</span>
                <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                  <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>+602</em> sites this year.
                </div>
                <TrendChart series={$v.rdTrend} labels={$v.months12} height="180" legend={false} />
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>By authority</span>
                <DonutChart segs={$v.authSegs} total="4,812" centerLabel="linking sites" hideValues={true} size="150" />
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Top referring domains</span>
              <div style={{ overflowX: 'auto' }}>
                <div style={{ minWidth: '680px' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(160px,1.3fr) 140px 60px 70px 90px 90px',
                      gap: '12px',
                      padding: '4px 0 8px',
                      fontSize: '12px',
                      color: 'var(--muted)',
                    }}
                  >
                    <span>Domain</span>
                    <span>Authority</span>
                    <span>Links</span>
                    <span>Follow</span>
                    <span>Type</span>
                    <span>First seen</span>
                  </div>
                  {$arr($v.rdRows).map((r: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(160px,1.3fr) 140px 60px 70px 90px 90px',
                          gap: '12px',
                          alignItems: 'center',
                          padding: '11px 0',
                          borderTop: '1px solid var(--line)',
                          fontSize: '13px',
                          color: 'var(--text)',
                        }}
                      >
                        <span style={{ color: 'var(--ink)' }}>{$t(r?.d)}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: '24px' }}>{$t(r?.a)}</span>
                          <span style={{ flex: '1' }}>
                            <span style={{ display: 'block', height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                              <span style={{ display: 'block', height: '6px', borderRadius: '999px', width: `${$s(r?.w)}%`, background: 'var(--c1)' }}></span>
                            </span>
                          </span>
                        </span>
                        {$t(r?.links)}
                        {$t(r?.fol)}
                        <span style={{ color: 'var(--muted)' }}>{$t(r?.type)}</span>
                        <span style={{ color: 'var(--muted)' }}>{$t(r?.seen)}</span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
            </div>
          </Fragment>
        ) : null}
        {$v.lnIsOut ? (
          <Fragment>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.outCamps).map((t: any, $index: number) => (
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
                onClick={$v.findPros}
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
                ✦ Find prospects
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: '12px' }}>
              {$arr($v.outStats).map((k: any, $index: number) => (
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
              style={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: 'minmax(200px,1fr)', gap: '12px', overflowX: 'auto', paddingBottom: '4px' }}
            >
              {$arr($v.outCols).map((col: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      background: $s(col?.tint),
                      borderRadius: '22px',
                      padding: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      minHeight: '200px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '4px 6px',
                        fontSize: '13px',
                        color: 'var(--ink)',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: $s(col?.c) }}></span>
                        {$t(col?.nm)}
                      </span>
                      <span
                        style={{
                          minWidth: '22px',
                          height: '22px',
                          borderRadius: '999px',
                          background: 'var(--card)',
                          fontSize: '11px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '0 6px',
                        }}
                      >
                        {$t(col?.n)}
                      </span>
                    </div>
                    {$arr(col?.items).map((it: any, $index: number) => (
                      <Fragment key={$index}>
                        <button
                          onClick={it?.onClick}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                            textAlign: 'left',
                            background: 'var(--card)',
                            border: '0',
                            borderRadius: '16px',
                            boxShadow: 'var(--shadow)',
                            outline: `2px solid ${$s(it?.ring)}`,
                            outlineOffset: '-2px',
                            padding: '12px 14px',
                            cursor: 'pointer',
                            fontFamily: 'var(--sans)',
                          }}
                        >
                          <span style={{ display: 'flex', justifyContent: 'space-between', gap: '6px' }}>
                            <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t(it?.d)}</span>
                            <span style={{ fontSize: '11px', borderRadius: '999px', padding: '1px 7px', background: 'var(--tint)', color: 'var(--ink)' }}>
                              {$t(it?.a)}
                            </span>
                          </span>
                          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(it?.c)}</span>
                          <span style={{ fontSize: '11px', color: 'var(--ink2)' }}>{$t(it?.last)}</span>
                        </button>
                      </Fragment>
                    ))}
                    {col?.empty ? (
                      <div
                        style={{
                          border: '1.5px dashed var(--line2)',
                          borderRadius: '16px',
                          padding: '16px',
                          textAlign: 'center',
                          fontSize: '12px',
                          color: 'var(--muted)',
                        }}
                      >
                        Empty
                      </div>
                    ) : null}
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
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>{$t($v.pr?.d)}</span>
                  <span style={{ borderRadius: '999px', padding: '3px 10px', fontSize: '12px', background: $s($v.pr?.sbg), color: 'var(--ink)' }}>
                    {$t($v.pr?.stage)}
                  </span>
                </span>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                  {$t($v.pr?.c)} · authority {$t($v.pr?.a)}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div
                  style={{
                    alignSelf: 'flex-end',
                    maxWidth: '80%',
                    background: 'var(--ink)',
                    color: 'var(--onink)',
                    borderRadius: '18px 18px 4px 18px',
                    padding: '10px 14px',
                    fontSize: '13px',
                  }}
                >
                  Hi — we just published a guide covering coverage details for 40+ insurers. Thought it could help your telehealth cost readers. — Maya
                </div>
                <div
                  style={{
                    alignSelf: 'flex-start',
                    maxWidth: '80%',
                    background: 'var(--card2)',
                    color: 'var(--text)',
                    borderRadius: '18px 18px 18px 4px',
                    padding: '10px 14px',
                    fontSize: '13px',
                  }}
                >
                  Thanks Maya — interesting. Do you have data on average copays by plan? · {$t($v.pr?.last)}
                </div>
              </div>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>✦ Suggested follow-up</span>
              <textarea
                value={$val($v.prDraft)}
                onChange={$v.onPrDraft}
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
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  className="ph-17lefk7"
                  onClick={$v.prSend}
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
                  Send follow-up
                </button>
                <button
                  className="ph-17t2asy"
                  onClick={$v.prBack}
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
                  ← Back a stage
                </button>
                <button
                  className="ph-17t2asy"
                  onClick={$v.prAdv}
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
                  Advance stage →
                </button>
              </div>
            </div>
          </Fragment>
        ) : null}
        {$v.lnIsMon ? (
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Links you’ve earned · checked daily</span>
              <button
                onClick={$v.toggleMon}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'transparent',
                  border: '0',
                  color: 'var(--ink)',
                  font: '13px var(--sans)',
                  cursor: 'pointer',
                }}
              >
                <span style={{ width: '36px', height: '22px', borderRadius: '999px', background: $s($v.monTr), position: 'relative' }}>
                  <span
                    style={{
                      position: 'absolute',
                      top: '3px',
                      left: `${$s($v.monKn)}px`,
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      background: 'var(--card)',
                    }}
                  ></span>
                </span>
                Email me when a link is lost or changed
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: '760px' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(200px,1.5fr) 110px minmax(120px,1fr) 90px minmax(120px,1fr) 80px',
                    gap: '12px',
                    padding: '4px 0 8px',
                    fontSize: '12px',
                    color: 'var(--muted)',
                  }}
                >
                  <span>Linking page</span>
                  <span>Points to</span>
                  <span>Anchor</span>
                  <span>Status</span>
                  <span>What changed</span>
                  <span>Checked</span>
                </div>
                {$arr($v.monRows).map((r: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(200px,1.5fr) 110px minmax(120px,1fr) 90px minmax(120px,1fr) 80px',
                        gap: '12px',
                        alignItems: 'center',
                        padding: '11px 0',
                        borderTop: '1px solid var(--line)',
                        fontSize: '13px',
                        color: 'var(--text)',
                      }}
                    >
                      <span style={{ color: 'var(--ink)' }}>{$t(r?.u)}</span>
                      <span style={{ color: 'var(--ink2)' }}>{$t(r?.to)}</span>“{$t(r?.anchor)}”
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
                      <span style={{ color: 'var(--muted)' }}>{$t(r?.note)}</span>
                      <span style={{ color: 'var(--muted)' }}>{$t(r?.chk)}</span>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
          </div>
        ) : null}
        {$v.lnIsDv ? (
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Toxic domains</span>
              <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                7 domains look like <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>spam.</em>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <div style={{ minWidth: '560px' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '24px minmax(160px,1fr) 120px minmax(140px,1fr) 50px',
                      gap: '12px',
                      padding: '4px 0 8px',
                      fontSize: '12px',
                      color: 'var(--muted)',
                    }}
                  >
                    <span></span>
                    <span>Domain</span>
                    <span>Toxicity</span>
                    <span>Why</span>
                    <span>Links</span>
                  </div>
                  {$arr($v.toxRows).map((r: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '24px minmax(160px,1fr) 120px minmax(140px,1fr) 50px',
                          gap: '12px',
                          alignItems: 'center',
                          padding: '11px 0',
                          borderTop: '1px solid var(--line)',
                          fontSize: '13px',
                          color: 'var(--text)',
                        }}
                      >
                        <button
                          onClick={r?.onSel}
                          aria-label="Select"
                          style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '6px',
                            border: `1.5px solid ${$s(r?.bb)}`,
                            background: $s(r?.box),
                            color: 'var(--onink)',
                            fontSize: '11px',
                            lineHeight: '1',
                            cursor: 'pointer',
                            padding: '0',
                          }}
                        >
                          {$t(r?.mark)}
                        </button>
                        <span style={{ color: 'var(--ink)' }}>{$t(r?.d)}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: '24px', color: 'var(--warn)' }}>{$t(r?.sc)}</span>
                          <span style={{ flex: '1' }}>
                            <span style={{ display: 'block', height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                              <span
                                style={{ display: 'block', height: '6px', borderRadius: '999px', width: `${$s(r?.sc)}%`, background: 'var(--warn)' }}
                              ></span>
                            </span>
                          </span>
                        </span>
                        <span style={{ color: 'var(--muted)' }}>{$t(r?.why)}</span>
                        {$t(r?.links)}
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
                  borderTop: '1px solid var(--line)',
                  paddingTop: '12px',
                }}
              >
                <span style={{ fontSize: '13px', color: 'var(--ink)' }}>{$t($v.dvTxt)}</span>
                <button
                  className="ph-17lefk7"
                  onClick={$v.genDv}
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
                  Generate disavow file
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>History</span>
              {$arr($v.dvHist).map((h: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '8px',
                      padding: '10px 0',
                      borderTop: '1px solid var(--line)',
                      fontSize: '13px',
                    }}
                  >
                    <span style={{ color: 'var(--ink)' }}>{$t(h?.d)}</span>
                    <span style={{ color: 'var(--muted)' }}>
                      {$t(h?.n)} · {$t(h?.who)}
                    </span>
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
                <span>
                  Only disavow links you’re confident are harmful. Google ignores most spam on its own — this is for clear link-farm or paid-link patterns.
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
