#!/usr/bin/env node
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');
const checker = path.join(__dirname, 'check-coverage.cjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cov-'));
const spec = (codes) => ['# x', '', '## 18. Refusals', '', '| code | when |', '| --- | --- |',
  ...codes.map((c) => `| \`${c}\` | x |`), '', '## 19. Other', ''].join('\n');
const cov = (rows) => ['# Refusals', '', '| code | status | where | why |', '| --- | --- | --- | --- |',
  ...rows.map(([c, s, w]) => `| \`${c}\` | ${s} | ${w} | x |`)].join('\n');
const write = (n, b) => { const p = path.join(dir, n); fs.writeFileSync(p, b); return p; };
const run = (s, c) => { try { execFileSync(process.execPath, [checker, s, c], { stdio: 'pipe' }); return 0; } catch (e) { return e.status; } };
const s = write('s.md', spec(['this_alpha', 'this_beta']));
assert.strictEqual(run(s, write('ok.md', cov([['this_alpha', 'implemented', 'scripts/doctor.cjs'], ['this_beta', 'adopter', 'a gate']]))), 0, 'complete table must pass');
assert.strictEqual(run(s, write('missing.md', cov([['this_alpha', 'implemented', 'scripts/doctor.cjs']]))), 1, 'missing code must fail');
assert.strictEqual(run(s, write('extra.md', cov([['this_alpha', 'implemented', 'scripts/doctor.cjs'], ['this_beta', 'adopter', 'gate'], ['this_gamma', 'adopter', 'gate']]))), 1, 'invented code must fail');
assert.strictEqual(run(s, write('status.md', cov([['this_alpha', 'maybe', 'scripts/doctor.cjs'], ['this_beta', 'adopter', 'gate']]))), 1, 'bad status must fail');
assert.strictEqual(run(s, write('ghost.md', cov([['this_alpha', 'implemented', 'scripts/nope.cjs'], ['this_beta', 'adopter', 'gate']]))), 1, 'missing script must fail');
fs.rmSync(dir, { recursive: true, force: true });
console.log('COVERAGE TEST: PASS (5 cases: complete, missing, invented, bad status, missing script)');
