// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function WriterScreen({ $v }: { $v: Vals }) {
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
            minWidth: '0',
          }}
        >
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>AI writer</span>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Research, outline and draft — with the AI you choose</span>
          </div>
          <div style={{ font: '300 44px/1.05 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
            From topic to <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>publish-ready</em> draft.
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {$arr($v.wrSteps).map((s: any, $index: number) => (
              <Fragment key={$index}>
                <button
                  onClick={s?.onClick}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    border: `1px solid ${$s(s?.border)}`,
                    background: $s(s?.bg),
                    color: $s(s?.color),
                    borderRadius: '999px',
                    padding: '6px 14px 6px 6px',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      background: 'var(--card)',
                      color: 'var(--ink)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                    }}
                  >
                    {$t(s?.n)}
                  </span>
                  {$t(s?.t)}
                </button>
              </Fragment>
            ))}
          </div>
        </div>
        {$v.wrS0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Pick a topic</span>
              <input
                value={$val($v.wrQ)}
                onChange={$v.onWrQ}
                placeholder="Search a topic or keyword — or type your own idea"
                style={{
                  height: '46px',
                  padding: '0 18px',
                  border: '1px solid var(--line2)',
                  borderRadius: '999px',
                  background: 'var(--card)',
                  color: 'var(--text)',
                  font: '15px var(--sans)',
                }}
              />
              {$v.wrHasQ ? (
                <button
                  onClick={$v.wrCustom}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    textAlign: 'left',
                    background: 'var(--tint)',
                    border: '0',
                    borderRadius: '16px',
                    padding: '14px 16px',
                    cursor: 'pointer',
                    font: '14px var(--sans)',
                    color: 'var(--ink)',
                    outline: `2px solid ${$s($v.wrCustomRing)}`,
                    outlineOffset: '-2px',
                  }}
                >
                  <span>Research “{$t($v.wrQ)}” as a new topic</span>
                  <span>→</span>
                </button>
              ) : null}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: '10px' }}>
                {$arr($v.wrTopics).map((t: any, $index: number) => (
                  <Fragment key={$index}>
                    <button
                      className="ph-17t2asy"
                      onClick={t?.onClick}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        textAlign: 'left',
                        background: 'var(--card2)',
                        border: '0',
                        borderRadius: '18px',
                        padding: '14px 16px',
                        cursor: 'pointer',
                        fontFamily: 'var(--sans)',
                        outline: `2px solid ${$s(t?.ring)}`,
                        outlineOffset: '-2px',
                      }}
                    >
                      <span style={{ fontSize: '15px', lineHeight: '1.3', color: 'var(--ink)' }}>{$t(t?.t)}</span>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(t?.kw)}</span>
                      <span style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', fontSize: '12px', color: 'var(--ink)' }}>
                        <span>{$t(t?.vol)}/mo</span>
                        <span>{$t(t?.kdl)}</span>
                        <span>{$t(t?.intent)}</span>
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--ink2)' }}>{$t(t?.gap)}</span>
                    </button>
                  </Fragment>
                ))}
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
                position: 'sticky',
                top: '0',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>AI for this piece</span>
                <button
                  className="ph-1bjenck"
                  onClick={$v.goAiSettings}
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
                  Manage providers →
                </button>
              </div>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Research with</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.wrRProv).map((t: any, $index: number) => (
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
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Write with</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.wrWProv).map((t: any, $index: number) => (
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
                  Research works best with a model that cites live sources (Perplexity). Long, careful health writing works best with Claude. Defaults come from
                  Settings → AI providers.
                </span>
              </div>
            </div>
          </div>
        ) : null}
        {$v.wrS1 ? (
          <Fragment>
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Researching “{$t($v.wrTopic?.t)}”</span>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>with {$t($v.wrRName)}</span>
              </div>
              <div style={{ height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                <div style={{ height: '6px', borderRadius: '999px', width: `${$s($v.wrRes)}%`, background: 'var(--c2)', transition: 'width .2s' }}></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '8px 20px' }}>
                {$arr($v.resSteps).map((s: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '10px',
                        padding: '8px 0',
                        borderTop: '1px solid var(--line)',
                        fontSize: '13px',
                        opacity: $s(s?.op),
                      }}
                    >
                      <span style={{ color: 'var(--ink)' }}>{$t(s?.t)}</span>
                      <span style={{ color: $s(s?.c) }}>{$t(s?.s)}</span>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
            {$v.wrResDone ? (
              <Fragment>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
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
                    <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>What ranks today</span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
                      <div style={{ background: 'var(--card2)', borderRadius: '14px', padding: '10px 12px' }}>
                        <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Avg length</div>
                        <div style={{ font: '300 22px var(--sans)', color: 'var(--ink)' }}>2,400</div>
                      </div>
                      <div style={{ background: 'var(--card2)', borderRadius: '14px', padding: '10px 12px' }}>
                        <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Use FAQs</div>
                        <div style={{ font: '300 22px var(--sans)', color: 'var(--ink)' }}>8 / 10</div>
                      </div>
                      <div style={{ background: 'var(--card2)', borderRadius: '14px', padding: '10px 12px' }}>
                        <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Format</div>
                        <div style={{ font: '300 22px var(--sans)', color: 'var(--ink)' }}>Guides</div>
                      </div>
                    </div>
                    <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>What AI assistants say</span>
                    <div style={{ fontSize: '14px', lineHeight: '1.55', color: 'var(--text)' }}>
                      Answers cite Carewell’s insurance hub and Healthline. Halcyon isn’t mentioned in 5 of 6 assistants.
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
                    <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Questions people ask</span>
                    {$arr($v.wrQs).map((q: any, $index: number) => (
                      <Fragment key={$index}>
                        <div style={{ fontSize: '13px', color: 'var(--ink)', padding: '6px 0', borderTop: '1px solid var(--line)' }}>{$t(q?.t)}</div>
                      </Fragment>
                    ))}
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
                    <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Gaps you can own</span>
                    {$arr($v.wrGaps).map((g: any, $index: number) => (
                      <Fragment key={$index}>
                        <div
                          style={{ display: 'flex', gap: '8px', fontSize: '13px', color: 'var(--ink)', padding: '6px 0', borderTop: '1px solid var(--line)' }}
                        >
                          <span style={{ color: 'var(--good)' }}>●</span>
                          {$t(g?.t)}
                        </div>
                      </Fragment>
                    ))}
                    <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Sources to cite</span>
                    {$arr($v.wrSrc).map((g: any, $index: number) => (
                      <Fragment key={$index}>
                        <div style={{ fontSize: '12px', color: 'var(--muted)', padding: '4px 0' }}>{$t(g?.t)}</div>
                      </Fragment>
                    ))}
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
                  <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Terms to cover</span>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {$arr($v.wrTerms).map((t: any, $index: number) => (
                      <Fragment key={$index}>
                        <span style={{ borderRadius: '999px', padding: '4px 11px', background: 'var(--tint)', color: 'var(--ink)', fontSize: '13px' }}>
                          {$t(t?.t)}
                        </span>
                      </Fragment>
                    ))}
                  </div>
                </div>
              </Fragment>
            ) : null}
          </Fragment>
        ) : null}
        {$v.wrS2 ? (
          <Fragment>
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Choose an angle</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '10px' }}>
                {$arr($v.wrAngs).map((a: any, $index: number) => (
                  <Fragment key={$index}>
                    <button
                      onClick={a?.onClick}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        textAlign: 'left',
                        background: $s(a?.bg),
                        border: '0',
                        borderRadius: '18px',
                        padding: '16px',
                        cursor: 'pointer',
                        fontFamily: 'var(--sans)',
                        outline: `2px solid ${$s(a?.ring)}`,
                        outlineOffset: '-2px',
                      }}
                    >
                      <span style={{ fontSize: '16px', color: 'var(--ink)' }}>{$t(a?.t)}</span>
                      <span style={{ fontSize: '13px', lineHeight: '1.45', color: 'var(--muted)' }}>{$t(a?.d)}</span>
                      <span style={{ fontSize: '12px', color: 'var(--ink2)' }}>{$t(a?.tag)}</span>
                    </button>
                  </Fragment>
                ))}
              </div>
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Outline</span>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t($v.wrTotal)}</span>
                </div>
                {$arr($v.outRows).map((o: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '28px minmax(0,1fr) auto auto',
                        gap: '10px',
                        alignItems: 'center',
                        padding: '8px 0',
                        borderTop: '1px solid var(--line)',
                      }}
                    >
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(o?.n)}</span>
                      <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t(o?.h)}</span>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(o?.w)}</span>
                      <span style={{ display: 'flex', gap: '2px' }}>
                        <button
                          onClick={o?.up}
                          aria-label="Move up"
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            border: '0',
                            background: 'var(--card2)',
                            color: 'var(--ink)',
                            cursor: 'pointer',
                          }}
                        >
                          ↑
                        </button>
                        <button
                          onClick={o?.down}
                          aria-label="Move down"
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            border: '0',
                            background: 'var(--card2)',
                            color: 'var(--ink)',
                            cursor: 'pointer',
                          }}
                        >
                          ↓
                        </button>
                        <button
                          onClick={o?.rm}
                          aria-label="Remove"
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            border: '0',
                            background: 'transparent',
                            color: 'var(--muted)',
                            cursor: 'pointer',
                          }}
                        >
                          ×
                        </button>
                      </span>
                    </div>
                  </Fragment>
                ))}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    value={$val($v.wrNew)}
                    onChange={$v.onWrNew}
                    placeholder="Add a section"
                    style={{
                      flex: '1',
                      minWidth: '0',
                      height: '40px',
                      padding: '0 14px',
                      border: '1px solid var(--line2)',
                      borderRadius: '999px',
                      background: 'var(--card)',
                      color: 'var(--text)',
                      font: '14px var(--sans)',
                    }}
                  />
                  <button
                    className="ph-17t2asy"
                    onClick={$v.addSec}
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
                    Add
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
                <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Voice</span>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Tone</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {$arr($v.wrTones).map((t: any, $index: number) => (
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
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Written for</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {$arr($v.wrAud).map((t: any, $index: number) => (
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
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Write with</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {$arr($v.wrWProv).map((t: any, $index: number) => (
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
          </Fragment>
        ) : null}
        {$v.wrS3 ? (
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>{$t($v.wrTopic?.t)}</span>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t($v.wrCost)}</span>
            </div>
            <div style={{ fontSize: '13px', color: 'var(--ink2)' }}>{$t($v.wrDraftTxt)}</div>
            {$arr($v.draftRows).map((d: any, $index: number) => (
              <Fragment key={$index}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '14px 0', borderTop: '1px solid var(--line)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '16px', color: 'var(--ink)' }}>{$t(d?.h)}</span>
                    {d?.done ? (
                      <span style={{ display: 'flex', gap: '4px' }}>
                        <button
                          onClick={d?.regen}
                          style={{
                            height: '28px',
                            padding: '0 10px',
                            background: 'var(--card2)',
                            border: '0',
                            borderRadius: '999px',
                            color: 'var(--ink)',
                            font: '12px var(--sans)',
                            cursor: 'pointer',
                          }}
                        >
                          Rewrite
                        </button>
                        <button
                          onClick={d?.shorter}
                          style={{
                            height: '28px',
                            padding: '0 10px',
                            background: 'var(--card2)',
                            border: '0',
                            borderRadius: '999px',
                            color: 'var(--ink)',
                            font: '12px var(--sans)',
                            cursor: 'pointer',
                          }}
                        >
                          Shorter
                        </button>
                        <button
                          onClick={d?.longer}
                          style={{
                            height: '28px',
                            padding: '0 10px',
                            background: 'var(--card2)',
                            border: '0',
                            borderRadius: '999px',
                            color: 'var(--ink)',
                            font: '12px var(--sans)',
                            cursor: 'pointer',
                          }}
                        >
                          Longer
                        </button>
                      </span>
                    ) : null}
                  </div>
                  {d?.done ? <div style={{ fontSize: '15px', lineHeight: '1.65', color: 'var(--text)' }}>{$t(d?.txt)}</div> : null}
                  {d?.writing ? <div style={{ fontSize: '13px', color: 'var(--c4)' }}>Writing…</div> : null}
                  {d?.wait ? <div style={{ height: '10px', width: '60%', borderRadius: '999px', background: 'var(--card2)' }}></div> : null}
                </div>
              </Fragment>
            ))}
          </div>
        ) : null}
        {$v.wrS4 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Content score</span>
              <div style={{ font: '300 52px/1 var(--sans)', color: 'var(--ink)' }}>89</div>
              {$arr($v.wrDims).map((d: any, $index: number) => (
                <Fragment key={$index}>
                  <div style={{ display: 'grid', gridTemplateColumns: '110px minmax(0,1fr) 30px', gap: '10px', alignItems: 'center', fontSize: '13px' }}>
                    <span>{$t(d?.n)}</span>
                    <span style={{ display: 'block', height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                      <span style={{ display: 'block', height: '6px', borderRadius: '999px', width: `${$s(d?.v)}%`, background: $s(d?.c) }}></span>
                    </span>
                    <span style={{ textAlign: 'right' }}>{$t(d?.v)}</span>
                  </div>
                </Fragment>
              ))}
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
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Fact check</span>
              {$arr($v.wrChecks).map((c: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '22px 1fr',
                      gap: '10px',
                      alignItems: 'center',
                      fontSize: '14px',
                      color: 'var(--text)',
                      padding: '6px 0',
                      borderTop: '1px solid var(--line)',
                    }}
                  >
                    <span
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: $s(c?.c),
                        color: '#fff',
                        fontSize: '11px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {$t(c?.m)}
                    </span>
                    <span>{$t(c?.t)}</span>
                  </div>
                </Fragment>
              ))}
              <div style={{ fontSize: '13px', color: 'var(--muted)' }}>Originality: 96% unique against the top 50 results.</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  className="ph-17lefk7"
                  onClick={$v.toEditor}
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
                  Open in editor
                </button>
                <button
                  className="ph-17t2asy"
                  onClick={$v.toBoard}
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
                  Add to Content board
                </button>
              </div>
            </div>
          </div>
        ) : null}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <button
            className="ph-17t2asy"
            onClick={$v.wrBack}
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
            ← Back
          </button>
          {$v.wrCanNext ? (
            <button
              className="ph-17lefk7"
              onClick={$v.wrNext}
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
              {$t($v.wrNextL)}
            </button>
          ) : null}
        </div>
      </div>
    </>
  );
}
