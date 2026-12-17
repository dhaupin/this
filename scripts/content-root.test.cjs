#!/usr/bin/env node
// Test vectors for the registry identity. The point of these is the property, not
// the hash: a root that moves when local/ changes is a root nobody can claim.
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');
const { contentRoot } = require('./content-root.cjs');

const mk = () => fs.mkdtempSync(path.join(os.tmpdir(), 'this-root-'));
const put = (dir, rel, body) => {
  const p = path.join(dir, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, typeof body === 'string' ? body : JSON.stringify(body, null, 2));
};
const rec = (kind, subject, sha) => ({ id: `sha256:${sha}:${kind}`, kind, subject,
  producer: 'test', at: '2026-12-05T00:00:00Z', payload: { sha256: sha, location: 'x' } });
const manifest = { spec: '3.0.0', kinds: { brain: { purpose: 'x', schema: 'kinds/brain.schema.json' } } };

// 1. local/ and util/ do not move the root
const a = mk();
put(a, 'this.json', manifest);
put(a, 'private/keystone/brain/keystone.json', rec('brain', 'keystone', 'aaa'));
const base = contentRoot(a);
put(a, 'local/keystone/brain/scratch.json', rec('brain', 'scratch', 'zzz'));
put(a, 'util/tmp.json', { kind: 'brain', subject: 'tmp', payload: { sha256: 'q' } });
assert.strictEqual(contentRoot(a), base, 'local/ and util/ must not change the root');

// 2. a record changes it
put(a, 'private/keystone/brain/second.json', rec('brain', 'second', 'bbb'));
assert.notStrictEqual(contentRoot(a), base, 'adding a record must change the root');

// 3. identical triples dedupe, order does not matter
const b = mk();
put(b, 'this.json', manifest);
put(b, 'private/keystone/brain/keystone.json', rec('brain', 'keystone', 'aaa'));
put(b, 'private/other/brain/copy.json', rec('brain', 'keystone', 'aaa'));
const c = mk();
put(c, 'this.json', manifest);
put(c, 'private/keystone/brain/keystone.json', rec('brain', 'keystone', 'aaa'));
assert.strictEqual(contentRoot(b), contentRoot(c), 'duplicate triples must dedupe');

// 4. same bytes under two kinds are two records
const d = mk();
put(d, 'this.json', manifest);
put(d, 'private/k/brain/one.json', rec('brain', 'one', 'aaa'));
put(d, 'private/k/receipt/one.json', rec('receipt', 'one', 'aaa'));
assert.notStrictEqual(contentRoot(d), contentRoot(c), 'kind is part of identity');

for (const dir of [a, b, c, d]) fs.rmSync(dir, { recursive: true, force: true });
console.log('CONTENT ROOT TEST: PASS (4 vectors: local excluded, record changes root, dedupe, kind-scoped)');
