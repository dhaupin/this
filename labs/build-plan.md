# Build plan: `.this` and its colleagues

Written for a team of agents. Every workstream has an owner repository, a boundary it must not cross, an acceptance test and a set of refusals. If a task is not on this page, it is not in scope for this build.

## 0. How to read this

- **Owner** is the repository that ships the change. An agent working outside its owner is a bug, not a shortcut.
- **Boundary** is what the workstream must not do, even if it seems helpful.
- **Exit** is the evidence that the workstream is done. A green battery is not evidence if the battery does not contain the refusal.
- **Refusals** are named codes. A refusal invented in code and not listed here is not a refusal, it is an error message.

## 1. The cast

`.this` is the spec. Everything else is a colleague with one job, and the build only works if each one stays inside it.

| repo | role | owns | does not own |
| --- | --- | --- | --- |
| `dhaupin/.this` | the spec | shapes: tiers, kinds, records, dialects, lifecycle, refusals | any implementation |
| `this-core` | the package | validator, resolver wiring, the `this` CLI verbs | policy, retention, sandbox |
| `dhaupin/tresridge` | the judgment | three ridges: data, conformance, stability | schemas, record meaning, spec text |
| `dhaupin/govstruct` | the framing | how a tree declares and enforces its own schema profile; doctor output | the schemas themselves |
| `dhaupin/packstruct` | the primitive | pack manifest, `staging` root, reserved names, merge-on-stamp | `.this` grammar |
| `dhaupin/vant` | the producer | brains, horcrux, `--record`, `--if-match`, `staging` boot target | record schema, lint |
| `dhaupin/memstruct` | the merge contract | merging two records about one subject | storage, tiers |
| `dhaupin/synmergia` | the first major adopter | a real tree adopting by alias | the spec |
| `dhaupin/railyard` | the router | lane receipts as records, `this.put/get/resolve` at the door | the grammar |

Two laws about the cast. **One writer per fact**: vant writes the horcrux record, this-core never re-derives it. **The spec defines, the primitive implements, the package distributes** - a primitive that starts defining is drift.

## 2. Invariants every agent must respect

1. Nothing lives at `.this/` root but `this.json` and the tiers.
2. A tier is an audience, except `staging` which is readiness; the tier is the path, never the target of an alias.
3. Never the payload: a record carries a hash and a location.
4. A capture is immutable; `boot/` is live, `snapshots/` is history.
5. Nothing blessed may reference `staging/`.
6. One writer per fact.
7. Every refusal is named `this_*` and listed in `SPEC.md` before it is implemented.
8. A new root, tier or reserved name requires a decision recorded in `labs/`, not a commit.
9. Schemas may be tightened, never loosened, by a dialect.
10. A change to the grammar is a version, not a patch.

## 3. Workstreams

### W1 - SPEC 3.0.0 freeze (`dhaupin/.this`)

- **Goal:** the spec stops moving so the others can build against it.
- **Work:** `migrations/0001-root-namespaces-to-tiers.md`; a refusal index (every `this_*` code with the sentence that defines it); the `kinds/` schemas for `brain`, `snapshot`, `receipt`, `tombstone`; `AGENTS.md` at the root for agents.
- **Exit:** every refusal in the spec appears in the index, and every index entry appears in the spec. No orphans in either direction.
- **Refusals:** none new. This workstream may not invent codes.

### W2 - `this-core` (`dhaupin/.this-core`)

- **Goal:** an adopter can validate a tree without writing a validator.
- **Work:** manifest parse; record put/get with content addressing; `verify` (hash + schema); the CLI verbs `this.put`, `this.get`, `this.resolve`, `this.verify`, `this.lint`.
- **Exit:** the repo's own `.this/` validates; a fixture tree with a drifted payload fails with `this_stale`; a fixture writing to `staging/main/` fails with `this_branch_write_main`.
- **Boundary:** no retention policy, no sandbox, no network beyond a shard URI it was given.

### W3 - tresridge ridges (`dhaupin/tresridge`)

- **Goal:** the judgment, in three passes.
- **Work:** `data` - refs resolve, ids unique, hashes match. `conformance` - the tree satisfies the dialects it declares; records sit inside tiers; the manifest matches the disk. `stability` - migrations applied; tombstones honoured; an old snapshot still verifies after a move.
- **Exit:** `tresridge lint .this/` returns three ridge results, and a tree that fails one ridge cannot report the others as pass.
- **Boundary:** no schema validation (that is the dialect engine), no record semantics.

### W4 - govstruct framing (`dhaupin/govstruct`)

- **Goal:** a tree can declare and enforce its own profile on top of `.this`.
- **Work:** a `.this` profile shape (which kinds, which tiers, which obligations - sandbox, receipts, retention); doctor output that names the profile and the refusals it adds; the rule that a profile may tighten and never loosen.
- **Exit:** a profile that forbids `public/` is enforced by the doctor; a profile that tries to loosen a spec law is refused at load.
- **Boundary:** govstruct frames enforcement; it does not own the schemas (kinds) or the judgment (tresridge).

### W5 - vant integration (`dhaupin/vant`)

- **Goal:** a brain can live in `.this/` and be recorded without a human.
- **Work:** `horcrux create --record` writes `snapshot.json`; `--if-match <sha256>` on brain writes (`vant_stale_write`); `models/staging/<brain>/boot/` as a boot target; read `.this/` when present, fall back to `models/`.
- **Exit:** a create with `--record` produces a record that `this-core` verifies; a stale `--if-match` refuses instead of writing.
- **Blocked by:** Q5 and Q7 answers. Start with the read-side fallback, which is unblocked.

