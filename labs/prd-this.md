# PRD: this - the project-context container and its record layer

**Status:** v0.1 - proposal (2026-12-05) · Owner: dhaupin **Role:** the spec, the store, and the grammar that lets a project describe what it holds. **Current spec:** 0.2.0 (draft), see `SPEC.md`. **Package:** `this-core` (npm, PyPI, crates - all four names returned 404 on 2026-12-05, so they are ours to take). **Core law:** `.this/` contains the chaos instead of fixing it.

## 1. What exists today

`SPEC.md` v0.2.0 is a **container**, and it is a good one. A tree declares who is involved, how to work, and what is in scope, in three files, and every tool that wants its own convention gets a namespace inside the folder instead of a file at the root:

    .this/
      identity.md     who
      guidance.md     how
      scope.md        what
      axolotl/        a vant brain: brain.svg, identity.md, scope.md, guidance.md, chain.md
      cursorrules/    a tool's convention, contained
      memory-bank/    another tool's convention, contained

This repository is its own first adopter: `.this/axolotl/` holds a v0.2.0 horcrux. The philosophy in `SPEC.md` is the part that must not change - the landscape is messy, and `.this/` contains the mess rather than pretending it will converge.

## 2. What 3.0 has to add

The container answers "where does context live". It does not answer "what does this project *hold*". A tree with a published package, a database, a subscription and a brain has four records and no shared way to describe any of them, so each one grows its own shape and each shape grows its own quirks.

3.0 adds a **record layer** to the container: a manifest that declares what kinds of thing a tree holds, records that describe them without carrying their bytes, one resolver for the edges between them, and a place for deletion to be recorded. The container keeps its job; the record layer is the second job.

Why now: railyard is building lanes for publish, data, money and memory (`dhaupin/railyard`, `labs/prd-platform-lanes.md` section 10), and every lane was about to invent its own receipt. The horcrux is the first real record - an encrypted brain with a producer, a time and a payload - and it already lives in a `.this/` folder with no way to say so.

## 2.5 Two modes: data and artifact

A namespace holds both, and the difference is a directory rather than a format. **Data** is flat and readable - identity, guidance, scope, a transcript - and needs no record, because a diff shows what changed. **Artifact** is an opaque bundle in `<namespace>/boot/` - a horcrux, a zip, a tarball, a dump - and needs a record, because nothing else can say what it is or prove the bytes are still the bytes.

`boot/` is live and `snapshots/` is history - the same depth, the same namespace, the same tier, because both are artifacts and both answer to the same audience. A snapshot is immutable: it is added, never edited, and its id carries the time and the first bytes of its payload hash so it can be verified without trusting the folder name.

`boot/` is deliberately the same place vant puts a brain's boot horcrux (`models/public/<brain>/boot/`), so a vant brain dropped into `.this/` keeps its own convention and gains a record without being reorganized.

## 3. The reconciliation: tiers and namespaces

v0.2.0 has **namespaces** (one directory per tool). The record layer needs **tiers** (who may read it). They are different axes and both are needed, so the rule is:

- **a namespace is a producer** - who wrote this, or which tool's convention it follows
- **a tier is an audience** - public, private, local
- **the tier contains the namespace** - nothing lives at the root but the manifest, so `.this/public/keystone/boot/` is a path that answers the audience question before a reader opens anything

    .this/
      this.json                          the manifest
      public/keystone/                   tier then namespace: shareable
      private/keystone/                  tier then namespace: the tree's own
        identity.md guidance.md scope.md chain.md
        boot/keystone-p_truearch.svg     the artifact
      local/                             tier: this machine only, gitignored

A v0.2 tree is a valid v0.3 tree with no manifest and no tiers: everything at the root is `private` by default, and `local/` is ignored when absent. Compatibility is a law here, not a courtesy - the first adopters already have trees.

## 4. The manifest

