// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function AipEditOverlay({ $v }: { $v: Vals }) {
  return (
    <>
      <div onClick={$v.closeAipEdit} style={{ position: 'fixed', inset: '0', background: 'rgba(20,28,52,.3)', zIndex: '60' }}></div>
      <div
        style={{
          position: 'fixed',
          top: '5vh',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(520px,calc(100% - 32px))',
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
          <div>
            <div style={{ font: '300 28px/1.1 var(--sans)', color: 'var(--ink)' }}>
              Connect <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>{$t($v.aipEditName)}</em>
            </div>
            <div style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>{$t($v.aipModels)}</div>
          </div>
          <button
            onClick={$v.closeAipEdit}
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
        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>API key</span>
        <input
          type="password"
          value={$val($v.aipKeyIn)}
          onChange={$v.onAipKeyIn}
          placeholder="Paste your API key"
          style={{
            height: '46px',
            padding: '0 16px',
            border: '1px solid var(--line2)',
            borderRadius: '14px',
            background: 'var(--card)',
            color: 'var(--text)',
            font: '14px ui-monospace,Menlo,monospace',
          }}
        />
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
          <span>Keys are encrypted and never shown again. We run a test request before saving.</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button
            className="ph-17t2asy"
            onClick={$v.closeAipEdit}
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
            className="ph-17lefk7"
            onClick={$v.saveKey}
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
            Save & test
          </button>
        </div>
      </div>
    </>
  );
}
