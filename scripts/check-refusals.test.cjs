#!/usr/bin/env node
// The guard must bite. Each case writes a tiny spec and asserts the exit code.
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');

const checker = path.join(__dirname, 'check-refusals.cjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refusals-'));
const write = (name, body) => {
  const p = path.join(dir, name);
  fs.writeFileSync(p, body);
  return p;
};
const run = (file) => {
  try {
    execFileSync(process.execPath, [checker, file], { stdio: 'pipe' });
    return 0;
  } catch (e) {
    return e.status;
  }
};

const clean = write('clean.md', [
  '# x', '', '## 18. Refusals', '', '| code | when |', '| --- | --- |',
  '| `this_alpha` | always |', '', '## 19. Other', '', 'Body uses `this_alpha` once.',
].join('\n'));
assert.strictEqual(run(clean), 0, 'clean spec must pass');

const unindexed = write('unindexed.md', [
  '# x', '', '## 18. Refusals', '', '| code | when |', '| --- | --- |',
  '| `this_alpha` | always |', '', '## 19. Other', '', 'Body throws `this_beta`.',
].join('\n'));
assert.strictEqual(run(unindexed), 1, 'unindexed code must fail');

const dupe = write('dupe.md', [
  '# x', '', '## 18. Refusals', '', '| code | when |', '| --- | --- |',
  '| `this_alpha` | once |', '| `this_alpha` | twice |', '', '## 19. Other', '', 'Body uses `this_alpha`.',
].join('\n'));
assert.strictEqual(run(dupe), 1, 'duplicate row must fail');

const noTable = write('notable.md', ['# x', '', '## 1. Other', '', 'nothing'].join('\n'));
assert.strictEqual(run(noTable), 1, 'missing refusal section must fail');

fs.rmSync(dir, { recursive: true, force: true });
console.log('REFUSALS TEST: PASS (4 cases, 2 must-fail)');
