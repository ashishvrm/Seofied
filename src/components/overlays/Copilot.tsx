// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function CopilotOverlay({ $v }: { $v: Vals }) {
  return (
    <>
      <aside
        style={{
          position: $s($v.cp?.pos) as 'fixed' | 'relative',
          top: '0',
          right: '0',
          bottom: '0',
          zIndex: '45',
          width: $s($v.cp?.w),
          flex: 'none',
          padding: $s($v.cp?.pad),
          height: '100vh',
        }}
      >
        <div
          style={{
            height: '100%',
            background: 'var(--card)',
            borderRadius: '24px',
            boxShadow: 'var(--shadow)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '18px 20px', borderBottom: '1px solid var(--line)' }}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'var(--ink)',
                color: 'var(--onink)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                font: 'italic 18px/1 var(--serif)',
              }}
            >
              s
            </div>
            <div style={{ flex: '1' }}>
              <div style={{ fontSize: '15px', color: 'var(--ink)' }}>Copilot</div>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t($v.cpContext)}</div>
            </div>
            <button
              onClick={$v.clearChat}
              style={{ background: 'transparent', border: '0', color: 'var(--muted)', font: '12px var(--sans)', cursor: 'pointer' }}
            >
              Clear
            </button>
            <button
              onClick={$v.toggleCopilot}
              aria-label="Close"
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: 'var(--tint)',
                border: '0',
                color: 'var(--ink)',
                fontSize: '16px',
                cursor: 'pointer',
              }}
            >
              ×
            </button>
          </div>
          <div ref={$v.cpRef} style={{ flex: '1', overflow: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {$v.noMsgs ? (
              <Fragment>
                <div style={{ font: '300 28px/1.1 var(--sans)', letterSpacing: '-0.02em', color: 'var(--ink)' }}>
                  Ask about <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>{$t($v.cpName)}</em>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--muted)' }}>
                  Answers use only this project’s rankings, crawls, AI-answer tracking and connected Search Console data.
                </div>
              </Fragment>
            ) : null}
            {$arr($v.msgs).map((m: any, $index: number) => (
              <Fragment key={$index}>
                {m?.isUser ? (
                  <div
                    style={{
                      alignSelf: 'flex-end',
                      maxWidth: '85%',
                      background: 'var(--ink)',
                      color: 'var(--onink)',
                      padding: '10px 14px',
                      borderRadius: '18px 18px 4px 18px',
                      fontSize: '13px',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {$t(m?.text)}
                  </div>
                ) : null}
                {m?.isAi ? (
                  <div
                    style={{
                      maxWidth: '95%',
                      background: 'var(--card2)',
                      color: 'var(--text)',
                      padding: '12px 14px',
                      borderRadius: '18px 18px 18px 4px',
                      fontSize: '13px',
                      lineHeight: '1.6',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {$t(m?.text)}
                  </div>
                ) : null}
              </Fragment>
            ))}
            {$v.cpBusy ? (
              <div
                style={{
                  alignSelf: 'flex-start',
                  background: 'var(--card2)',
                  color: 'var(--muted)',
                  padding: '10px 14px',
                  borderRadius: '18px',
                  fontSize: '13px',
                }}
              >
                Looking at the data…
              </div>
            ) : null}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '12px 16px 0' }}>
            {$arr($v.suggestions).map((q: any, $index: number) => (
              <Fragment key={$index}>
                <button
                  className="ph-17t2asy"
                  onClick={q?.onClick}
                  style={{
                    textAlign: 'left',
                    background: 'var(--card)',
                    border: '1px solid var(--line2)',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    padding: '6px 12px',
                    font: '12px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  {$t(q?.t)}
                </button>
              </Fragment>
            ))}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '8px',
              margin: '12px 16px 16px',
              padding: '6px 6px 6px 14px',
              border: '1px solid var(--line2)',
              borderRadius: '20px',
            }}
          >
            <textarea
              value={$val($v.cpInput)}
              onChange={$v.onCpInput}
              onKeyDown={$v.onCpKey}
              placeholder="Ask in plain language…"
              rows={2}
              style={{
                flex: '1',
                resize: 'none',
                border: '0',
                background: 'transparent',
                color: 'var(--text)',
                font: '14px var(--sans)',
                padding: '6px 0',
                outline: 'none',
              }}
            ></textarea>
            <button
              onClick={$v.sendInput}
              aria-label="Send"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: 'var(--ink)',
                color: 'var(--onink)',
                border: '0',
                fontSize: '16px',
                cursor: 'pointer',
              }}
            >
              ↑
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
