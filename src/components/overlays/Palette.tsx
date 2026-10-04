// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function PaletteOverlay({ $v }: { $v: Vals }) {
  return (
    <>
      <div
        onClick={$v.closePalette}
        style={{ position: 'fixed', inset: '0', background: 'rgba(20,28,52,.28)', backdropFilter: 'blur(2px)', zIndex: '60' }}
      ></div>
      <div
        style={{
          position: 'fixed',
          top: '12vh',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(620px,calc(100% - 32px))',
          background: 'var(--card)',
          borderRadius: '24px',
          boxShadow: '0 30px 80px rgba(20,28,52,.25)',
          zIndex: '61',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '0 20px', borderBottom: '1px solid var(--line)' }}>
          <div
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              background: 'var(--ink)',
              color: 'var(--onink)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              font: 'italic 16px/1 var(--serif)',
              flex: 'none',
            }}
          >
            s
          </div>
          <input
            value={$val($v.pq)}
            onChange={$v.onPq}
            onKeyDown={$v.onPqKey}
            autoFocus={true}
            placeholder="Jump to a page, find a keyword, or ask a question"
            style={{ flex: '1', height: '60px', border: '0', background: 'transparent', color: 'var(--text)', font: '17px var(--sans)', outline: 'none' }}
          />
          <span style={{ fontSize: '11px', color: 'var(--muted)', border: '1px solid var(--line2)', borderRadius: '6px', padding: '2px 6px' }}>esc</span>
        </div>
        <div style={{ maxHeight: '52vh', overflow: 'auto', padding: '8px' }}>
          {' '}
          {$v.pq ? (
            <Fragment>
              {' '}
              <button
                onClick={$v.pAsk}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  width: '100%',
                  textAlign: 'left',
                  background: 'var(--tint)',
                  border: '0',
                  borderRadius: '14px',
                  padding: '12px 14px',
                  color: 'var(--ink)',
                  font: '14px var(--sans)',
                  cursor: 'pointer',
                }}
              >
                <span>Ask Seofied: “{$t($v.pq)}”</span>
                <span style={{ fontSize: '12px' }}>↵</span>
              </button>{' '}
            </Fragment>
          ) : null}{' '}
          <div style={{ padding: '12px 14px 4px', fontSize: '11px', color: 'var(--muted)' }}>Go to</div>{' '}
          {$arr($v.pGo).map((g: any, $index: number) => (
            <Fragment key={$index}>
              <button
                className="ph-dv6g73"
                onClick={g?.onClick}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  width: '100%',
                  textAlign: 'left',
                  background: 'transparent',
                  border: '0',
                  borderRadius: '12px',
                  padding: '10px 14px',
                  color: 'var(--text)',
                  font: '14px var(--sans)',
                  cursor: 'pointer',
                }}
              >
                <span>{$t(g?.t)}</span>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(g?.sub)}</span>
              </button>
            </Fragment>
          ))}{' '}
          {$v.hasPKw ? (
            <Fragment>
              {' '}
              <div style={{ padding: '12px 14px 4px', fontSize: '11px', color: 'var(--muted)' }}>Keywords in this project</div>{' '}
              {$arr($v.pKw).map((g: any, $index: number) => (
                <Fragment key={$index}>
                  <button
                    className="ph-dv6g73"
                    onClick={g?.onClick}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      width: '100%',
                      textAlign: 'left',
                      background: 'transparent',
                      border: '0',
                      borderRadius: '12px',
                      padding: '10px 14px',
                      color: 'var(--text)',
                      font: '14px var(--sans)',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{$t(g?.t)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(g?.sub)}</span>
                  </button>
                </Fragment>
              ))}{' '}
            </Fragment>
          ) : null}{' '}
        </div>
      </div>
    </>
  );
}