`.this/this.json` declares what the tree holds and how the grammar is resolved:

    { "spec": "3.0",
      "kinds": { "brain": { "schema": "kinds/brain.schema.json", "purpose": "an encrypted agent brain" },
                 "release": { ... }, "database": { ... }, "subscription": { ... } },
      "resolver": "refs", "tiers": ["public", "private", "local"] }

An undeclared kind is refused. A kind without a purpose is refused, because a kind nobody can explain is a folder.

## 5. The record

One record for one subject: metadata, a reference to the payload, provenance.

    { id, kind, subject, producer, at,
      payload: { sha256, mediaType, location },
      meta: { ... }, refs: [ { rel, id } ] }

`id` derives from the payload hash and the kind, so the same bytes under the same kind is the same record, and the same bytes under two kinds are two records - a config and a document are not the same thing even when they are the same bytes.

The record never carries the payload. A brain, a tarball, a backup and a webhook event all live where they were made; the record names the artifact and proves it with a hash.

## 6. The lifecycle

**declare -> put -> resolve -> verify**, each refusing by name:

- declare: a kind is a schema and a purpose in the manifest
- put: the record is validated and content-addressed before it is written
- resolve: `refs` resolve through one grammar; a second resolver is how a graph becomes a pile
- verify: the record still matches its payload hash and its schema, or it is stale and says so

**Tombstone.** A content-addressed store has no version history to carry a deletion, so deletion is a record: `{ id, kind: 'tombstone', subject, at, reason }`. Silence is not a deletion, it is a bug that looks like one.

## 7. Naming

| surface | name | why |
| --- | --- | --- |
| directory | `.this/` | paths are not identifiers; ours by convention, no registry needed |
| manifest | `.this/this.json` | the spec declares itself inside its own root |
| repository | `dhaupin/this` | a repo name |
| packages | `this-core` | free on npm, PyPI and crates.io (404 on 2026-12-05) |
| Python / Rust | `this_core` | each language's spelling |
| wire verb | `this.put`, `this.get`, `this.resolve` | a string is never a keyword |
| clients | a property or an accessor (`records.put`) | a keyword is only special in identifier position |

No binding, package, module or import may be named `this`: it is a keyword in JavaScript, Java, C#, PHP, Kotlin and Swift, and `import this` in Python already prints the Zen of Python.

## 8. Consumers

- **railyard** - first consumer: `this.put/get/resolve` at the door, every lane record (published version, database, subscription, memory) describable as a record. The yard reads, writes and refuses; it does not own the grammar.
- **vant** - the first producer: `horcrux create` output is a `brain` record in `private/` by default. A brain is not a brochure.
- **memstruct** - the merge contract: two records about the same subject merge by memstruct's contract, so a merge rule exists once.
- **govstruct** - the compliance surface: a tree's `.this/` is validated by the family's existing doctor, not by a second one.

## 8.5 Decision: a fourth tier, `staging`

The family has been doing `<namespace>/<tier>` for a while, and `local/` was added to packstruct and vant for developer separation. The question is whether `staging/` earns a place beside public, private and local.

What each tier answers today:

- `public` - who may read: anyone
- `private` - who may read: the tree's collaborators
- `local` - who may read: this machine, and it is not committed

All three answer **audience**. `staging` would answer **readiness**. That is the tension and it is worth naming rather than pretending a fourth tier is the same axis.

**The case for.** A landing pond for whatever workflow an operator runs: a candidate bundle awaiting promotion, a brain mid-edit a collaborator needs to see, a CI artifact that must be visible but must not be blessed. Without it that work either pollutes `private` - where every change is supposed to be a record with a tombstone - or hides in `local`, where nobody can see it and nothing is audited. Enterprise operators want the middle: shared, visible, explicitly disposable.

**The case against.** A fourth tier makes the axis mixed, and mixed axes are how a spec grows a second vocabulary for the same question. `private/` already tolerates work in progress; `staging/` risks becoming a second `private` with a different name.

**Decision: added, with three rules that make the mixed axis honest.** The tier now ships in `SPEC.md` section 8, and the promotion ladder is `local -> staging -> private -> public`.

