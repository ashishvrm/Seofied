// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { DonutChart } from '@/components/charts';

export default function KeywordsScreen({ $v }: { $v: Vals }) {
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
            <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Opportunities</span>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Only {$t($v.client)}’s market · US · English · 4 competitors</span>
          </div>
          <div style={{ font: '300 48px/1.04 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
            Where you can <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>grow</em> next.
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 6px 6px 20px',
              border: '1px solid var(--line2)',
              borderRadius: '999px',
              background: 'var(--card)',
              marginTop: '4px',
            }}
          >
            <input
              value={$val($v.aiQ)}
              onChange={$v.onAiQ}
              onKeyDown={$v.onAiQKey}
              placeholder="Describe what you’re looking for, in your own words"
              style={{
                flex: '1',
                minWidth: '0',
                height: '44px',
                border: '0',
                background: 'transparent',
                color: 'var(--text)',
                font: '16px var(--sans)',
                outline: 'none',
              }}
            />
            <button
              className="ph-17lefk7"
              onClick={$v.runAiQ}
              style={{
                height: '44px',
                padding: '0 22px',
                background: 'var(--ink)',
                border: '0',
                borderRadius: '999px',
                color: 'var(--onink)',
                font: '500 14px var(--sans)',
                cursor: 'pointer',
              }}
            >
              Find
            </button>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Try</span>
            {$arr($v.examples).map((x: any, $index: number) => (
              <Fragment key={$index}>
                <button
                  className="ph-17t2asy"
                  onClick={x?.onClick}
                  style={{
                    border: '1px solid var(--line2)',
                    background: 'var(--card)',
                    borderRadius: '999px',
                    padding: '5px 12px',
                    font: '13px var(--sans)',
                    color: 'var(--ink)',
                    cursor: 'pointer',
                  }}
                >
                  {$t(x?.t)}
                </button>
              </Fragment>
            ))}
          </div>
          {$v.aiOn ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
                background: 'var(--tint)',
                borderRadius: '18px',
                padding: '10px 14px',
                fontSize: '13px',
                color: 'var(--ink)',
              }}
            >
              <span>Understood as</span>
              <span style={{ background: 'var(--card)', borderRadius: '999px', padding: '3px 10px' }}>ready to book or compare</span>
              <span style={{ background: 'var(--card)', borderRadius: '999px', padding: '3px 10px' }}>a competitor is top 5</span>
              <span style={{ background: 'var(--card)', borderRadius: '999px', padding: '3px 10px' }}>you’re not on page one</span>
              <span style={{ flex: '1' }}></span>
              <button onClick={$v.clearAi} style={{ background: 'transparent', border: '0', color: 'var(--ink)', font: '13px var(--sans)', cursor: 'pointer' }}>
                Clear ×
              </button>
            </div>
          ) : null}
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Effort vs. reward</span>
              <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--muted)', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--c3)' }}></span>Ready to book
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--c2)' }}></span>Ready to compare
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--c4)' }}></span>Researching
                </span>
              </div>
            </div>
            <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
              Top-left is where the <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>quick wins</em> are.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '18px minmax(0,1fr)', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ transform: 'rotate(-90deg)', whiteSpace: 'nowrap', fontSize: '11px', color: 'var(--muted)' }}>More searches →</span>
              </div>
              <div style={{ position: 'relative', height: '320px', borderRadius: '18px', overflow: 'hidden', background: 'var(--card2)' }}>
                <div
                  style={{
                    position: 'absolute',
                    left: '0',
                    top: '0',
                    width: '50%',
                    height: '50%',
                    background: 'var(--goodbg)',
                    padding: '10px 12px',
                    fontSize: '12px',
                    color: 'var(--good)',
                  }}
                >
                  Quick wins
                </div>
                <div
                  style={{
                    position: 'absolute',
                    right: '0',
                    top: '0',
                    width: '50%',
                    height: '50%',
                    background: 'var(--tint)',
                    padding: '10px 12px',
                    fontSize: '12px',
                    color: 'var(--ink2)',
                    textAlign: 'right',
                  }}
                >
                  Big bets
                </div>
                <div
                  style={{
                    position: 'absolute',
                    left: '0',
                    bottom: '0',
                    width: '50%',
                    height: '50%',
                    padding: '10px 12px',
                    fontSize: '12px',
                    color: 'var(--muted)',
                    display: 'flex',
                    alignItems: 'flex-end',
                  }}
                >
                  Fill-ins
                </div>
                <div
                  style={{
                    position: 'absolute',
                    right: '0',
                    bottom: '0',
                    width: '50%',
                    height: '50%',
                    padding: '10px 12px',
                    fontSize: '12px',
                    color: 'var(--muted)',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'flex-end',
                  }}
                >
                  Skip for now
                </div>
                {$arr($v.bubbles).map((b: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      onMouseEnter={b?.on}
                      onMouseLeave={b?.out}
                      onClick={b?.click}
                      style={{
                        position: 'absolute',
                        left: `${$s(b?.l)}%`,
                        bottom: `${$s(b?.b)}%`,
                        width: `${$s(b?.sz)}px`,
                        height: `${$s(b?.sz)}px`,
                        transform: 'translate(-50%,50%)',
                        borderRadius: '50%',
                        background: $s(b?.color),
                        opacity: $s(b?.op),
                        border: '2px solid var(--card)',
                        boxShadow: '0 2px 6px rgba(20,28,52,.18)',
                        cursor: 'pointer',
                        transition: 'opacity .15s',
                      }}
                    ></div>
                  </Fragment>
                ))}
                {$v.hasBTip ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: `${$s($v.bTip?.l)}%`,
                      bottom: `${$s($v.bTip?.b)}%`,
                      transform: `translate(${$s($v.bTip?.tx)},50%)`,
                      background: 'var(--ink)',
                      color: 'var(--onink)',
                      borderRadius: '14px',
                      padding: '10px 12px',
                      maxWidth: '240px',
                      pointerEvents: 'none',
                      zIndex: '3',
                      boxShadow: '0 12px 28px rgba(20,28,52,.25)',
                    }}
                  >
                    <div style={{ fontSize: '13px' }}>{$t($v.bTip?.kw)}</div>
                    <div style={{ fontSize: '11px', opacity: '.75', marginTop: '2px' }}>{$t($v.bTip?.m)}</div>
                    <div style={{ fontSize: '11px', opacity: '.75' }}>Click to open</div>
                  </div>
                ) : null}
              </div>
              <div></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--muted)' }}>
                <span>Easier</span>
                <span>Difficulty →</span>
                <span>Harder</span>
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
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>What people want</span>
            <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
              Most searches are from people <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>ready to act.</em>
            </div>
            <DonutChart
              segs={$v.intentSegs}
              centerLabel="searches / month"
              size="160"
              note="“Ready to book” terms convert about 3× better. 4 of your best bets are in this group."
            />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', padding: '0 4px' }}>
          <div style={{ display: 'flex', background: 'var(--card)', borderRadius: '999px', padding: '4px', boxShadow: 'var(--shadow)' }}>
            {$arr($v.opTabs).map((t: any, $index: number) => (
              <Fragment key={$index}>
                <button
                  onClick={t?.onClick}
                  style={{
                    display: 'flex',
                    gap: '6px',
                    alignItems: 'center',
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
                  <span style={{ fontSize: '11px', opacity: '.7' }}>{$t(t?.n)}</span>
                </button>
              </Fragment>
            ))}
          </div>
          {$v.showIntent ? (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {$arr($v.intents).map((t: any, $index: number) => (
                <Fragment key={$index}>
                  <button
                    onClick={t?.onClick}
                    style={{
                      border: `1px solid ${$s(t?.border)}`,
                      background: $s(t?.bg),
                      color: $s(t?.color),
                      borderRadius: '999px',
                      padding: '6px 12px',
                      font: '13px var(--sans)',
                      cursor: 'pointer',
                    }}
                  >
                    {$t(t?.t)}
                  </button>
                </Fragment>
              ))}
            </div>
          ) : null}
        </div>
        {$v.isMap ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
            <div
              style={{
                flex: '1.8 1 min(100%,600px)',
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                  <button
                    onClick={$v.cmHome}
                    style={{ background: 'transparent', border: '0', padding: '0', color: 'var(--ink2)', font: '13px var(--sans)', cursor: 'pointer' }}
                  >
                    All topics
                  </button>
                  {$v.cmDrilled ? (
                    <Fragment>
                      <span style={{ color: 'var(--muted)' }}>›</span>
                      <span style={{ color: 'var(--ink)' }}>{$t($v.cmCrumb)}</span>
                    </Fragment>
                  ) : null}
                </div>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '12px', color: 'var(--muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: 'var(--good)' }}></span>You own it
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: 'var(--c4)' }}></span>Weak page
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: 'var(--c5)' }}></span>Gap
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: 'var(--warn)' }}></span>Pages compete
                  </span>
                </div>
              </div>
              <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
                Which page owns which <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>search intent</em> — and where you have
                none.
              </div>
              <div style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t($v.cmHint)}</div>
              <div style={{ overflowX: 'auto' }}>
                <div style={{ minWidth: '640px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(170px,1.1fr) repeat(3,minmax(140px,1fr))',
                      gap: '8px',
                      fontSize: '12px',
                      color: 'var(--muted)',
                    }}
                  >
                    <span></span>
                    <span>
                      <span style={{ display: 'block', color: 'var(--ink)' }}>Learning</span>“what is”, “signs of”
                    </span>
                    <span>
                      <span style={{ display: 'block', color: 'var(--ink)' }}>Comparing</span>“best”, “vs”, “cost”
                    </span>
                    <span>
                      <span style={{ display: 'block', color: 'var(--ink)' }}>Ready to act</span>“online”, “near me”, “book”
                    </span>
                  </div>
                  {$arr($v.cmRows).map((r: any, $index: number) => (
                    <Fragment key={$index}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(170px,1.1fr) repeat(3,minmax(140px,1fr))', gap: '8px' }}>
                        <button
                          className="ph-17t2asy"
                          onClick={r?.onDrill}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                            justifyContent: 'center',
                            textAlign: 'left',
                            background: 'var(--card2)',
                            border: '0',
                            borderRadius: '14px',
                            padding: '10px 12px',
                            cursor: 'pointer',
                            fontFamily: 'var(--sans)',
                          }}
                        >
                          <span style={{ display: 'flex', justifyContent: 'space-between', gap: '6px', fontSize: '14px', color: 'var(--ink)' }}>
                            <span>{$t(r?.n)}</span>
                            {r?.canDrill ? <span style={{ color: 'var(--muted)' }}>›</span> : null}
                          </span>
                          <span style={{ height: '5px', borderRadius: '999px', background: 'var(--line)' }}>
                            <span style={{ display: 'block', height: '5px', borderRadius: '999px', width: `${$s(r?.tw)}%`, background: 'var(--ink2)' }}></span>
                          </span>
                          <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t(r?.tot)}</span>
                        </button>
                        {$arr(r?.cells).map((c: any, $index: number) => (
                          <Fragment key={$index}>
                            <button
                              className="ph-44gl9p"
                              onClick={c?.onClick}
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '4px',
                                textAlign: 'left',
                                background: $s(c?.bg),
                                border: '0',
                                borderRadius: '14px',
                                padding: '10px 12px',
                                cursor: 'pointer',
                                fontFamily: 'var(--sans)',
                                outline: `2px solid ${$s(c?.ring)}`,
                                outlineOffset: '-2px',
                              }}
                            >
                              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--ink)' }}>
                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: $s(c?.c) }}></span>
                                {$t(c?.lab)}
                              </span>
                              <span style={{ fontSize: '13px', color: 'var(--ink)' }}>{$t(c?.n)}</span>
                              <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t(c?.v)}</span>
                            </button>
                          </Fragment>
                        ))}
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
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
                position: 'sticky',
                top: '0',
              }}
            >
              <span
                style={{
                  alignSelf: 'flex-start',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  borderRadius: '999px',
                  padding: '4px 12px 4px 10px',
                  fontSize: '12px',
                  background: $s($v.cmD?.bg),
                  color: 'var(--ink)',
                }}
              >
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: $s($v.cmD?.c) }}></span>
                {$t($v.cmD?.lab)}
              </span>
              <div style={{ font: '300 24px/1.15 var(--sans)', color: 'var(--ink)' }}>{$t($v.cmD?.title)}</div>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t($v.cmD?.meta)}</div>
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
                <span>{$t($v.cmD?.rec)}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0,1fr) 60px 44px',
                    gap: '8px',
                    fontSize: '11px',
                    color: 'var(--muted)',
                    paddingBottom: '6px',
                  }}
                >
                  <span>Keyword · page</span>
                  <span>Searches</span>
                  <span>You</span>
                </div>
                {$arr($v.cmKws).map((k: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0,1fr) 60px 44px',
                        gap: '8px',
                        alignItems: 'center',
                        padding: '8px 0',
                        borderTop: '1px solid var(--line)',
                      }}
                    >
                      <span style={{ minWidth: '0' }}>
                        <span style={{ display: 'block', fontSize: '13px', color: 'var(--ink)' }}>{$t(k?.k)}</span>
                        <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t(k?.pg)}</span>
                      </span>
                      <span style={{ fontSize: '12px' }}>{$t(k?.v)}</span>
                      <span style={{ fontSize: '12px', color: 'var(--ink)' }}>{$t(k?.p)}</span>
                    </div>
                  </Fragment>
                ))}
              </div>
              {$v.cmD?.isCan ? (
                <div style={{ background: 'var(--warnbg)', borderRadius: '14px', padding: '10px 12px', fontSize: '13px', color: 'var(--text)' }}>
                  Google flips between two of your pages for these searches — neither ranks as well as one strong page would.
                </div>
              ) : null}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  className="ph-17lefk7"
                  onClick={$v.cmAct}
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
                  {$t($v.cmD?.act)}
                </button>
                <button
                  className="ph-17t2asy"
                  onClick={$v.cmAssign}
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
                  Assign a page
                </button>
              </div>
            </div>
          </div>
        ) : null}
        {$v.isBest ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: '16px' }}>
            {$arr($v.best).map((r: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  className="ph-16zq6ft"
                  onClick={r?.onOpen}
                  style={{
                    background: 'var(--card)',
                    borderRadius: '24px',
                    boxShadow: 'var(--shadow)',
                    padding: '22px 24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    cursor: 'pointer',
                    outline: `2px solid ${$s(r?.rowBg)}`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span style={{ border: '1px solid var(--line2)', borderRadius: '999px', padding: '3px 10px', fontSize: '12px', color: 'var(--ink)' }}>
                      {$t(r?.intent)}
                    </span>
                    <button
                      onClick={r?.onCheck}
                      aria-label="Select"
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '7px',
                        border: `1.5px solid ${$s(r?.checkBorder)}`,
                        background: $s(r?.checkBg),
                        color: $s(r?.checkColor),
                        fontSize: '12px',
                        lineHeight: '1',
                        cursor: 'pointer',
                      }}
                    >
                      {$t(r?.mark)}
                    </button>
                  </div>
                  <div style={{ font: '400 21px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>{$t(r?.kw)}</div>
                  <div style={{ fontSize: '14px', lineHeight: '1.5', color: 'var(--muted)', flex: '1' }}>{$t(r?.why)}</div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3,1fr)',
                      gap: '8px',
                      borderTop: '1px solid var(--line)',
                      paddingTop: '12px',
                      fontSize: '13px',
                    }}
                  >
                    <span>
                      <span style={{ display: 'block', fontSize: '11px', color: 'var(--muted)' }}>Searches/mo</span>
                      <span style={{ color: 'var(--ink)' }}>{$t(r?.vol)}</span>
                    </span>
                    <span>
                      <span style={{ display: 'block', fontSize: '11px', color: 'var(--muted)' }}>Difficulty</span>
                      <span style={{ borderRadius: '999px', padding: '1px 8px', background: $s(r?.diffBg), color: $s(r?.diffColor) }}>{$t(r?.diff)}</span>
                    </span>
                    <span>
                      <span style={{ display: 'block', fontSize: '11px', color: 'var(--muted)' }}>You → target</span>
                      <span style={{ color: 'var(--ink)' }}>
                        {$t(r?.usShort)} → {$t(r?.target)}
                      </span>
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t(r?.gain)}</span>
                    <span style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={r?.onTrack}
                        style={{
                          height: '34px',
                          padding: '0 12px',
                          background: 'transparent',
                          border: '1px solid var(--line2)',
                          borderRadius: '999px',
                          color: 'var(--ink)',
                          font: '13px var(--sans)',
                          cursor: 'pointer',
                        }}
                      >
                        Track
                      </button>
                      <button
                        onClick={r?.onPlan}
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
                        Plan content
                      </button>
                    </span>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        ) : null}
        {$v.isGaps ? (
          <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '8px 12px' }}>
            <div style={{ padding: '14px 16px 6px', fontSize: '13px', color: 'var(--muted)' }}>
              Keywords where a competitor ranks above you — or you don’t rank at all.
            </div>
            {$arr($v.gaps).map((r: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  className="ph-dv6g73"
                  onClick={r?.onOpen}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(200px,1.6fr) minmax(160px,1fr) 120px 150px auto',
                    gap: '16px',
                    alignItems: 'center',
                    padding: '14px 16px',
                    borderTop: '1px solid var(--line)',
                    cursor: 'pointer',
                  }}
                >
                  <span>
                    <span style={{ display: 'block', fontSize: '15px', color: 'var(--ink)' }}>{$t(r?.kw)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                      {$t(r?.intent)} · {$t(r?.vol)}/mo
                    </span>
                  </span>
                  <span style={{ fontSize: '13px' }}>
                    <span style={{ color: 'var(--muted)' }}>You</span> <span style={{ color: 'var(--ink)' }}>{$t(r?.us)}</span>{' '}
                    <span style={{ color: 'var(--muted)' }}>· them</span> <span style={{ color: 'var(--ink)' }}>{$t(r?.comp)}</span>
                  </span>
                  <span
                    style={{
                      justifySelf: 'start',
                      borderRadius: '999px',
                      padding: '2px 10px',
                      fontSize: '12px',
                      background: $s(r?.diffBg),
                      color: $s(r?.diffColor),
                    }}
                  >
                    {$t(r?.diff)}
                  </span>
                  <span style={{ fontSize: '13px', color: 'var(--ink)' }}>{$t(r?.gain)}</span>
                  <button
                    onClick={r?.onPlan}
                    style={{
                      height: '34px',
                      padding: '0 14px',
                      background: 'transparent',
                      border: '1px solid var(--line2)',
                      borderRadius: '999px',
                      color: 'var(--ink)',
                      font: '13px var(--sans)',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Plan content
                  </button>
                </div>
              </Fragment>
            ))}
          </div>
        ) : null}
        {$v.isTopics ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: '16px' }}>
            {$arr($v.topicCards).map((c: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{
                    background: 'var(--card)',
                    borderRadius: '24px',
                    boxShadow: 'var(--shadow)',
                    padding: '22px 24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <div style={{ font: '300 26px/1.1 var(--sans)', letterSpacing: '-0.02em', color: 'var(--ink)' }}>{$t(c?.name)}</div>
                  <div style={{ fontSize: '13px', color: 'var(--muted)' }}>
                    {$t(c?.n)} · {$t(c?.vol)}
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--muted)', marginBottom: '6px' }}>
                      <span>How much of this topic you cover</span>
                      <span style={{ color: 'var(--ink)' }}>{$t(c?.cov)}</span>
                    </div>
                    <div style={{ height: '8px', borderRadius: '999px', background: 'var(--card2)' }}>
                      <div style={{ height: '8px', borderRadius: '999px', width: `${$s(c?.covw)}%`, background: 'var(--ink)' }}></div>
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--muted)', flex: '1' }}>{$t(c?.top)}</div>
                  <button
                    className="ph-17t2asy"
                    onClick={c?.onClick}
                    style={{
                      alignSelf: 'flex-start',
                      height: '36px',
                      padding: '0 14px',
                      background: 'transparent',
                      border: '1px solid var(--line2)',
                      borderRadius: '999px',
                      color: 'var(--ink)',
                      font: '13px var(--sans)',
                      cursor: 'pointer',
                    }}
                  >
                    Plan this topic
                  </button>
                </div>
              </Fragment>
            ))}
          </div>
        ) : null}
        {$v.isAll ? (
          <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '8px 12px', overflowX: 'auto' }}>
            <div style={{ minWidth: '860px' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '24px minmax(220px,2fr) 130px 100px 90px 80px 140px 90px',
                  gap: '14px',
                  padding: '14px 16px 8px',
                  fontSize: '12px',
                  color: 'var(--muted)',
                }}
              >
                <div></div>
                <div>Keyword</div>
                <div>Intent</div>
                <div>Searches/mo</div>
                <div>Difficulty</div>
                <div>You</div>
                <div>Opportunity</div>
                <div>Trend</div>
              </div>
              {$arr($v.allKw).map((r: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    className="ph-dv6g73"
                    onClick={r?.onOpen}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '24px minmax(220px,2fr) 130px 100px 90px 80px 140px 90px',
                      gap: '14px',
                      alignItems: 'center',
                      padding: '12px 16px',
                      borderTop: '1px solid var(--line)',
                      background: $s(r?.rowBg),
                      cursor: 'pointer',
                    }}
                  >
                    <button
                      onClick={r?.onCheck}
                      aria-label="Select"
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '6px',
                        border: `1.5px solid ${$s(r?.checkBorder)}`,
                        background: $s(r?.checkBg),
                        color: $s(r?.checkColor),
                        fontSize: '11px',
                        lineHeight: '1',
                        cursor: 'pointer',
                        padding: '0',
                      }}
                    >
                      {$t(r?.mark)}
                    </button>
                    <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t(r?.kw)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(r?.intent)}</span>
                    <span>{$t(r?.vol)}</span>
                    <span
                      style={{
                        justifySelf: 'start',
                        borderRadius: '999px',
                        padding: '1px 8px',
                        fontSize: '12px',
                        background: $s(r?.diffBg),
                        color: $s(r?.diffColor),
                      }}
                    >
                      {$t(r?.diff)}
                    </span>
                    <span style={{ color: 'var(--ink)' }}>{$t(r?.usShort)}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ flex: '1', height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                        <span style={{ display: 'block', height: '6px', borderRadius: '999px', width: `${$s(r?.opp)}%`, background: 'var(--ink)' }}></span>
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--ink)' }}>{$t(r?.opp)}</span>
                    </span>
                    <svg viewBox="0 0 100 28" preserveAspectRatio="none" style={{ width: '80px', height: '24px' }}>
                      <polyline
                        points={r?.spark}
                        fill="none"
                        stroke="var(--ink2)"
                        strokeWidth="1.5"
                        strokeDasharray="2 3"
                        vectorEffect="non-scaling-stroke"
                      ></polyline>
                    </svg>
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        ) : null}
        {$v.hasSel ? (
          <div
            style={{
              position: 'sticky',
              bottom: '16px',
              alignSelf: 'center',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: 'var(--ink)',
              color: 'var(--onink)',
              borderRadius: '999px',
              padding: '8px 8px 8px 20px',
              boxShadow: '0 16px 40px rgba(20,28,52,.3)',
            }}
          >
            <span style={{ fontSize: '14px' }}>{$t($v.selCount)} selected</span>
            <button
              onClick={$v.trackSel}
              style={{
                height: '36px',
                padding: '0 14px',
                background: 'var(--onink)',
                color: 'var(--ink)',
                border: '0',
                borderRadius: '999px',
                font: '13px var(--sans)',
                cursor: 'pointer',
              }}
            >
              Track all
            </button>
            <button
              onClick={$v.briefSel}
              style={{
                height: '36px',
                padding: '0 14px',
                background: 'transparent',
                color: 'var(--onink)',
                border: '1px solid currentColor',
                borderRadius: '999px',
                font: '13px var(--sans)',
                cursor: 'pointer',
              }}
            >
              One brief for all
            </button>
            <button
              onClick={$v.clearSel}
              aria-label="Clear"
              style={{
                width: '36px',
                height: '36px',
                background: 'transparent',
                color: 'var(--onink)',
                border: '0',
                borderRadius: '50%',
                fontSize: '16px',
                cursor: 'pointer',
              }}
            >
              ×
            </button>
          </div>
        ) : null}
      </div>
      {$v.kwOpen ? (
        <Fragment>
          <div onClick={$v.closeKw} style={{ position: 'fixed', inset: '0', background: 'rgba(20,28,52,.25)', zIndex: '40' }}></div>
          <div
            style={{
              position: 'fixed',
              top: '12px',
              right: '12px',
              bottom: '12px',
              width: 'min(500px,calc(100% - 24px))',
              background: 'var(--card)',
              borderRadius: '28px',
              boxShadow: '0 30px 80px rgba(20,28,52,.25)',
              zIndex: '41',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', padding: '24px 28px 16px' }}>
              <div>
                <span style={{ border: '1px solid var(--line2)', borderRadius: '999px', padding: '3px 10px', fontSize: '12px', color: 'var(--ink)' }}>
                  {$t($v.kwD?.intent)}
                </span>
                <div style={{ font: '300 30px/1.1 var(--sans)', letterSpacing: '-0.02em', color: 'var(--ink)', marginTop: '12px' }}>{$t($v.kwD?.kw)}</div>
              </div>
              <button
                onClick={$v.closeKw}
                aria-label="Close"
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: 'var(--tint)',
                  border: '0',
                  color: 'var(--ink)',
                  fontSize: '18px',
                  cursor: 'pointer',
                  flex: 'none',
                }}
              >
                ×
              </button>
            </div>
            <div style={{ flex: '1', overflow: 'auto', padding: '0 28px 24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ background: 'var(--tint)', borderRadius: '18px', padding: '16px 18px' }}>
                <div style={{ fontSize: '12px', color: 'var(--ink2)', marginBottom: '4px' }}>Why this matters</div>
                <div style={{ fontSize: '15px', lineHeight: '1.55', color: 'var(--ink)' }}>{$t($v.kwD?.why)}</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '10px' }}>
                <div style={{ background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Searches/mo</div>
                  <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>{$t($v.kwD?.vol)}</div>
                </div>
                <div style={{ background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Difficulty</div>
                  <div style={{ font: '300 20px var(--sans)', color: 'var(--ink)' }}>{$t($v.kwD?.diff)}</div>
                </div>
                <div style={{ background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Cost per click</div>
                  <div style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>{$t($v.kwD?.cpc)}</div>
                </div>
                <div style={{ background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>You</div>
                  <div style={{ fontSize: '15px', color: 'var(--ink)' }}>{$t($v.kwD?.us)}</div>
                </div>
                <div style={{ background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Leader</div>
                  <div style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t($v.kwD?.comp)}</div>
                </div>
                <div style={{ background: 'var(--card2)', borderRadius: '16px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Realistic target</div>
                  <div style={{ fontSize: '15px', color: 'var(--ink)' }}>{$t($v.kwD?.target)}</div>
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '8px' }}>Searches over 12 months</div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '5px', height: '80px' }}>
                  {$arr($v.kwD?.trend).map((b: any, $index: number) => (
                    <Fragment key={$index}>
                      <div style={{ flex: '1', height: `${$s(b?.h)}%`, background: 'var(--tint2)', borderRadius: '6px 6px 2px 2px' }}></div>
                    </Fragment>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '5px', fontSize: '10px', color: 'var(--muted)', marginTop: '4px' }}>
                  {$arr($v.kwD?.trend).map((b: any, $index: number) => (
                    <Fragment key={$index}>
                      <span style={{ flex: '1', textAlign: 'center' }}>{$t(b?.m)}</span>
                    </Fragment>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '6px' }}>Who ranks today</div>
                {$arr($v.kwD?.serp).map((p: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '28px 1fr',
                        gap: '8px',
                        padding: '8px 10px',
                        borderRadius: '10px',
                        background: $s(p?.bg),
                        fontWeight: $s(p?.w),
                        fontSize: '13px',
                        color: 'var(--ink)',
                      }}
                    >
                      <span style={{ color: 'var(--muted)' }}>{$t(p?.p)}</span>
                      <span>{$t(p?.d)}</span>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', padding: '16px 28px 24px', borderTop: '1px solid var(--line)' }}>
              <button
                onClick={$v.briefOne}
                style={{
                  flex: '1',
                  height: '48px',
                  background: 'var(--ink)',
                  border: '0',
                  borderRadius: '999px',
                  color: 'var(--onink)',
                  font: '500 14px var(--sans)',
                  cursor: 'pointer',
                }}
              >
                Plan content
              </button>
              <button
                onClick={$v.trackOne}
                style={{
                  flex: '1',
                  height: '48px',
                  background: 'var(--card)',
                  border: '1px solid var(--line2)',
                  borderRadius: '999px',
                  color: 'var(--ink)',
                  font: '14px var(--sans)',
                  cursor: 'pointer',
                }}
              >
                Track keyword
              </button>
            </div>
          </div>
        </Fragment>
      ) : null}
    </>
  );
}
