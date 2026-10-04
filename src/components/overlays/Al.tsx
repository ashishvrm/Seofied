// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function AlOverlay({ $v }: { $v: Vals }) {
  return (
    <>
      <div onClick={$v.closeAl} style={{ position: 'fixed', inset: '0', background: 'rgba(20,28,52,.3)', zIndex: '60' }}></div>
      <div
        style={{
          position: 'fixed',
          top: '5vh',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(640px,calc(100% - 32px))',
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
            Add a <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>listing</em>
          </div>
          <button
            onClick={$v.closeAl}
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
          {$arr($v.alModes).map((t: any, $index: number) => (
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
        {$v.alIsConnect ? (
          <Fragment>
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Listings found in maya@northwind.agency’s Google account</span>
            {$arr($v.alFound).map((r: any, $index: number) => (
              <Fragment key={$index}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', background: 'var(--card2)', borderRadius: '14px', padding: '12px 14px' }}>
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
                      flex: 'none',
                    }}
                  >
                    {$t(r?.mark)}
                  </button>
                  <span>
                    <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink)' }}>{$t(r?.n)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                      {$t(r?.t)} · {$t(r?.a)}
                    </span>
                  </span>
                </div>
              </Fragment>
            ))}
            {$v.alNoFound ? <div style={{ fontSize: '13px', color: 'var(--muted)' }}>All listings in this account are already connected.</div> : null}
          </Fragment>
        ) : null}
        {$v.alIsCreate ? (
          <Fragment>
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Listing name</span>
            <input
              value={$val($v.alName)}
              onChange={$v.onAlName}
              placeholder="e.g. Halcyon Health — Jersey City"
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
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Type</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {$arr($v.alTypes).map((t: any, $index: number) => (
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
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Address</span>
            <input
              value={$val($v.alAddr)}
              onChange={$v.onAlAddr}
              placeholder="Street, city, state"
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
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Verify by</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {$arr($v.alVers).map((t: any, $index: number) => (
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
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid var(--line)', paddingTop: '14px' }}>
          <button
            className="ph-17t2asy"
            onClick={$v.closeAl}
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
            Cancel
          </button>
          <button
            onClick={$v.addListings}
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
            {$t($v.alBtn)}
          </button>
        </div>
      </div>
    </>
  );
}