1. `staging/` is committed and readable by collaborators. It is shared, not local.
2. `staging/` is ephemeral: anything in it may be replaced without a tombstone. `private/` and `public/` have a history contract; staging does not. That is the whole difference, and it is a difference worth a directory.
3. **Nothing published may reference staging.** A `public/` record whose `refs` point into `staging/` is refused (`this_ref_staging`), because a published artifact must not depend on a landing pond.

Promotion is the existing law: re-declare into the target tier, then delete the staging copy - no tombstone, per rule 2.

**Staging is also a sandbox, and that is an obligation the spec can state but not enforce.** A staging area earns its keep by letting a team test against production-like systems without risking production. The spec describes a directory, not a runtime, so it defines the purpose and leaves enforcement to the adopter: production access from staging is scoped and read-only by default, promotion is a distinct step that sanitizes secrets and personal data, failure is fail-closed, every staging artifact carries provenance, and nothing blessed may reference the pond. Anti-patterns are named so a doctor can refuse them - staging that writes to production, a production secret in `meta`, promotion that is a `git mv` with no check.

**The flow is the family's branch flow, applied to artifacts** (SPEC section 8.2): a change enters as a reviewable unit, a gate runs before admission, approval is independent of authorship, others rebase and nobody force-pushes, and a write declares the hash it expects to replace so a stale writer is refused (`this_stale_write`) rather than clobbering a collaborator. Realization promotes through the ladder and empties staging; a staging that is permanently full is a second `private` with a worse name. Where a tree uses GitHub, the mapping is a `staging` branch with PRs, CI and no force-push - two implementations of one flow.

**Branches live inside staging** (SPEC section 8.3): nothing is written to `staging/` directly, a change is proposed on `.this/staging/<branch>/` and merged into `staging/main/`, which is the admitted line and advances by fast-forward only. A fifth root was considered and rejected: a branch is staging-tier material by nature, and a new root would duplicate the tier's rules under a new name plus a fifth dialect for vant and packstruct to carry. The condition that would reverse it is an audience difference - per-tenant branches - not a workflow difference.

**Cost, stated plainly.** A tier is a dialect. Only vant and packstruct need to carry it - the rest of the family inherits it through their rigging - but those two have to move in lockstep or the family ends up with three spellings of one idea, which is worse than the three tiers we have. This spec should write the rule, not lead alone: packstruct adds the root, vant adds the boot target, railyard's `state.json` learns the tier, and then this repo adopts it. Doing it in any other order produces a spec that no tree can follow.

**Open part.** Is staging per-namespace or tree-wide? The nesting law says tree-wide with namespaces inside: `.this/staging/<namespace>/boot/`. That keeps the path reading the same way at every tier.

## 9. Open questions

1. **Do tiers nest namespaces, or sit beside them?** The sketch above has both at the root. Nesting (`private/axolotl/`) makes the audience structural; sitting beside makes the producer structural. Leaning beside, because a namespace is a tool's business and a tier is the tree's.
2. **Is a v0.2 tree `private` by default, or tierless?** Tierless is honest and cheaper; `private` is a claim the tree never made.
3. **Who may write `local/`?** It is gitignored, so a record there has no history. Worth a rule before an agent writes one.
4. **Does the manifest belong in the spec version or the tree's version?** `"spec": "3.0"` is the grammar; the tree's own version is its business.
5. **What is a `public` record's provenance budget?** A producer name can leak more than the payload it describes.

## 10. Non-goals

- `.this/` does not become a package registry. Records describe artifacts; they do not host them.
- The spec does not police tool conventions. Containing the chaos is the whole idea.
- No server. A record store that needs a server is a different spec.

## 11. Sequence

1. **3.0 draft**: manifest, record, lifecycle, tombstone, and the compatibility rule for v0.2 trees.
2. **The first record**: this repository's own `.this/axolotl/brain.svg` described as a `brain` record, verified by hash. If the spec cannot describe its own first adopter, it cannot describe anyone's.
3. **`this-core`**: the validator and resolver as a package, so adopters do not reimplement the grammar.
4. **railyard adoption**: `this.put/get/resolve`, and one test that every lane record is describable as a record.

