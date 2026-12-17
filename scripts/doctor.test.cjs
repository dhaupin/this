#!/usr/bin/env node
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert');
const doctor = path.join(__dirname, 'doctor.cjs');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const run = (dir) => { try { execFileSync(process.execPath, [doctor, dir], { stdio: 'pipe' }); return 0; } catch (e) { return e.status; } };
const mk = () => fs.mkdtempSync(path.join(os.tmpdir(), 'doctor-'));
const put = (d, rel, b) => { const p = path.join(d, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, b); };
const manifest = (extra = {}) => JSON.stringify({ spec: '3.0.0',
  kinds: { brain: { purpose: 'a brain', schema: 'kinds/brain.schema.json' },
           tombstone: { purpose: 'a deletion', schema: 'kinds/tombstone.schema.json' } }, ...extra });
const record = (kind, subject, payloadSha) => JSON.stringify({ id: `sha256:${payloadSha}:${kind}`,
  kind, subject, producer: 'test', at: '2026-12-05T00:00:00Z',
  payload: { sha256: payloadSha, location: `private/k/${subject}.bin` } });

const clean = mk();
put(clean, 'this.json', manifest());
put(clean, 'kinds/brain.schema.json', '{}'); put(clean, 'kinds/tombstone.schema.json', '{}');
put(clean, 'private/k/brain/one.json', record('brain', 'one', sha('payload')));
put(clean, 'private/k/one.bin', 'payload');
assert.strictEqual(run(clean), 0, 'clean tree must pass');

const stale = mk();
put(stale, 'this.json', manifest());
put(stale, 'kinds/brain.schema.json', '{}'); put(stale, 'kinds/tombstone.schema.json', '{}');
put(stale, 'private/k/brain/one.json', record('brain', 'one', sha('payload')));
put(stale, 'private/k/one.bin', 'edited');
assert.strictEqual(run(stale), 1, 'drifted payload must fail');

const undeclared = mk();
put(undeclared, 'this.json', manifest());
put(undeclared, 'kinds/brain.schema.json', '{}'); put(undeclared, 'kinds/tombstone.schema.json', '{}');
put(undeclared, 'private/k/release/x.json', record('release', 'x', sha('p')));
put(undeclared, 'private/k/x.bin', 'p');
assert.strictEqual(run(undeclared), 1, 'undeclared kind must fail');

const missingSchema = mk();
put(missingSchema, 'this.json', manifest());
assert.strictEqual(run(missingSchema), 1, 'missing schema file must fail');

assert.strictEqual(run(path.join(os.tmpdir(), 'no-such-tree-' + Date.now())), 2, 'unreadable tree must exit 2');


const aliasOk = mk();
put(aliasOk, 'this.json', manifest());
put(aliasOk, 'kinds/brain.schema.json', '{}'); put(aliasOk, 'kinds/tombstone.schema.json', '{}');
put(aliasOk, 'models/keystone/identity.md', '# brain');
put(aliasOk, 'private/keystone.this-alias', JSON.stringify({ target: '../../models/keystone', mode: 'read-only' }));
assert.strictEqual(run(aliasOk), 0, 'a resolving read-only alias must pass');

const aliasMissing = mk();
put(aliasMissing, 'this.json', manifest());
put(aliasMissing, 'kinds/brain.schema.json', '{}'); put(aliasMissing, 'kinds/tombstone.schema.json', '{}');
put(aliasMissing, 'private/keystone.this-alias', JSON.stringify({ target: '../../models/nope' }));
assert.strictEqual(run(aliasMissing), 1, 'an alias to a missing target must fail');

const aliasChain = mk();
put(aliasChain, 'this.json', manifest());
put(aliasChain, 'kinds/brain.schema.json', '{}'); put(aliasChain, 'kinds/tombstone.schema.json', '{}');
put(aliasChain, 'models/keystone/identity.md', '# brain');
put(aliasChain, 'models/other.this-alias', JSON.stringify({ target: './keystone' }));
put(aliasChain, 'private/keystone.this-alias', JSON.stringify({ target: '../../models/other.this-alias' }));
assert.strictEqual(run(aliasChain), 1, 'an alias to an alias must fail');

for (const d of [clean, stale, undeclared, missingSchema, aliasOk, aliasMissing, aliasChain]) fs.rmSync(d, { recursive: true, force: true });
console.log('DOCTOR TEST: PASS (8 cases: clean, stale, undeclared, missing schema, unreadable=2, alias ok, alias missing, alias chain)');
