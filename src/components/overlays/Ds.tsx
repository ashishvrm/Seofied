// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function DsOverlay({ $v }: { $v: Vals }) {
  return (
    <>
      <div onClick={$v.closeDs} style={{ position: 'fixed', inset: '0', background: 'rgba(20,28,52,.3)', zIndex: '60' }}></div>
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
            Send or schedule <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>this dashboard</em>
          </div>
          <button
            onClick={$v.closeDs}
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
        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Recipients</span>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {$arr($v.dsRec).map((r: any, $index: number) => (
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
                {$t(r?.e)}
                <button
                  onClick={r?.rm}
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
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            value={$val($v.dsNew)}
            onChange={$v.onDsNew}
            placeholder="Add an email"
            style={{
              flex: '1',
              minWidth: '0',
              height: '42px',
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
            onClick={$v.addRec}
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
        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>How often</span>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {$arr($v.dsFreqs).map((t: any, $index: number) => (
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
        {$v.dsShowDay ? (
          <Fragment>
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>On</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {$arr($v.dsDays).map((t: any, $index: number) => (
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
        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Format</span>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {$arr($v.dsFmts).map((t: any, $index: number) => (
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
        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Message</span>
        <textarea
          value={$val($v.dsMsg)}
          onChange={$v.onDsMsg}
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
        <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Includes the sections switched on in Customize, using the selected date range.</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Scheduled</span>
          {$arr($v.dsList).map((d: any, $index: number) => (
            <Fragment key={$index}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 0',
                  borderTop: '1px solid var(--line)',
                  fontSize: '13px',
                }}
              >
                <span style={{ color: 'var(--ink)' }}>
                  {$t(d?.w)} · {$t(d?.f)}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--muted)' }}>
                  {$t(d?.r)}
                  <button onClick={d?.rm} aria-label="Remove" style={{ border: '0', background: 'transparent', color: 'var(--muted)', cursor: 'pointer' }}>
                    ×
                  </button>
                </span>
              </div>
            </Fragment>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid var(--line)', paddingTop: '14px' }}>
          <button
            className="ph-17t2asy"
            onClick={$v.closeDs}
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
            onClick={$v.dsSend}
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
            {$t($v.dsBtn)}
          </button>
        </div>
      </div>
    </>
  );
}