## 12. Cross-dialect gaps: this, vant, packstruct

These are the places where three specs can disagree, found by writing 3.0 rather than by imagining it. Each is a decision someone will make by accident if it is not made on purpose.

| # | gap | who owns the fix | what goes wrong today |
| --- | --- | --- | --- |
| 1 | **Where does a brain live?** vant keeps `models/public/<brain>/boot/`; this says `.this/<tier>/<namespace>/boot/`. | vant, with this | Two sources of truth for one artifact; a tool reads one and writes the other |
| 2 | **One glossary for the tier names.** `public`, `staging`, `private`, `local` must mean the same thing in every dialect. | packstruct | Three spellings of "audience" and nobody sure `local` is uncommitted everywhere |
| 3 | **Reserved subdirectory names.** `boot/` and `snapshots/` are now family words. | packstruct | A tree invents `artifacts/` and the family has four names for one idea |
| 4 | **Version handshake.** this 3.0, packstruct, vant - nothing negotiates. | this + packstruct | A tree at this 3.0 with a vant that predates `staging/` silently writes nowhere |
| 5 | **Who writes the record?** vant's horcrux carries its own metadata inside the SVG; this wants `snapshot.json`. | vant | Double bookkeeping, and the two disagree after one edit |
| 6 | **The password in the filename.** `keystone-p_truearch.svg` puts the key in a path that appears in listings, logs and shell history. | vant | A convention that reads as a secret store and is not one |
| 7 | **`put --if-match` in vant's writes.** CAS is specified here and not there. | vant | Two collaborators clobber each other in the one directory that promised not to |
| 8 | **Migration.** 0.2 trees have root namespaces; 3.0 wants them under a tier. | this (`this migrate`) | Every adopter hand-moves files, and one of them loses a brain |
| 9 | **Promotion receipts.** Who promoted what, when, from which branch. | this + railyard | "It is in private now" with no record of who put it there |
| 10 | **A pack that ships a `.this/`.** Stamping a pack into a tree that already has one. | packstruct + memstruct | A stamp clobbers an adopter's context, which is the one thing that must never be clobbered |

**Settled since first written:** gap 1 by aliases (§9.3) - vant stays at `models/`, and a tree points `.this/` at it with a symlink or a `.this-alias` file, read-only by default, because nobody is going to refactor for an untested folder; gap 3 by making this spec the canonical source of the glossary, with vant and packstruct as the primitives it is built from; and gap 6 as intentional - the password in the filename boots a dev-friendly horcrux, and the family law is only that `boot/` means "runs something".

Gap 6 is the one I would fix first. A password in a filename is a convention, not a secret store, and the spec currently blesses the path without saying so. The fix is a sentence in `boot/`'s rules - the filename is a convenience for a single-user brain, and anything shared uses a secret reference - plus vant's own note that the same convention is not authentication.

Gap 1 is the largest. Two layouts for one artifact is the kind of split that survives for years because each side is internally consistent. The cheapest resolution: vant reads `.this/` when it exists and falls back to `models/` when it does not, with `.this/` winning on conflict and a doctor reporting the disagreement rather than silently preferring one.

## 13. Settled: dialects, receipts, cascade, hierarchy, sharding, migrations

Six decisions, taken with the intent that this spec is infrastructure rather than a prototype.

**The dialect engine (SPEC 4.1).** Tiers may want different schemas and versions as things pass through the spec, so the manifest declares dialects: `{ version, schemas?, optional? }`, schemas resolve per tier first then per tree, a dialect may add or tighten but never remove or loosen, and plugins and connectors identify themselves by dialect id. Four fields, one resolution order, one refusal per failure - because anything larger becomes a framework.

