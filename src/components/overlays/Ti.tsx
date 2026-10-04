// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function TiOverlay({ $v }: { $v: Vals }) {
  return (
    <>
      <div onClick={$v.closeTi} style={{ position: 'fixed', inset: '0', background: 'rgba(20,28,52,.3)', zIndex: '60' }}></div>
      <div
        style={{
          position: 'fixed',
          top: '5vh',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(620px,calc(100% - 32px))',
          maxHeight: '90vh',
          overflow: 'auto',
          background: 'var(--card)',
          borderRadius: '28px',
          boxShadow: '0 30px 80px rgba(20,28,52,.25)',
          zIndex: '61',
          padding: '28px 30px',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
          <div style={{ font: '300 28px/1.1 var(--sans)', color: 'var(--ink)' }}>
            Invite <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>people</em>
          </div>
          <button
            onClick={$v.closeTi}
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
        <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Emails · separate with commas</span>
          <textarea
            value={$val($v.tiEmails)}
            onChange={$v.onTiEmails}
            rows={3}
            placeholder="alex@northwind.agency, sam@client.com"
            style={{
              padding: '12px 16px',
              border: '1px solid var(--line2)',
              borderRadius: '18px',
              background: 'var(--card)',
              color: 'var(--text)',
              font: '14px var(--sans)',
              resize: 'vertical',
            }}
          ></textarea>
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Role</span>
          <select
            value={$val($v.tiRole)}
            onChange={$v.onTiRole}
            style={{
              height: '44px',
              padding: '0 14px',
              border: '1px solid var(--line2)',
              borderRadius: '999px',
              background: 'var(--card)',
              color: 'var(--ink)',
              font: '14px var(--sans)',
            }}
          >
            <option>Admin</option>
            <option>Strategist</option>
            <option>Analyst</option>
            <option>Client viewer</option>
          </select>
        </label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Client access</span>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {$arr($v.tiCl).map((t: any, $index: number) => (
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
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            borderTop: '1px solid var(--line)',
            paddingTop: '14px',
          }}
        >
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t($v.seatsTxt)} · each invite uses a seat once accepted</span>
          <button
            className="ph-17lefk7"
            onClick={$v.sendInv}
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
            Send invites
          </button>
        </div>
      </div>
    </>
  );
}
