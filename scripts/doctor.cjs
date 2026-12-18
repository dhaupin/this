#!/usr/bin/env node
// Section 18.1: the doctor reports, it never repairs. Exit 0 = zero refusals,
// 1 = refusals found, 2 = the tree could not be read (not a conformance result).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const STATES = ['public', 'staging', 'private', 'local'];
const ALLOWED = new Set(['spec', 'states', 'kinds', 'dialects', 'taxonomy', 'forges', 'roles', 'shards', 'registry']);
const RECORD_FIELDS = ['id', 'kind', 'subject', 'producer', 'at', 'payload'];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.json')) out.push(p);
  }
  return out;
}

function doctor(root) {
  const found = [];
  const add = (code, where, detail) => found.push({ code, where, detail });
  const manifestPath = path.join(root, 'this.json');
  if (!fs.existsSync(manifestPath)) {
    add('this_schema_invalid', 'this.json', 'manifest missing');
    return { found, fatal: true };
  }
  let m;
  try { m = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); }
  catch (e) { add('this_schema_invalid', 'this.json', 'unparseable: ' + e.message); return { found, fatal: true }; }

  for (const k of Object.keys(m)) if (!ALLOWED.has(k)) add('this_schema_invalid', 'this.json', `unknown field: ${k}`);
  if (typeof m.spec !== 'string') add('this_schema_invalid', 'this.json', 'spec is required');
  if (!m.kinds || typeof m.kinds !== 'object' || !Object.keys(m.kinds).length) add('this_schema_invalid', 'this.json', 'kinds is required');
  if (m.states && (!Array.isArray(m.states) || m.states.some((s) => !STATES.includes(s)))) add('this_schema_invalid', 'this.json', 'states must be a subset of the four states');

  const kinds = m.kinds || {};
  for (const [name, def] of Object.entries(kinds)) {
    if (!def || typeof def !== 'object') { add('this_schema_invalid', `this.json#kinds.${name}`, 'kind must be an object'); continue; }
    if (typeof def.purpose !== 'string' || !def.purpose.trim()) add('this_schema_invalid', `this.json#kinds.${name}`, 'purpose is required');
    if (typeof def.schema !== 'string') { add('this_schema_invalid', `this.json#kinds.${name}`, 'schema is required'); continue; }
    const candidates = [path.join(root, def.schema), path.join(root, '..', def.schema)];
    if (!candidates.some((p) => fs.existsSync(p))) add('this_schema_invalid', `this.json#kinds.${name}`, `schema not found: ${def.schema}`);
  }
  if (!kinds.tombstone) add('this_kind_undeclared', 'this.json#kinds', 'the reserved kind tombstone must be declared');

  const RESERVED = new Set([...STATES, 'boot', 'snapshots', 'util', 'main', 'this']);
  for (const id of Object.keys(m.dialects || {})) {
    if (RESERVED.has(id)) add('this_dialect_reserved', `this.json#dialects.${id}`, 'a dialect id may not take a reserved word');
  }
  const roles = new Set(Object.keys(m.roles || {}));

  // Aliases: a symlink or a `.this-alias` pointer, read-only by default.
  // Depth is one - a target that is itself an alias is a configuration problem,
  // not a feature - and a target that does not resolve is not "empty".
  for (const st of STATES) {
    const dir = path.join(root, st);
    if (!fs.existsSync(dir)) continue;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      const rel = path.relative(root, p).split(path.sep).join('/');
      if (e.isSymbolicLink()) {
        if (!fs.existsSync(p)) { add('this_node_unresolved', rel, 'alias target does not exist'); continue; }
        const real = fs.realpathSync(p);
        if (fs.lstatSync(real).isSymbolicLink()) add('this_alias_cycle', rel, 'alias target is itself an alias');
        continue;
      }
      if (!e.name.endsWith('.this-alias')) continue;
      let a;
      try { a = JSON.parse(fs.readFileSync(p, 'utf8')); }
      catch (err) { add('this_schema_invalid', rel, 'unparseable alias: ' + err.message); continue; }
      if (typeof a.target !== 'string' || !a.target) { add('this_schema_invalid', rel, 'alias target is required'); continue; }
      if (a.mode && !['read-only', 'read-write'].includes(a.mode)) add('this_schema_invalid', rel, `alias mode must be read-only or read-write, got ${a.mode}`);
      if (a.target.endsWith('.this-alias')) add('this_alias_cycle', rel, 'alias target is itself an alias');
      const target = path.resolve(path.dirname(p), a.target);
      if (!fs.existsSync(target)) add('this_node_unresolved', rel, `alias target does not exist: ${a.target}`);
    }
  }

  const ids = new Map();
  const idState = new Map();
  const refs = [];
  for (const st of STATES) {
    const dir = path.join(root, st);
    if (!fs.existsSync(dir)) continue;
    for (const file of walk(dir)) {
      const rel = path.relative(root, file).split(path.sep).join('/');
      let r;
      try { r = JSON.parse(fs.readFileSync(file, 'utf8')); }
      catch (e) { add('this_schema_invalid', rel, 'unparseable: ' + e.message); continue; }
      if (rel.endsWith('/snapshot.json')) {
        for (const f of ['kind', 'subject', 'capturedFrom']) if (!r[f]) add('this_schema_invalid', rel, `snapshot.json missing ${f}`);
        if (!r.payload || !r.payload.sha256) add('this_schema_invalid', rel, 'snapshot.json missing payload.sha256');
      }
      if (!r.kind) { add('this_schema_invalid', rel, 'not a record: no kind'); continue; }
      for (const f of RECORD_FIELDS) if (!r[f]) add('this_schema_invalid', rel, `missing ${f}`);
      if (!kinds[r.kind]) add('this_kind_undeclared', rel, `kind not declared: ${r.kind}`);
      if (r.meta && r.kind === 'grant') {
        if (r.meta.revoked === true) add('this_grant_revoked', rel, 'grant is revoked');
        if (r.meta.expires && Date.parse(r.meta.expires) < Date.now()) add('this_grant_expired', rel, `grant expired at ${r.meta.expires}`);
        if (r.meta.role && roles.size && !roles.has(r.meta.role)) add('this_role_unknown', rel, `role not declared: ${r.meta.role}`);
      }
      if (r.meta && r.kind === 'escalation' && r.meta.expires && Date.parse(r.meta.expires) < Date.now()) {
        add('this_escalation_expired', rel, `escalation expired at ${r.meta.expires}`);
      }
      if (r.payload && r.payload.sha256) {
        const expected = `sha256:${r.payload.sha256}:${r.kind}`;
        if (r.id !== expected) add('this_schema_invalid', rel, `id does not match payload and kind (expected ${expected})`);
        if (ids.has(r.id)) add('this_duplicate_id', rel, `id already used by ${ids.get(r.id)}`);
        else { ids.set(r.id, rel); idState.set(r.id, st); }
        if (r.payload.location) {
          const loc = path.join(root, r.payload.location);
          if (!fs.existsSync(loc)) add('this_payload_missing', rel, `payload not found: ${r.payload.location}`);
          else if (sha(fs.readFileSync(loc)) !== r.payload.sha256) add('this_stale', rel, 'payload no longer matches payload.sha256');
        }
      }
      for (const ref of r.refs || []) refs.push({ rel, id: ref.id, state: st });
    }
  }
  for (const { rel, id, state } of refs) {
    if (!id) continue;
    if (!ids.has(id)) { add('this_ref_unresolved', rel, `ref target not found: ${id}`); continue; }
    if (idState.get(id) === 'staging' && state !== 'staging') {
      add('this_ref_staging', rel, `blessed record references staging: ${id}`);
    }
  }

  found.sort((a, b) => (a.code + a.where).localeCompare(b.code + b.where));
  return { found, fatal: false };
}

if (require.main === module) {
  const root = process.argv[2] || path.join(__dirname, '..', '.this');
  const json = process.argv.includes('--json');
  let out;
  try { out = doctor(root); }
  catch (e) { console.error('DOCTOR: cannot read tree - ' + e.message); process.exit(2); }
  if (json) console.log(JSON.stringify(out.found, null, 2));
  else for (const r of out.found) console.log(`${r.code} ${r.where} - ${r.detail}`);
  if (out.found.length === 0) console.log(`DOCTOR: PASS (0 refusals) ${root}`);
  else console.log(`DOCTOR: ${out.found.length} refusal(s)`);
  process.exit(out.fatal ? 2 : out.found.length ? 1 : 0);
}

module.exports = { doctor };