**Receipts (SPEC 7.1).** Every state change that matters produces a receipt record: who, what, when, from where, and the hash of what moved. A promotion without one is refused. This is the audit-shaped part of the spec and it is first class from day one, not a later feature - "who put this here" is the first question an operator asks and the one most tools cannot answer.

**Cascade, hierarchy and sharding (SPEC 11.1-11.3).** Cascade is a chain of parents resolved child-first; hierarchy is a tree of declared children with one owner per record; sharding puts records where they belong - an alias, a path, a URI - while resolution stays local-first and an unreachable shard is never silently empty.

**Migrations (SPEC 14.1).** Numbered, forward-only, idempotent, snapshot-first, recorded in the manifest, and refused when unapplied. The first is `0001-root-namespaces-to-tiers`.

**Snapshot lint (SPEC 9.2).** We lint `snapshot.json`, we do not own it. Minimum fields, producer's business beyond that, and a platform or operator that wants a stricter schema adopts one. If you do not want to lint, do not use it.

**Still open.** Who writes the record when vant's horcrux already carries metadata inside the SVG - TBA, because it is a subspec and a can of worms, and the spec's only claim there is the lint. And whether CAS belongs in vant's write path: that needs a conversation, and a PR to vant's axolotl honing support is allowed and probably overdue.

## 14. tresridge as the sanity frame

`tresridge` is the family's relation standard, and the name is the point: **three ridges - data, conformance, stability.** It is not a parser for one game engine's `.tres` files and not a lint for one format; the `.tres` relation grammar is one facet of a standard that has to hold all three ridges at once.

That mapping is why it fits `.this` so well:

| ridge | what it means | what it is in this spec |
| --- | --- | --- |
| **data** | the shape of an edge | `refs`, ids, payload hashes |
| **conformance** | whether a tree obeys what it declares | the manifest, dialects, tiers, kinds |
| **stability** | whether the answer holds across versions and stores | migrations, tombstones, immutable snapshots, shards |

A validator that only checked edges would be one ridge of three, and a tree can be wrong in the other two - it can declare a dialect it does not satisfy, or migrate and leave a snapshot pointing at bytes that moved. `.this` needs all three, which is why the resolver belongs to tresridge rather than to a lint script written here. The `refs` grammar in this spec (§11) is an instance of it - `{ rel, id }` is a `.tres` edge with a name - so the resolver belongs to tresridge, not to `.this`. That is the same division as everywhere else in this spec: the spec defines the shape, the primitive implements it.

**What a CI frame would check.** A `tresridge lint .this/` is the natural home for every refusal this spec has written down, because they are all edges or identities:

| check | refusal | why it needs a resolver |
| --- | --- | --- |
| a `refs` target does not exist | `this_ref_unresolved` | only resolution knows |
| a cascade or ref cycle | `this_cascade_cycle`, `this_ref_cycle` | a cycle is a graph property |
| two records share one id | `this_duplicate_id` | identity is content-addressed, so duplicates are cheap to detect and fatal |
| a blessed record points into `staging/` | `this_ref_staging` | needs tier knowledge, which tresridge gets from the manifest |
| a payload no longer matches its hash | `this_stale` | recompute, compare |
| a record has no owner in a hierarchy | `this_unowned` | nearest-declaring-`.this/` is a graph walk |
| a shard is unreachable | `this_shard_unreachable` | resolution, by definition |

**Why this is good for tresridge too.** `.this` is the consumer tresridge has been missing: a real tree with adversarial cases - aliases, shards, cascade, staging, immutable snapshots - instead of synthetic fixtures. Every edge case this spec invents becomes a test tresridge either handles or must. The two grow together, and neither has to invent a use case for the other.