### W6 - packstruct primitive (`dhaupin/packstruct`)

- **Goal:** the dialect is complete for pack consumers.
- **Work:** `staging` root; the reserved-name list (`boot`, `snapshots`, tier names); stamp-into-an-existing-`.this/` merges via memstruct or refuses without `--merge`.
- **Exit:** a stamp over an existing `.this/` cannot destroy a record; a pack that names a tier as a namespace is refused.
- **Boundary:** packstruct does not define `.this` grammar, it cites it.

### W7 - synmergia adoption (`dhaupin/synmergia`)

- **Goal:** the first real tree, adopted by alias.
- **Work:** a `.this/` that points at what exists (symlinks, read-only), one declared kind, one record, and a green tresridge lint.
- **Exit:** the tree is conformant at L2 without moving a file, and the record verifies.
- **Boundary:** no refactor of the site. If adoption needs a move, the spec is wrong, not the site.

### W8 - railyard records (`dhaupin/railyard`)

- **Goal:** lanes keep their receipts as records.
- **Work:** `this.put/get/resolve` at the door; a publish lane writes a `release` record; a promotion writes a `receipt` record; doctor reports which records are stale.
- **Exit:** a lane run leaves a record that `this-core` verifies, and a tampered record is reported stale by doctor.
- **Boundary:** railyard routes; it does not own the grammar and does not re-implement verification.

### W9 - forges (`dhaupin/.this` spec + each forge)

- **Goal:** a stamped tree can say what made it and prove it.
- **Work:** `origin` and `recipe` records; `forges` in the manifest; the four operations and their refusals; offline verification of an origin record.
- **Exit:** a stamped fixture verifies offline; a second stamp with the same inputs is a no-op; a stamp over an existing `.this/` refuses without `--merge`.
- **Boundary:** the spec defines the records and refusals. coreforge, monoforge and creadev implement their own recipes; a recipe syntax in this repo is drift.

## 4. Sequencing

    W1  ->  W2  ->  W3  ->  W4
             \      \      \
              W7      W8     W5(read-side) -> W5(write-side, after Q5/Q7)
                       \
                        W6

    W9 (records in this spec; each forge implements its own recipes)

- W1 first, because everything else builds against frozen text.
- W2 before W3, because tresridge needs a resolver to call.
- W7 as early as W2 allows: a real adopter finds the design errors faster than fixtures do.
- W5 read-side can start immediately; write-side waits on the two vant questions.

## 5. The milestone that proves the spec

**The first record.** `.this/private/keystone/boot/keystone-p_truearch.svg` generated by vant, `snapshot.json` written by vant, verified by `this-core`, linted by tresridge's three ridges, and the record promoted through `staging/main` with a receipt.

If any of the eight workstreams cannot contribute to that milestone, it is not part of this build yet.

## 6. Definition of done, per workstream

- the acceptance test exists and fails before the change
- the refusal is listed in the spec's index (W1) before it is thrown
- the boundary is written down in the workstream's own `labs/`
- a second agent can run the test without reading the first agent's conversation

## 7. Do-not rules

- Do not invent a refusal code that is not in the spec index.
- Do not add a root, tier or reserved name without a decision record.
- Do not loosen a schema; tighten or version.
- Do not write to another repo's `models/` or `state.json`.
- Do not re-derive a record another tool already wrote.
- Do not let a lint decide what a record means.
- Do not ship a green battery that cannot fail.

## 8. Blocking questions

- **Q5** - who writes the horcrux record. Proposed: vant, at create time; `.this` lints and refuses a missing record. Needs vant's agreement.
- **Q7** - compare-and-swap in vant's write path. Proposed: `--if-match`, since `horcrux verify` already anchors. Needs vant's write path to have one entry point.

Neither blocks W1, W2, W3, W4, W6, W7, W8, or the read half of W5.

## v3 workstreams (supersedes the list above)

| # | workstream | owner | exit |
| --- | --- | --- | --- |
| W1 | SPEC 3.0.0 freeze: refusal index reconciled, `kinds/` schemas, root `AGENTS.md` | `dhaupin/.this` | every refusal in the spec is in the index and vice versa |
| W2 | `this-core`: manifest, put/resolve/verify, the verbs | `this-core` | a drifted payload fails `this_stale`; a write to `staging/main` fails `this_branch_write_main` |
| W3 | tresridge: nodes and edges across three ridges | `tresridge` | one ridge failing cannot report the others as pass |
| W4 | govstruct: taxonomy and scale profiles | `govstruct` | a profile forbidding `public/` is enforced; a loosening profile is refused at load |
| W5 | vant: `--record`, `--if-match`, state targets, `.this/` read path | `vant` | a create with `--record` verifies; a stale `--if-match` refuses |
| W6 | packstruct: states, reserved names, merge-on-stamp | `packstruct` | a stamp cannot destroy a record; a state name as a namespace is refused |
| W7 | synmergia: adopt by alias | `synmergia` | conformant without moving a file; the record verifies |
| W8 | railyard: `this.*` verbs, lane receipts as records, four states | `railyard` | a lane run leaves a verifying record; a tampered record is stale |
| W9 | forges: origin and recipe records, stamp/clone/move/fork | `this` + each forge | a stamped fixture verifies offline; a second stamp is a no-op |
| W10 | registry (open) | `this` | names resolve; collisions are detected |
| W11 | secrets (open) | `this` | a reference resolves; a secret in a record is refused |

Order: W1 first (everything builds against frozen text), then W2, then W3 and W7 in parallel, then the rest. W5's write half waits on the vant conversation.
