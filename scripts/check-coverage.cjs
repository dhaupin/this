#!/usr/bin/env node
// Every indexed refusal must appear exactly once in REFUSALS.md, with a valid
// status, and an `implemented` row must name a script that exists. A coverage
// table that drifts from the index is worse than none: it claims work is done.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const specPath = process.argv[2] || path.join(root, 'SPEC.md');
const covPath = process.argv[3] || path.join(root, 'REFUSALS.md');
const spec = fs.readFileSync(specPath, 'utf8');
const section = spec.match(/^## \d+\. Refusals\n([\s\S]*?)(?=^## )/m);
if (!section) { console.error('COVERAGE: FAIL - no refusal section'); process.exit(1); }
const indexed = [...section[1].matchAll(/^\| `(this_[a-z_]+)` \|/gm)].map((m) => m[1]);
const cov = fs.readFileSync(covPath, 'utf8');
const rows = [...cov.matchAll(/^\| `(this_[a-z_]+)` \| ([a-z]+) \| ([^|]+) \|/gm)]
  .map((m) => ({ code: m[1], status: m[2].trim(), where: m[3].trim() }));
const problems = [];
const seen = new Map();
for (const r of rows) {
  if (seen.has(r.code)) problems.push(`duplicate row: ${r.code}`);
  seen.set(r.code, r);
  if (!['implemented', 'adopter'].includes(r.status)) problems.push(`bad status for ${r.code}: ${r.status}`);
  if (r.status === 'implemented') {
    const files = [...r.where.matchAll(/(scripts\/[a-z-]+\.cjs)/g)].map((m) => m[1]);
    if (!files.length) problems.push(`${r.code} is implemented but names no script`);
    for (const f of files) if (!fs.existsSync(path.join(root, f))) problems.push(`${r.code} names a missing script: ${f}`);
  }
}
for (const c of indexed) if (!seen.has(c)) problems.push(`indexed but not covered: ${c}`);
for (const r of rows) if (!indexed.includes(r.code)) problems.push(`covered but not indexed: ${r.code}`);
if (problems.length) {
  console.error('COVERAGE: FAIL');
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}
const impl = rows.filter((r) => r.status === 'implemented').length;
console.log(`COVERAGE: PASS (${rows.length} codes: ${impl} implemented, ${rows.length - impl} adopter-enforced)`);
