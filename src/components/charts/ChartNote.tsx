/** The one-line "what this chart means" explanation shown under a chart. */
export function ChartNote({ note }: { note?: string }) {
  if (!note) return null;
  return (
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
          font: 'italic 14px/1 var(--serif,Georgia)',
        }}
      >
        s
      </span>
      <span>{note}</span>
    </div>
  );
}
