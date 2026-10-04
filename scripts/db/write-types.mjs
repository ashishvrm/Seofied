// Writes src/lib/supabase/database.types.ts from the saved output of Supabase's
// "generate TypeScript types" call. Accepts either the raw { "types": "..." } JSON or the
// MCP tool-result wrapper ([{ "type": "text", "text": "{\"types\": ...}" }]).
//
//   node scripts/db/write-types.mjs <saved-output.json>
import { readFileSync, writeFileSync } from 'node:fs';
import prettier from 'prettier';

const [, , inputPath] = process.argv;
if (!inputPath) {
  console.error('Usage: node scripts/db/write-types.mjs <saved-output.json>');
  process.exit(1);
}

function extractTypes(raw) {
  const parsed = JSON.parse(raw);
  if (typeof parsed.types === 'string') return parsed.types;
  const textBlock = Array.isArray(parsed) ? parsed.find((block) => block.type === 'text') : null;
  if (textBlock) return extractTypes(textBlock.text);
  throw new Error('No "types" field found in ' + inputPath);
}

const header = '// Generated from the Supabase schema by scripts/db/write-types.mjs. Do not edit by hand.\n\n';
const target = new URL('../../src/lib/supabase/database.types.ts', import.meta.url);
const options = (await prettier.resolveConfig(target.pathname)) ?? {};
writeFileSync(target, await prettier.format(header + extractTypes(readFileSync(inputPath, 'utf8')), { ...options, parser: 'typescript' }));
console.log('Wrote', target.pathname);
