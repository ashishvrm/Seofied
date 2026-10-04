// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function ArWzOverlay({ $v }: { $v: Vals }) {
  return (
    <>
      <div onClick={$v.closeArWz} style={{ position: 'fixed', inset: '0', background: 'rgba(20,28,52,.3)', zIndex: '60' }}></div>
      <div
        style={{
          position: 'fixed',
          top: '5vh',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(680px,calc(100% - 32px))',
          maxHeight: '90vh',
          overflow: 'auto',
          background: 'var(--card)',
          borderRadius: '28px',
          boxShadow: '0 30px 80px rgba(20,28,52,.25)',
          zIndex: '61',
          padding: '28px 30px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
          <div style={{ font: '300 28px/1.1 var(--sans)', color: 'var(--ink)' }}>
            New auto-reply <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>rule</em>
          </div>
          <button
            onClick={$v.closeArWz}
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
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {$arr($v.arSteps).map((s: any, $index: number) => (
            <Fragment key={$index}>
              <span
                style={{
                  borderRadius: '999px',
                  padding: '6px 14px',
                  fontSize: '13px',
                  background: $s(s?.bg),
                  color: $s(s?.color),
                  border: '1px solid var(--line)',
                }}
              >
                {$t(s?.t)}
              </span>
            </Fragment>
          ))}
        </div>
        {$v.arS0 ? (
          <Fragment>
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Star ratings</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {$arr($v.arStarsC).map((t: any, $index: number) => (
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
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Only if the review mentions (optional)</span>
            <input
              value={$val($v.arKw)}
              onChange={$v.onArKw}
              placeholder="e.g. wait, billing, rude"
              style={{
                height: '44px',
                padding: '0 16px',
                border: '1px solid var(--line2)',
                borderRadius: '999px',
                background: 'var(--card)',
                color: 'var(--text)',
                font: '14px var(--sans)',
                minWidth: '0',
              }}
            />
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Platforms</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {$arr($v.arSrcs).map((t: any, $index: number) => (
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
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Listings</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {$arr($v.arLocs).map((t: any, $index: number) => (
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
          </Fragment>
        ) : null}
        {$v.arS1 ? (
          <Fragment>
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>How to reply</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {$arr($v.arModes).map((t: any, $index: number) => (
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
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Tone</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {$arr($v.arTones).map((t: any, $index: number) => (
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
            {$v.arIsTpl ? (
              <Fragment>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                  Template · {'{'}first name{'}'}, {'{'}location{'}'}
                </span>
                <textarea
                  value={$val($v.arTpl)}
                  onChange={$v.onArTpl}
                  rows={3}
                  style={{
                    padding: '12px 14px',
                    border: '1px solid var(--line2)',
                    borderRadius: '16px',
                    background: 'var(--card)',
                    color: 'var(--text)',
                    font: '14px var(--sans)',
                    resize: 'vertical',
                  }}
                ></textarea>
              </Fragment>
            ) : null}
          </Fragment>
        ) : null}
        {$v.arS2 ? (
          <Fragment>
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>What happens</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {$arr($v.arActs).map((t: any, $index: number) => (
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
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>When</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {$arr($v.arDelays).map((t: any, $index: number) => (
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
              <span>“Draft for approval” sends the reply to Client viewers or Strategists for sign-off before it posts.</span>
            </div>
          </Fragment>
        ) : null}
        {$v.arS3 ? (
          <Fragment>
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Rule name</span>
            <input
              value={$val($v.arName)}
              onChange={$v.onArName}
              placeholder="e.g. Thank happy patients"
              style={{
                height: '44px',
                padding: '0 16px',
                border: '1px solid var(--line2)',
                borderRadius: '999px',
                background: 'var(--card)',
                color: 'var(--text)',
                font: '14px var(--sans)',
                minWidth: '0',
              }}
            />
            <div style={{ background: 'var(--card2)', borderRadius: '16px', padding: '14px 16px', fontSize: '14px', color: 'var(--ink)' }}>{$t($v.arSum)}</div>
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Example reply</span>
            <div style={{ background: 'var(--tint)', borderRadius: '16px', padding: '14px 16px', fontSize: '14px', lineHeight: '1.55', color: 'var(--ink)' }}>
              {$t($v.arSample)}
            </div>
          </Fragment>
        ) : null}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            borderTop: '1px solid var(--line)',
            paddingTop: '14px',
          }}
        >
          <button
            className="ph-17t2asy"
            onClick={$v.arBack}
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
            Back
          </button>
          <button
            onClick={$v.arNext}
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
            {$t($v.arNextL)}
          </button>
        </div>
      </div>
    </>
  );
}
