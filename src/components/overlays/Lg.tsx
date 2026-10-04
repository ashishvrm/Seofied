// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function LgOverlay({ $v }: { $v: Vals }) {
  return (
    <>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))',
          gap: '22px',
          borderTop: '1px solid var(--line)',
          paddingTop: '16px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Keywords · {$t($v.lkCount)}</span>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {$arr($v.lkEdit).map((k: any, $index: number) => (
              <Fragment key={$index}>
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    borderRadius: '999px',
                    padding: '4px 6px 4px 12px',
                    background: 'var(--tint)',
                    color: 'var(--ink)',
                    fontSize: '13px',
                  }}
                >
                  {$t(k?.t)}
                  <button
                    onClick={k?.onRemove}
                    aria-label="Remove"
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      border: '0',
                      background: 'var(--card)',
                      color: 'var(--ink)',
                      fontSize: '12px',
                      cursor: 'pointer',
                      padding: '0',
                    }}
                  >
                    ×
                  </button>
                </span>
              </Fragment>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <input
              value={$val($v.lkNew)}
              onChange={$v.onLkNew}
              onKeyDown={$v.onLkKey}
              placeholder="Add a keyword"
              style={{
                flex: '1',
                minWidth: '0',
                height: '44px',
                padding: '0 16px',
                border: '1px solid var(--line2)',
                borderRadius: '999px',
                background: 'var(--card)',
                color: 'var(--text)',
                font: '14px var(--sans)',
              }}
            />
            <button
              className="ph-17t2asy"
              onClick={$v.addLk}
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Grid size</span>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {$arr($v.lgSizes).map((t: any, $index: number) => (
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
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Distance between points</span>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {$arr($v.lgSps).map((t: any, $index: number) => (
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Center of the grid</span>
          <input
            value={$val($v.lgCenter)}
            onChange={$v.onLgCenter}
            style={{
              height: '42px',
              padding: '0 14px',
              border: '1px solid var(--line2)',
              borderRadius: '999px',
              background: 'var(--card)',
              color: 'var(--text)',
              font: '14px var(--sans)',
            }}
          />
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>How often</span>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {$arr($v.lgFreqs).map((t: any, $index: number) => (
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
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Device</span>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {$arr($v.lgDevs).map((t: any, $index: number) => (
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
        <span style={{ fontSize: '13px', color: 'var(--ink)' }}>{$t($v.lgCost)}</span>
        <span style={{ display: 'flex', gap: '8px' }}>
          <button
            className="ph-17t2asy"
            onClick={$v.goPlan}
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
            Adjust quota
          </button>
          <button
            className="ph-17lefk7"
            onClick={$v.lgSave}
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
            Save & re-scan
          </button>
        </span>
      </div>
    </>
  );
}
