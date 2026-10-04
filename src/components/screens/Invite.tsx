// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function InviteScreen({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div
          style={{
            width: '100%',
            maxWidth: '520px',
            background: 'var(--card)',
            borderRadius: '28px',
            boxShadow: 'var(--shadow)',
            padding: '36px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Invitation</span>
            <button onClick={$v.goLogin} style={{ background: 'transparent', border: '0', color: 'var(--ink2)', font: '13px var(--sans)', cursor: 'pointer' }}>
              I already have an account
            </button>
          </div>
          <div style={{ font: '300 38px/1.05 var(--sans)', letterSpacing: '-0.025em', color: 'var(--ink)' }}>
            Maya invited you to <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>Northwind Agency</em>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ background: 'var(--tint)', color: 'var(--ink)', borderRadius: '999px', padding: '5px 12px', fontSize: '13px' }}>Strategist</span>
            <span style={{ background: 'var(--tint)', color: 'var(--ink)', borderRadius: '999px', padding: '5px 12px', fontSize: '13px' }}>Halcyon Health</span>
            <span style={{ background: 'var(--tint)', color: 'var(--ink)', borderRadius: '999px', padding: '5px 12px', fontSize: '13px' }}>Kestrel Bank</span>
          </div>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Your name</span>
            <input
              value={$val($v.invName)}
              onChange={$v.onInvName}
              style={{
                height: '50px',
                padding: '0 16px',
                border: '1px solid var(--line2)',
                borderRadius: '14px',
                background: 'var(--card)',
                color: 'var(--text)',
                font: '16px var(--sans)',
              }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Choose a password</span>
            <input
              type="password"
              value={$val($v.invPw)}
              onChange={$v.onInvPw}
              placeholder="12+ characters recommended"
              style={{
                height: '50px',
                padding: '0 16px',
                border: '1px solid var(--line2)',
                borderRadius: '14px',
                background: 'var(--card)',
                color: 'var(--text)',
                font: '16px var(--sans)',
              }}
            />
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '-6px' }}>
            <div style={{ flex: '1', height: '4px', borderRadius: '4px', background: 'var(--tint)' }}>
              <div style={{ height: '4px', borderRadius: '4px', width: $s($v.invStrength?.w), background: $s($v.invStrength?.c) }}></div>
            </div>
            <span style={{ fontSize: '12px', color: $s($v.invStrength?.c) }}>{$t($v.invStrength?.t)}</span>
          </div>
          <button
            className="ph-17lefk7"
            onClick={$v.joinWs}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              height: '52px',
              padding: '0 22px',
              background: 'var(--ink)',
              color: 'var(--onink)',
              border: '0',
              borderRadius: '999px',
              font: '500 15px var(--sans)',
              cursor: 'pointer',
            }}
          >
            <span>Join workspace</span>
            <span>→</span>
          </button>
          <div style={{ borderTop: '1px solid var(--line)', paddingTop: '12px', fontSize: '12px', color: 'var(--muted)' }}>
            Your role and client access were set by Maya. You can ask an admin to change them.
          </div>
        </div>
      </div>
    </>
  );
}
