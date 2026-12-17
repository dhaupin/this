#!/usr/bin/env node
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');
const reg = path.join(__dirname, 'registry.cjs');
const run = (args) => { try { return { code: 0, out: execFileSync(process.execPath, [reg, ...args], { stdio: 'pipe' }).toString() }; } catch (e) { return { code: e.status, out: (e.stderr || '').toString() }; } };
const tree = () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'reg-'));
  fs.writeFileSync(path.join(d, 'this.json'), JSON.stringify({ spec: '3.0.0', kinds: { tombstone: { purpose: 'x', schema: 'k.json' } } }));
  fs.writeFileSync(path.join(d, 'k.json'), '{}');
  return d;
};
const a = tree();
const first = run(['claim', a, '@dhaupin/keystone', 'repo:dhaupin/.this@main', '--claimant', 'dhaupin']);
assert.strictEqual(first.code, 0, 'first claim must succeed');
const ident = JSON.parse(first.out).identity;
assert.match(ident, /^this:sha256:[a-f0-9]{64}$/, 'identity must be a content root');

assert.strictEqual(run(['claim', a, '@dhaupin/keystone', 'repo:x@main']).code, 1, 'second claim must be refused');
assert.strictEqual(run(['claim', a, '@Dhaupin/Keystone', 'repo:x@main']).code, 1, 'bad name must be refused');
assert.strictEqual(run(['claim', a, '@dhaupin/other', 'carrier-pigeon:x']).code, 1, 'unknown proof kind must be refused');
assert.strictEqual(run(['resolve', a, '@dhaupin/keystone']).code, 0, 'resolve must find the claim');
assert.strictEqual(JSON.parse(run(['verify', a]).out).entries, 1, 'chain must verify');

const firstClaim = JSON.parse(first.out).claim;
const sup = run(['claim', a, '@dhaupin/keystone', 'repo:dhaupin/.this@staging', '--supersede', firstClaim]);
assert.strictEqual(sup.code, 0, 'supersede must succeed');
assert.strictEqual(JSON.parse(run(['verify', a]).out).entries, 2, 'chain grows by one');
const chFile = path.join(a, 'registry', 'chain.json');
const ch = JSON.parse(fs.readFileSync(chFile, 'utf8'));
ch[0].identity = 'this:sha256:' + '0'.repeat(64);
fs.writeFileSync(chFile, JSON.stringify(ch, null, 2));
assert.strictEqual(run(['verify', a]).code, 1, 'a tampered chain must fail');

fs.rmSync(a, { recursive: true, force: true });
console.log('REGISTRY TEST: PASS (7 cases: claim, identity, duplicate, bad name, bad proof, resolve+verify, supersede, tamper)');
