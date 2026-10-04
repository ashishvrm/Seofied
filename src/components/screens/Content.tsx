// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function ContentScreen({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1280px' }}>
        <div
          style={{
            background: 'var(--card)',
            borderRadius: '28px',
            boxShadow: 'var(--shadow)',
            padding: '32px 36px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '24px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: '0', flex: '1 1 min(100%,480px)' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Content</span>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Briefs and drafts built from your opportunities</span>
            </div>
            <div style={{ font: '300 48px/1.04 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
              <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>2 briefs</em> are ready to write.
            </div>
            <div style={{ fontSize: '15px', color: 'var(--muted)', maxWidth: '620px' }}>
              Each one comes with an outline, the questions people ask AI assistants, and a score that tells you when it’s ready.
            </div>
          </div>
          <button
            className="ph-17lefk7"
            onClick={$v.newIdea}
            style={{
              height: '46px',
              padding: '0 20px',
              background: 'var(--ink)',
              border: '0',
              borderRadius: '999px',
              color: 'var(--onink)',
              font: '500 14px var(--sans)',
              cursor: 'pointer',
            }}
          >
            New piece +
          </button>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', padding: '0 4px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: 'var(--muted)', marginRight: '4px' }}>Topics</span>
            {$arr($v.topicChips).map((t: any, $index: number) => (
              <Fragment key={$index}>
                <button
                  onClick={t?.onClick}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    border: `1px solid ${$s(t?.border)}`,
                    background: $s(t?.bg),
                    color: $s(t?.color),
                    borderRadius: '999px',
                    padding: '5px 12px 5px 9px',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: $s(t?.c), boxShadow: '0 0 0 2px var(--card)' }}></span>
                  {$t(t?.t)}
                  <span style={{ opacity: '.7', fontSize: '11px' }}>{$t(t?.n)}</span>
                </button>
              </Fragment>
            ))}
            {$v.hasTopicFilter ? (
              <button
                onClick={$v.clearTopic}
                style={{ background: 'transparent', border: '0', color: 'var(--ink2)', font: '13px var(--sans)', cursor: 'pointer' }}
              >
                Clear ×
              </button>
            ) : null}
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {$arr($v.views).map((t: any, $index: number) => (
              <Fragment key={$index}>
                <button
                  onClick={t?.onClick}
                  style={{
                    border: `1px solid ${$s(t?.border)}`,
                    background: $s(t?.bg),
                    color: $s(t?.color),
                    borderRadius: '999px',
                    padding: '6px 14px',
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
        {$v.isBoard ? (
          <div style={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: 'minmax(230px,1fr)', gap: '12px', overflowX: 'auto', paddingBottom: '4px' }}>
            {$arr($v.ctBoard).map((col: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{
                    background: $s(col?.tint),
                    borderRadius: '22px',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    minHeight: '240px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 6px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--ink)' }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: $s(col?.color) }}></span>
                      {$t(col?.name)}
                    </span>
                    <span
                      style={{
                        minWidth: '22px',
                        height: '22px',
                        borderRadius: '999px',
                        background: 'var(--card)',
                        color: 'var(--ink)',
                        fontSize: '11px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 6px',
                      }}
                    >
                      {$t(col?.count)}
                    </span>
                  </div>
                  <div style={{ height: '3px', borderRadius: '999px', background: $s(col?.color), opacity: '.55', margin: '0 6px' }}></div>
                  {$arr(col?.items).map((it: any, $index: number) => (
                    <Fragment key={$index}>
                      <button
                        className="ph-16zq6ft"
                        onClick={it?.onClick}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                          textAlign: 'left',
                          background: 'var(--card)',
                          border: '0',
                          borderRadius: '16px',
                          boxShadow: 'var(--shadow)',
                          outline: `2px solid ${$s(it?.outline)}`,
                          outlineOffset: '-2px',
                          padding: '12px 14px 12px',
                          cursor: 'pointer',
                          fontFamily: 'var(--sans)',
                          color: 'var(--text)',
                        }}
                      >
                        <span
                          style={{
                            alignSelf: 'flex-start',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            borderRadius: '999px',
                            padding: '2px 9px 2px 7px',
                            fontSize: '11px',
                            background: $s(it?.tbg),
                            color: 'var(--ink)',
                          }}
                        >
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(it?.tc) }}></span>
                          {$t(it?.topic)}
                        </span>
                        <span style={{ fontSize: '14px', lineHeight: '1.3', color: 'var(--ink)' }}>{$t(it?.t)}</span>
                        <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{$t(it?.src)}</span>
                        <span
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '11px',
                            borderTop: '1px solid var(--line)',
                            paddingTop: '8px',
                          }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--muted)' }}>
                            <span
                              style={{
                                width: '22px',
                                height: '22px',
                                borderRadius: '50%',
                                background: 'var(--tint)',
                                color: 'var(--ink)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '10px',
                              }}
                            >
                              {$t(it?.owner)}
                            </span>
                            {$t(it?.due)}
                          </span>
                          {it?.hasScore ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--ink)' }}>
                              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: $s(it?.scC) }}></span>Score {$t(it?.score)}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    </Fragment>
                  ))}
                  {col?.empty ? (
                    <div
                      style={{
                        border: '1.5px dashed var(--line2)',
                        borderRadius: '16px',
                        padding: '18px',
                        textAlign: 'center',
                        fontSize: '12px',
                        color: 'var(--muted)',
                      }}
                    >
                      Nothing here
                    </div>
                  ) : null}
                </div>
              </Fragment>
            ))}
          </div>
        ) : null}
        {$v.isCal ? (
          <div
            style={{
              background: 'var(--card)',
              borderRadius: '24px',
              boxShadow: 'var(--shadow)',
              padding: '24px 28px',
              display: 'flex',
              flexDirection: 'column',
              minWidth: '0',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
              <span style={{ font: '300 24px var(--sans)', color: 'var(--ink)' }}>October 2026</span>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Due dates · colored by topic · click a piece to open it</span>
            </div>
            <div
              style={{ display: 'grid', gridTemplateColumns: 'repeat(7,minmax(0,1fr))', gap: '6px', fontSize: '11px', color: 'var(--muted)', padding: '0 4px' }}
            >
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>
            {$arr($v.calWeeks).map((w: any, $index: number) => (
              <Fragment key={$index}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,minmax(0,1fr))', gap: '6px' }}>
                  {$arr(w?.cells).map((c: any, $index: number) => (
                    <Fragment key={$index}>
                      <div
                        style={{
                          minHeight: '92px',
                          background: $s(c?.bg),
                          border: '1px solid var(--line)',
                          outline: `2px solid ${$s(c?.ring)}`,
                          outlineOffset: '-2px',
                          borderRadius: '14px',
                          padding: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                          minWidth: '0',
                        }}
                      >
                        <span style={{ fontSize: '12px', color: 'var(--ink)' }}>{$t(c?.d)}</span>
                        {$arr(c?.its).map((it: any, $index: number) => (
                          <Fragment key={$index}>
                            <button
                              onClick={it?.onClick}
                              style={{
                                textAlign: 'left',
                                border: '0',
                                borderRadius: '8px',
                                padding: '4px 7px',
                                background: $s(it?.bg),
                                color: 'var(--ink)',
                                font: '11px/1.25 var(--sans)',
                                cursor: 'pointer',
                                display: 'flex',
                                gap: '5px',
                                alignItems: 'flex-start',
                              }}
                            >
                              <span style={{ flex: 'none', width: '6px', height: '6px', marginTop: '4px', borderRadius: '50%', background: $s(it?.c) }}></span>
                              {$t(it?.t)}
                            </button>
                          </Fragment>
                        ))}
                      </div>
                    </Fragment>
                  ))}
                </div>
              </Fragment>
            ))}
          </div>
        ) : null}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
          <div
            style={{
              flex: '1.6 1 min(100%,520px)',
              minWidth: '0',
              background: 'var(--card)',
              borderRadius: '24px',
              boxShadow: 'var(--shadow)',
              padding: '28px 30px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>{$t($v.ct?.col)}</span>
              <span style={{ borderRadius: '999px', padding: '4px 12px', fontSize: '12px', background: 'var(--tint)', color: 'var(--ink)' }}>
                {$t($v.ct?.kw)} · {$t($v.ct?.vol)}/mo
              </span>
            </div>
            <div style={{ font: '300 32px/1.1 var(--sans)', letterSpacing: '-0.02em', color: 'var(--ink)' }}>{$t($v.ct?.t)}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))', gap: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Outline</div>
                {$arr($v.ct?.outline).map((o: any, $index: number) => (
                  <Fragment key={$index}>
                    <div style={{ display: 'grid', gridTemplateColumns: '24px 1fr', gap: '8px', fontSize: '14px', color: 'var(--ink)' }}>
                      <span style={{ color: 'var(--muted)' }}>H{$t(o?.n)}</span>
                      <span>{$t(o?.h)}</span>
                    </div>
                  </Fragment>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>What people ask AI assistants</div>
                {$arr($v.ct?.questions).map((q: any, $index: number) => (
                  <Fragment key={$index}>
                    <div style={{ background: 'var(--card2)', borderRadius: '14px', padding: '8px 12px', fontSize: '13px', color: 'var(--ink)' }}>
                      {$t(q?.q)}
                    </div>
                  </Fragment>
                ))}
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Aim for ~1,800 words · competitors average 2,400</div>
              </div>
            </div>
            {$v.ct?.drafted ? (
              <div style={{ borderTop: '1px solid var(--line)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Draft</div>
                <div
                  style={{
                    fontSize: '15px',
                    lineHeight: '1.7',
                    color: 'var(--text)',
                    whiteSpace: 'pre-wrap',
                    background: 'var(--card2)',
                    borderRadius: '18px',
                    padding: '18px 20px',
                  }}
                >
                  {$t($v.ct?.draft)}
                </div>
              </div>
            ) : null}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                className="ph-17t2asy"
                onClick={$v.openEditor}
                style={{
                  height: '42px',
                  padding: '0 18px',
                  background: 'var(--card)',
                  border: '1px solid var(--line2)',
                  borderRadius: '999px',
                  color: 'var(--ink)',
                  font: '14px var(--sans)',
                  cursor: 'pointer',
                }}
              >
                Open editor
              </button>
              {$v.ct?.notDrafted ? (
                <button
                  className="ph-17lefk7"
                  onClick={$v.genDraft}
                  style={{
                    height: '42px',
                    padding: '0 18px',
                    background: 'var(--ink)',
                    border: '0',
                    borderRadius: '999px',
                    color: 'var(--onink)',
                    font: '500 14px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  Write the first draft
                </button>
              ) : null}
              {$v.ct?.canNext ? (
                <button
                  onClick={$v.ctNext}
                  style={{
                    height: '42px',
                    padding: '0 18px',
                    background: 'var(--card)',
                    border: '1px solid var(--line2)',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    font: '14px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  {$t($v.ct?.nextLabel)} →
                </button>
              ) : null}
            </div>
          </div>
          <div
            style={{
              flex: '1 1 min(100%,300px)',
              minWidth: '0',
              background: 'var(--card)',
              borderRadius: '24px',
              boxShadow: 'var(--shadow)',
              padding: '24px 26px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ position: 'relative', width: '96px', height: '96px', flex: 'none' }}>
                <svg viewBox="0 0 100 100" style={{ width: '96px', height: '96px', transform: 'rotate(-90deg)' }}>
                  <circle cx="50" cy="50" r="40" fill="none" stroke="var(--tint)" strokeWidth="8"></circle>
                  <circle cx="50" cy="50" r="40" fill="none" stroke="var(--ink)" strokeWidth="8" strokeLinecap="round" strokeDasharray={$v.ct?.dash}></circle>
                </svg>
                <div
                  style={{
                    position: 'absolute',
                    inset: '0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    font: '300 28px var(--sans)',
                    color: 'var(--ink)',
                  }}
                >
                  {$t($v.ct?.score)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '15px', color: 'var(--ink)' }}>Ready score</div>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>85+ is ready to publish. Updates as you write.</div>
              </div>
            </div>
            {$arr($v.checks).map((c: any, $index: number) => (
              <Fragment key={$index}>
                <div style={{ display: 'grid', gridTemplateColumns: '22px 1fr', gap: '10px', alignItems: 'center', fontSize: '13px', color: 'var(--text)' }}>
                  <span
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      border: `1.5px solid ${$s(c?.border)}`,
                      background: $s(c?.bg),
                      color: 'var(--onink)',
                      fontSize: '11px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {$t(c?.mark)}
                  </span>
                  <span>{$t(c?.t)}</span>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
