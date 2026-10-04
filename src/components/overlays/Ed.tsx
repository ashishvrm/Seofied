// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { RadarChart } from '@/components/charts';

export default function EdOverlay({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ position: 'fixed', inset: '0', zIndex: '58', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 20px',
            borderBottom: '1px solid var(--line)',
            background: 'var(--card)',
            flexWrap: 'wrap',
          }}
        >
          <button
            onClick={$v.closeEd}
            style={{
              height: '36px',
              padding: '0 14px',
              background: 'var(--card2)',
              border: '0',
              borderRadius: '999px',
              color: 'var(--ink)',
              font: '13px var(--sans)',
              cursor: 'pointer',
            }}
          >
            ← Back to board
          </button>
          <div style={{ flex: '1', minWidth: '200px', display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '15px', color: 'var(--ink)' }}>{$t($v.edTitle)}</span>
            <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Drafting · saved just now · {$t($v.client)}</span>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              onClick={$v.toggleBrief}
              style={{
                height: '34px',
                padding: '0 12px',
                background: $s($v.briefBg),
                border: '1px solid var(--line2)',
                borderRadius: '999px',
                color: 'var(--ink)',
                font: '12px var(--sans)',
                cursor: 'pointer',
              }}
            >
              Brief
            </button>
            <button
              onClick={$v.toggleSide}
              style={{
                height: '34px',
                padding: '0 12px',
                background: $s($v.sideBg),
                border: '1px solid var(--line2)',
                borderRadius: '999px',
                color: 'var(--ink)',
                font: '12px var(--sans)',
                cursor: 'pointer',
              }}
            >
              Score {$t($v.edScore)}
            </button>
          </div>
          <div style={{ display: 'flex' }}>
            <span
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: 'var(--tint2)',
                color: 'var(--ink)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                border: '2px solid var(--card)',
              }}
            >
              MR
            </span>
            <span
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: 'color-mix(in srgb, var(--c3) 25%, var(--card))',
                color: 'var(--ink)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                border: '2px solid var(--card)',
                marginLeft: '-8px',
              }}
            >
              JL
            </span>
            <span
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: 'color-mix(in srgb, var(--c4) 25%, var(--card))',
                color: 'var(--ink)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                border: '2px solid var(--card)',
                marginLeft: '-8px',
              }}
            >
              PS
            </span>
          </div>
          <button
            className="ph-17lefk7"
            onClick={$v.edReview}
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
            Send for review
          </button>
        </div>
        <div style={{ flex: '1', display: 'flex', minHeight: '0' }}>
          {$v.edBrief ? (
            <aside
              style={{
                width: '240px',
                flex: 'none',
                padding: '20px',
                overflow: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                borderRight: '1px solid var(--line)',
              }}
            >
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Brief</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Main keyword</span>
                <span
                  style={{
                    alignSelf: 'flex-start',
                    borderRadius: '999px',
                    padding: '4px 10px',
                    background: 'var(--tint)',
                    color: 'var(--ink)',
                    fontSize: '12px',
                  }}
                >
                  {$t($v.edKw)}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Outline</span>
                <span style={{ fontSize: '13px', color: 'var(--ink)' }}>1 · What it is and who it’s for</span>
                <span style={{ fontSize: '13px', color: 'var(--ink)' }}>2 · How it works at Halcyon</span>
                <span style={{ fontSize: '13px', color: 'var(--ink)' }}>3 · Cost, insurance and copays</span>
                <span style={{ fontSize: '13px', color: 'var(--ink)' }}>4 · Your first visit</span>
                <span style={{ fontSize: '13px', color: 'var(--ink)' }}>5 · FAQs</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Questions to answer</span>
                <span style={{ background: 'var(--card)', borderRadius: '12px', padding: '8px 10px', fontSize: '12px', color: 'var(--ink)' }}>
                  Does insurance cover online therapy?
                </span>
                <span style={{ background: 'var(--card)', borderRadius: '12px', padding: '8px 10px', fontSize: '12px', color: 'var(--ink)' }}>
                  Is Halcyon in network with Aetna?
                </span>
                <span style={{ background: 'var(--card)', borderRadius: '12px', padding: '8px 10px', fontSize: '12px', color: 'var(--ink)' }}>
                  How much is a session without insurance?
                </span>
              </div>
            </aside>
          ) : null}
          <div style={{ flex: '1', minWidth: '0', display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
            <div
              style={{
                position: 'sticky',
                top: '0',
                zIndex: '2',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px',
                alignItems: 'center',
                padding: '10px 20px',
                background: 'var(--bg)',
                borderBottom: '1px solid var(--line)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  gap: '2px',
                  background: 'var(--card)',
                  borderRadius: '999px',
                  padding: '3px',
                  boxShadow: 'var(--shadow)',
                  flexWrap: 'wrap',
                }}
              >
                {$arr($v.edTools).map((t: any, $index: number) => (
                  <Fragment key={$index}>
                    <button
                      className="ph-17t2asy"
                      onMouseDown={t?.on}
                      style={{
                        minWidth: '34px',
                        height: '32px',
                        padding: '0 9px',
                        background: 'transparent',
                        border: '0',
                        borderRadius: '999px',
                        color: 'var(--ink)',
                        font: `${$s(t?.fs)} ${$s(t?.w)} 13px var(--sans)`,
                        cursor: 'pointer',
                      }}
                    >
                      {$t(t?.t)}
                    </button>
                  </Fragment>
                ))}
              </div>
              <span style={{ width: '1px', height: '24px', background: 'var(--line2)', margin: '0 4px' }}></span>
              {$arr($v.edAi).map((a: any, $index: number) => (
                <Fragment key={$index}>
                  <button
                    className="ph-p0utac"
                    onClick={a?.on}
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
                    {$t(a?.t)}
                  </button>
                </Fragment>
              ))}
            </div>
            <div style={{ padding: '28px 24px 80px', display: 'flex', justifyContent: 'center' }}>
              <div
                ref={$v.edCb}
                contentEditable="true"
                suppressContentEditableWarning={true}
                onInput={$v.edInput}
                spellCheck={true}
                style={{
                  width: '100%',
                  maxWidth: '740px',
                  minHeight: '65vh',
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: 'clamp(24px,4vw,48px) clamp(20px,4vw,56px)',
                  font: '17px/1.75 var(--sans)',
                  color: 'var(--text)',
                  outline: 'none',
                }}
              ></div>
            </div>
          </div>
          {$v.edSide ? (
            <aside
              style={{
                width: '320px',
                flex: 'none',
                padding: '20px',
                overflow: 'auto',
                borderLeft: '1px solid var(--line)',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ position: 'relative', width: '96px', height: '96px', flex: 'none' }}>
                  <svg viewBox="0 0 100 100" style={{ width: '96px', height: '96px', transform: 'rotate(-90deg)' }}>
                    <circle cx="50" cy="50" r="40" fill="none" stroke="var(--tint)" strokeWidth="8"></circle>
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="var(--c3)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={$v.edDash}
                      style={{ transition: 'stroke-dasharray .3s' }}
                    ></circle>
                  </svg>
                  <div
                    style={{
                      position: 'absolute',
                      inset: '0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      font: '300 30px var(--sans)',
                      color: 'var(--ink)',
                    }}
                  >
                    {$t($v.edScore)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '15px', color: 'var(--ink)' }}>Content score</div>
                  <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Six checks, live as you write. 85+ is ready to publish.</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: 'var(--ink)' }}>{$t($v.edWords)}</span>
                  <span style={{ color: 'var(--muted)' }}>target 1,800</span>
                </div>
                <div style={{ height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                  <div style={{ height: '6px', borderRadius: '999px', width: `${$s($v.edWPct)}%`, background: 'var(--c3)' }}></div>
                </div>
              </div>
              <RadarChart axes={$v.edAxes} series={$v.edRadar} size="240" />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {$arr($v.edDims).map((d: any, $index: number) => (
                  <Fragment key={$index}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', padding: '10px 0', borderTop: '1px solid var(--line)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <span title={d?.q} style={{ fontSize: '14px', color: 'var(--ink)' }}>
                          {$t(d?.n)}
                        </span>
                        <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t(d?.v)}</span>
                      </div>
                      <div style={{ height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                        <div style={{ height: '6px', borderRadius: '999px', width: `${$s(d?.v)}%`, background: $s(d?.c), transition: 'width .3s' }}></div>
                      </div>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(d?.tip)}</span>
                      {d?.hasFix ? (
                        <button
                          onClick={d?.onFix}
                          style={{
                            alignSelf: 'flex-start',
                            height: '28px',
                            padding: '0 10px',
                            background: 'var(--tint)',
                            border: '0',
                            borderRadius: '999px',
                            color: 'var(--ink)',
                            font: '12px var(--sans)',
                            cursor: 'pointer',
                          }}
                        >
                          ✦ Fix this
                        </button>
                      ) : null}
                    </div>
                  </Fragment>
                ))}
              </div>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Checklist</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {$arr($v.edChecks).map((c: any, $index: number) => (
                  <Fragment key={$index}>
                    <div
                      style={{ display: 'grid', gridTemplateColumns: '22px 1fr', gap: '10px', alignItems: 'center', fontSize: '13px', color: 'var(--text)' }}
                    >
                      <span
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          border: `1.5px solid ${$s(c?.border)}`,
                          background: $s(c?.bg),
                          color: '#fff',
                          fontSize: '11px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {$t(c?.mark)}
                      </span>
                      <span>{$t(c?.t)}</span>
                    </div>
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
                <span>Try the ✦ buttons above: each one fixes a checklist item. Select text and use B / I / H2 to format.</span>
              </div>
              <div style={{ fontSize: '11px', color: 'var(--muted)', borderTop: '1px solid var(--line)', paddingTop: '12px' }}>
                Content credits: 640 of 1,000 used this month
              </div>
            </aside>
          ) : null}
        </div>
      </div>
    </>
  );
}