**The boundary.** tresridge validates edges and identities; it does not validate schemas (that is the dialect engine and the kind's JSON Schema) and it does not own the record. A lint that starts deciding what a record *means* has stopped being a resolver.

## 15. Observed edges in railyard (looked, not solved)

A read-only pass over `dhaupin/railyard` to find where it meets this spec. No solutions proposed here; these are observations with receipts.

1. **`mounts/state.json` declares `"tiers": ["public", "private", "local"]`.** Three, while this spec has four. The router's vocabulary is one tier short, and a `staging` mount has nowhere to go.
2. **"staging" is already in use as a directory name.** Mount trees are `coreforge-staging/`, `monoforge-staging/`, `tresridge-staging/`. That is a working-tree name, not a tier, and it now collides in prose with `.this/staging/`. Two meanings, one word, no rule.
3. **`mounts/ledger.json` is a hash-chained append-only ledger** (`seq`, `prev`, `hash`, `action`, `grant`) - the same shape as the receipt chain in §7.1, in a different place and a different format.
4. **The two chains have different durability.** The ledger is runtime state and gitignored; a `.this` receipt is a committed record. An audit that spans both has to know which is authoritative for what.
5. **Two refusal families, one door.** railyard throws `railyard_*`; this spec throws `this_*`. An adopter calling one API can receive either, and nothing says how they relate.
6. **`boot: {}` appears on every mount.** A third use of the word `boot`, after `.this/<namespace>/boot/` and vant's `models/public/<brain>/boot/`.
7. **railyard drives stamps** (`stamp`, `create`), so it is the process that would produce an `origin` record (§15.1) - which means the one-writer-per-fact rule needs an answer for "the router drove the forge".
8. **No `.this` surface at all**: no `this.*` verbs, no adapter, no dialect id. The door and the spec have not met.
9. **`lib/connectors/CONTRACT.md`** is the wire the faces speak; a `.this` adapter would have to declare a dialect (§4.1) and say which conformance level it reads.

## 16. Scope: full enterprise, lowest effort

The ambition is stated plainly so the build plan can be judged against it: this spec is the family's master spec and is meant to be broad enough for the world to use - ISO and other regimes, audits, traces, mesh, travelers, accountability and governance - while staying cheap enough that a rando project adopts it with a symlink.

The tension is the whole design problem, and the resolution already used throughout this spec is the same one: **the spec owns the boundary, the adopter owns the enforcement.** Conformance levels (L1/L2/L3) let a hobby tree stop at a container while an enterprise tree runs receipts, profiles, migrations and forges. Nothing in the spec requires a server, a service or a vendor; everything it asks for is a file, a hash and a refusal.

What that means for the remaining work, without prescribing it: every enterprise concern that arrives has to land as either a record kind, a manifest field, a refusal, or a profile (govstruct) - and if it needs none of those, it does not belong in the spec.

## 17. Adoption direction

The direction is one-way, and it is worth writing down because the opposite is how a spec dies: railyard, monoforge, coreforge and Creadev adopt `.this`. The spec does not adopt their shapes.

That is not arrogance, it is the only arrangement that keeps a spec a spec. A spec that changes per consumer is a configuration file with extra steps, and the third consumer discovers there is no contract at all. The consumers get a better deal from a spec that holds: one grammar, one set of refusals, one thing to implement, and no need to ask permission before writing code.

**What catering means, and what it does not.** Catering is welcome when it makes the space more solid, efficient, transparent or flexible for everyone - a clearer refusal, a cheaper resolution, a stricter schema, a shorter path to adoption. It is refused when it exists to spare one consumer a change. The test is one question: *does this make the spec better for every adopter, or only for this one?* If it is only for this one, it is a dialect (§4.1), a record kind, or a govstruct profile - all of which exist precisely so the spec does not have to bend.

**What this says about railyard's three tiers.** railyard declares `public`, `private`, `local`; this spec declares four. railyard is not wrong to have shipped that, and it is not a reason to drop `staging`. It is railyard's workstream (W8) to move, and the spec's job is to make the move cheap - which the alias rule (§9.3), the migration lane (§14.1) and the dialect engine (§4.1) already do.

**The failure mode this prevents.** The first consumer asks for a small exception. The second asks for the opposite exception. The spec now contains both, and a third consumer cannot implement it without reading two histories. Every family has one of these somewhere; this one is not going to be it.
