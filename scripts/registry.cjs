#!/usr/bin/env node
// Section 15: identity is derived, names are claimed. A claim maps @scope/name to
// this:sha256:<content root>; the registry is an ordered, hash-chained claim list
// the spec never hosts. First claim wins within a registry.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { contentRoot } = require('./content-root.cjs');

const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const NAME = /^@[a-z0-9][a-z0-9._-]{0,63}\/[a-z0-9][a-z0-9._-]{0,63}$/;
const PROOFS = ['repo', 'signed', 'hosted', 'none'];
const fail = (code, detail) => { const e = new Error(detail); e.code = code; throw e; };

function load(dir) {
  const p = path.join(dir, 'index.json');
  if (!fs.existsSync(p)) return { entries: [], accepts: PROOFS.slice() };
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}
function chain(dir) {
  const p = path.join(dir, 'chain.json');
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : [];
}
const entryHash = (e) => sha(JSON.stringify([e.seq, e.prev, e.name, e.identity, e.claim, e.at]));

function claim(root, name, proof, opts = {}) {
  if (!NAME.test(name)) fail('this_name_invalid', `bad name: ${name}`);
  const regDir = path.join(root, 'registry');
  const index = load(regDir);
  if (!Array.isArray(index.accepts) || !index.accepts.length) index.accepts = PROOFS.slice();
  const [kind, ...rest] = String(proof).split(':');
  const ref = rest.join(':');
  if (!PROOFS.includes(kind) || !index.accepts.includes(kind)) fail('this_claim_unproven', `proof kind not accepted: ${kind}`);
  if (kind !== 'none' && !ref) fail('this_claim_unproven', `proof ${kind} needs a ref`);

  const prior = index.entries.filter((e) => e.name === name);
  const last = prior[prior.length - 1];
  if (last && !opts.supersede) fail('this_name_taken', `${name} already claimed by ${last.claim}`);
  if (last && opts.supersede !== last.claim) fail('this_claim_cycle', `supersede must name the current claim ${last.claim}`);

  const identity = contentRoot(root);
  const at = new Date().toISOString();
  const body = { kind: 'claim', subject: name, producer: 'this-core 3.0.0', at,
    meta: { identity, claimant: opts.claimant || 'unknown',
            proof: { kind, ref: ref || null }, supersedes: last ? last.claim : null } };
  const payloadSha = sha(JSON.stringify(body));
  const record = { id: `sha256:${payloadSha}:claim`, ...body,
    payload: { sha256: payloadSha, location: null } };
  const [, scope, short] = name.match(/^@([^/]+)\/(.+)$/);
  const claimPath = path.join(root, 'private', 'claims', scope, `${short}.json`);
  fs.mkdirSync(path.dirname(claimPath), { recursive: true });
  record.payload.location = path.relative(root, claimPath).split(path.sep).join('/');
  fs.writeFileSync(claimPath, JSON.stringify(record, null, 2) + '\n');

  const seq = index.entries.length + 1;
  const prev = seq > 1 ? chain(regDir)[seq - 2].hash : null;
  const entry = { seq, prev, name, identity, claim: record.id, at };
  const full = { ...entry, hash: entryHash(entry) };
  index.entries.push({ name, identity, claim: record.id, at, seq });
  fs.mkdirSync(regDir, { recursive: true });
  fs.writeFileSync(path.join(regDir, 'index.json'), JSON.stringify(index, null, 2) + '\n');
  const ch = chain(regDir); ch.push(full);
  fs.writeFileSync(path.join(regDir, 'chain.json'), JSON.stringify(ch, null, 2) + '\n');
  return { name, identity, claim: record.id, seq, path: record.payload.location };
}

function resolve(root, name) {
  if (!NAME.test(name)) fail('this_name_invalid', `bad name: ${name}`);
  const index = load(path.join(root, 'registry'));
  const hits = index.entries.filter((e) => e.name === name);
  if (!hits.length) fail('this_registry_unreachable', `no claim for ${name}`);
  return hits[hits.length - 1];
}

function verify(root) {
  const dir = path.join(root, 'registry');
  const ch = chain(dir);
  let prev = null;
  for (let i = 0; i < ch.length; i++) {
    const e = ch[i];
    if (e.seq !== i + 1) fail('this_schema_invalid', `chain seq out of order at ${i + 1}`);
    if (e.prev !== prev) fail('this_schema_invalid', `chain broken at seq ${e.seq}`);
    if (entryHash(e) !== e.hash) fail('this_schema_invalid', `chain hash mismatch at seq ${e.seq}`);
    prev = e.hash;
  }
  return { entries: ch.length, ok: true };
}

if (require.main === module) {
  const [verb, a, b, c] = process.argv.slice(2);
  const opt = (n) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : undefined; };
  try {
    if (verb === 'claim') console.log(JSON.stringify(claim(a, b, c, { supersede: opt('--supersede'), claimant: opt('--claimant') }), null, 2));
    else if (verb === 'resolve') console.log(JSON.stringify(resolve(a, b), null, 2));
    else if (verb === 'verify') console.log(JSON.stringify(verify(a), null, 2));
    else { console.error('usage: registry.cjs claim|resolve|verify ...'); process.exit(2); }
  } catch (e) { console.error(`${e.code || 'this_schema_invalid'} ${e.message}`); process.exit(1); }
}

module.exports = { claim, resolve, verify };
