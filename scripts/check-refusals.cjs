#!/usr/bin/env node
// Every refusal code must exist in the index before it is thrown, and the index
// must not carry duplicates. A code used in prose but absent from the table is a
// refusal nobody can look up; a duplicate row is two definitions of one rule.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const specPath = process.argv[2] || path.join(root, 'SPEC.md');
const extra = process.argv.slice(3);
const spec = fs.readFileSync(specPath, 'utf8');

const section = spec.match(/^## \d+\. Refusals\n([\s\S]*?)(?=^## )/m);
if (!section) {
  console.error('REFUSALS: FAIL - no "## <n>. Refusals" section found');
  process.exit(1);
}
const table = section[1];
const indexed = [...table.matchAll(/^\| `(this_[a-z_]+)` \|/gm)].map((m) => m[1]);
const dupes = [...new Set(indexed.filter((c, i) => indexed.indexOf(c) !== i))];

const sources = [spec.replace(table, '')];
for (const f of extra) sources.push(fs.readFileSync(f, 'utf8'));
for (const dir of ['kinds']) {
  const p = path.join(root, dir);
  if (fs.existsSync(p)) {
    for (const f of fs.readdirSync(p)) sources.push(fs.readFileSync(path.join(p, f), 'utf8'));
  }
}

const used = new Set();
for (const src of sources) for (const m of src.matchAll(/\bthis_[a-z_]+\b/g)) used.add(m[0]);

const unindexed = [...used].filter((c) => !indexed.includes(c)).sort();
const unused = indexed.filter((c) => !used.has(c)).sort();

const problems = [];
if (dupes.length) problems.push(`duplicate rows: ${dupes.join(', ')}`);
if (unindexed.length) problems.push(`used but not indexed: ${unindexed.join(', ')}`);

if (problems.length) {
  console.error('REFUSALS: FAIL');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`REFUSALS: PASS (${indexed.length} indexed, ${used.size} referenced${unused.length ? `, ${unused.length} declared-not-yet-used: ${unused.join(', ')}` : ''})`);
