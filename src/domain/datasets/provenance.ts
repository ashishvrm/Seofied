/** Where a block of numbers on screen comes from, and whether it's real yet. */
export type ProvenanceState = 'live' | 'sample' | 'missing';

export type ProvenanceItem = {
  /** What the numbers are ("Page list & visits"). */
  label: string;
  /** Where they come from ("Google Analytics 4 · landing pages"). */
  source: string;
  state: ProvenanceState;
  /** When the source last synced, for live data. */
  refreshedAt?: string | null;
};

/** Seeded and dev-loaded datasets are stored with source "sample"; anything else came from a real sync. */
export function snapshotState(snapshot: { source: string } | null | undefined): ProvenanceState {
  if (!snapshot) return 'missing';
  return snapshot.source === 'sample' ? 'sample' : 'live';
}
