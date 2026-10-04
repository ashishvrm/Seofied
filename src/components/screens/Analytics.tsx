// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { TrendChart } from '@/components/charts';

export default function AnalyticsScreen({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1280px' }}>
        <div
          style={{
            background: 'var(--card)',
            borderRadius: '28px',
            boxShadow: 'var(--shadow)',
            padding: '28px 36px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            minWidth: '0',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <button
              className="ph-1bjenck"
              onClick={$v.goDash}
              style={{
                background: 'transparent',
                border: '0',
                padding: '4px 0',
                color: 'var(--ink2)',
                font: '13px var(--sans)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              ← Dashboard
            </button>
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
              {$arr($v.anTabs).map((t: any, $index: number) => (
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
          </div>
          <div style={{ font: '300 44px/1.05 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
            {$t($v.anTitle)} <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>report</em>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.dbRanges).map((t: any, $index: number) => (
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
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.dbCmps).map((t: any, $index: number) => (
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
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="ph-17t2asy"
                onClick={$v.anSave}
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
                Save view
              </button>
              <button
                className="ph-17lefk7"
                onClick={$v.openDs}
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
                Send & schedule
              </button>
            </div>
          </div>
        </div>
        <div
          style={{
            background: 'var(--card)',
            borderRadius: '24px',
            boxShadow: 'var(--shadow)',
            padding: '24px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            minWidth: '0',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Metric</span>
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {$arr($v.anMets).map((t: any, $index: number) => (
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
          <TrendChart series={$v.anSeries} labels={$v.months12} unit={$v.anUnit} prefix={$v.anPre} height="220" />
        </div>
        <div
          style={{
            background: 'var(--card)',
            borderRadius: '24px',
            boxShadow: 'var(--shadow)',
            padding: '24px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            minWidth: '0',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Breakdown by {$t($v.anBr)}</span>
            <input
              value={$val($v.anQ)}
              onChange={$v.onAnQ}
              placeholder="Filter rows"
              style={{
                flex: '0 1 240px',
                minWidth: '160px',
                height: '38px',
                padding: '0 14px',
                border: '1px solid var(--line2)',
                borderRadius: '999px',
                background: 'var(--card)',
                color: 'var(--text)',
                font: '13px var(--sans)',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {$arr($v.anBrs).map((t: any, $index: number) => (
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
          <div style={{ overflowX: 'auto' }}>
            <div style={{ minWidth: '560px' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(180px,1.6fr) repeat(4,minmax(80px,1fr))',
                  gap: '12px',
                  padding: '4px 0 8px',
                  fontSize: '12px',
                  color: 'var(--muted)',
                }}
              >
                <span>{$t($v.anH?.a)}</span>
                <span>{$t($v.anH?.b)}</span>
                <span>{$t($v.anH?.c)}</span>
                <span>{$t($v.anH?.d)}</span>
                <span>{$t($v.anH?.e)}</span>
              </div>
              {$arr($v.anRows).map((r: any, $index: number) => (
                <Fragment key={$index}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(180px,1.6fr) repeat(4,minmax(80px,1fr))',
                      gap: '12px',
                      alignItems: 'center',
                      padding: '11px 0',
                      borderTop: '1px solid var(--line)',
                      fontSize: '13px',
                    }}
                  >
                    <span style={{ color: 'var(--ink)' }}>{$t(r?.a)}</span>
                    <span>{$t(r?.b)}</span>
                    <span>{$t(r?.c)}</span>
                    <span>{$t(r?.d)}</span>
                    <span style={{ color: $s(r?.ec) }}>{$t(r?.e)}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
