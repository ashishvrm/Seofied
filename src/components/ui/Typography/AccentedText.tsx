import { Accent } from './Typography';

/** Renders a sentence whose middle phrase gets the italic serif accent. */
export function AccentedText({ before, accent, after }: { before: string; accent: string; after: string }) {
  return (
    <>
      {before}
      {accent ? <Accent>{accent}</Accent> : null}
      {after}
    </>
  );
}
