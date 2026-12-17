# TASKS - this

The rolling work log. Every session appends; the log is the memory.

## 2026-12-05 - labs set up, and what v0.3.0 is for

The spec has been a container since v0.2.0 and it is a good one: three files that say who, how and what, and a namespace per tool so the landscape's mess lands inside `.this/` instead of at the project root. What it has never had is a way to say what a tree *holds*. A published package, a database, a subscription and a brain are four records, and today each one would grow its own shape.

`labs/prd-this.md` proposes the record layer for v0.3.0: a manifest that declares kinds, records that name a payload without carrying it, one resolver for the edges, and a tombstone because a content-addressed store has no version history to put a deletion in. The reconciliation with v0.2.0 is the part worth reading twice: a **namespace is a producer** and a **tier is an audience**, two axes, both kept, and a v0.2 tree is a valid v0.3 tree with no manifest.

The naming is settled and checked rather than assumed. The directory is `.this/`, the manifest is `.this/this.json`, the packages are `this-core` - free on npm, PyPI, crates.io and GitHub as of today - and the wire verb stays `this.put` because a string is never a keyword. No binding may be named `this`: it is a keyword in half the ecosystem, and `import this` in Python is already taken by a joke.

### Tasks

- [ ] SPEC 3.0: data/artifact modes and the `boot/` convention (written; needs the first artifact): manifest, record, lifecycle, tombstone, v0.2 compatibility rule
- [ ] `this.json` schema + `kinds/` schemas, with one fixture that refuses an undeclared kind
- [ ] generate `.this/keystone/boot/keystone-p_truearch.svg` with vant, then describe it as the first `brain` record and verify its hash
- [ ] tombstone record shape, with a test that a deleted subject is not silent
- [ ] `this-core` package: validator and resolver, so adopters do not reimplement the grammar
- [ ] railyard adoption: `this.put/get/resolve`, and one test that every lane record is describable
- [x] this spec writes the staging rule (SPEC 3.0 section 8, ladder `local -> staging -> private -> public`)
- [ ] packstruct adds the `staging` root
- [ ] vant adds the `staging` boot target
- [ ] railyard learns the tier in `state.json`
- [ ] `this_ref_staging` refusal: a published record may not point into `staging/`, with a fixture that tries
- [ ] staging sandbox obligations: a doctor check per adopter (read-only prod access declared, promotion sanitization step present, fail-closed flag)
- [ ] staging flow: `put --if-match <sha256>` with `this_stale_write`, so a stale writer is refused instead of clobbering
- [ ] staging flow: promotion requires a green gate and empties staging; a permanently full staging is refused
- [ ] branches: `this_branch_write_main` refusal and reserved branch names, with a fixture that writes to `main` and must fail
- [ ] branches: fast-forward merge into `staging/main/`, branch deleted on promotion
- [ ] snapshots: `<tier>/<namespace>/snapshots/<id>/` with a colocated `snapshot.json`, immutable once written
- [ ] snapshots: id is `YYYY-MM-DDTHH-MMZ-<sha256[:12]>`, so a capture verifies without trusting the folder name
- [ ] decide the five open questions in the PRD (tier/namespace nesting, v0.2 default tier, who writes `local/`, manifest version semantics, public provenance budget)

## 2026-12-05 - staging is a tier, not a convention

Confirmed: the family rigging has a gap between `private` (every change owes a record and a tombstone) and `local` (nobody can see it and nothing is audited). `staging/` fills it: committed, shared, visible, and explicitly disposable, with no tombstone owed because it has no history contract.

One rule pays for the tier: nothing blessed may reference the landing pond. A `public/` or `private/` record whose `refs` point into `staging/` is refused (`this_ref_staging`), so "temporarily staged" cannot become a permanent invisible dependency.

Only vant and packstruct need to carry the dialect; everything else inherits it through their rigging. Order: this writes the rule, packstruct adds the root, vant adds the boot target, railyard learns the tier in `state.json`.

## 2026-12-05 - staging is a sandbox, enforced by adopters

The tier exists so people can test against production-like systems without risking production. The spec cannot give anyone a sandbox - it describes a directory - but it can say what the directory is for, so an adopter has something to enforce rather than a folder to fill.

SPEC 3.0 section 8.1 states five obligations: production access from staging is scoped and read-only by default; promotion sanitizes secrets and personal data as a distinct step; failure is fail-closed; every staging artifact carries provenance; and nothing blessed may reference the pond. It also names the anti-patterns a doctor can refuse - staging that writes to production, a production secret in `meta`, promotion by `git mv`, a public payload copied out of staging unchecked.

The spec does not define a sandbox, a credential model or a redaction engine. A spec that owns those becomes a framework nobody can implement twice.

## 2026-12-05 - the staging flow

Staging needs a flow, not just a folder. The family already runs one on branches - staging is a fast-forward mirror of main, a tag drives the ladder, changes reach main through a PR. SPEC 3.0 section 8.2 applies that flow to artifacts and defines properties rather than tooling: singular reviewable ingress, a gate before admission, approval independent of authorship, rebase-not-force, and promotion that empties the pond.

The checkable rule is no clobbering: a write declares the hash it expects to replace, and a stale writer is refused as `this_stale_write` instead of overwriting a collaborator's work. That turns "don't clobber" from a politeness into a refusal.

Where a tree uses GitHub the mapping is a staging branch with PRs, CI and no force-push. The tier and the branch are two implementations of one flow, and a tree running both should keep them saying the same thing.

## 2026-12-05 - branches nest inside staging

Nothing writes staging directly any more: a change is proposed on `.this/staging/<branch>/` and merged into `staging/main/`, the admitted line that advances by fast-forward only - the family's own staging-is-a-mirror-of-main relationship written as a path.

A fifth root (`.this/branches/`) was considered and rejected. A branch is staging-tier material by nature - shared, visible, unapproved, disposable - so a separate root would duplicate the tier's rules under a new name and add a fifth dialect that vant and packstruct would have to carry. One tier with a branch dimension is one thing to implement; two roots is two.

The condition that would reverse the decision is an audience difference, not a workflow difference: per-tenant branches, or a partner who may read a branch but not the pond.

## 2026-12-05 - snapshots are history, not a root

Backups, captures, exports, dumps and pre-migration states needed a home. They did not get a fifth root: a snapshot lives beside the live artifact at the same depth - `.this/<tier>/<namespace>/snapshots/<id>/` - because it is the same audience and the same producer, one point in time earlier. A root would have broken the law that the path answers the audience question first, and made a snapshot's tier something to remember instead of something to read.

A snapshot is immutable, its id is `YYYY-MM-DDTHH-MMZ-<sha256[:12]>`, and a colocated `snapshot.json` records what it captured, so a directory can be archived or handed on without a lookup table. Retention is the adopter's business - the spec requires that a capture is immutable and verifiable, not how many to keep.

## 2026-12-05 - the cross-dialect gaps

Wrote down the ten places this, vant and packstruct can disagree, each with an owner. The two that matter most: gap 1, where a brain lives (vant's `models/public/<brain>/boot/` versus `.this/<tier>/<namespace>/boot/`) - two layouts for one artifact is the split that survives for years because each side is internally consistent; and gap 6, the password in the horcrux filename, which the spec now blesses as a path without saying it is a convention and not a secret store.

The rest are a shared glossary (tier names, reserved subdirectory names), a version handshake, one writer for the record, CAS in vant's writes, a migration path for 0.2 trees, promotion receipts, and what happens when a pack ships a `.this/` into a tree that already has one.

## 2026-12-05 - aliases, and this becomes the canonical glossary

Three gaps closed by decision. **Aliases** (SPEC 9.3): vant stays at `models/`; a tree points `.this/<tier>/<namespace>` at it with a symlink or a `.this-alias` pointer file, read-only by default, because nobody refactors for an untested folder - they alias it. The tier is the path, not the target, so the same bytes can be private here and something else there. No chains, and a record written through an alias records the hop.

**The password in the horcrux filename is intentional** - it boots a dev-friendly brain. The family law is only that `boot/` means an artifact that runs something; the format and the naming are the producer's business.

**This spec is the canonical source of the glossary.** vant and packstruct are the primitives and protos these ideas came from; they were never a canonical source of truth, and that is what `.this` steps in to be.

## 2026-12-05 - the spec grows an engine

Six decisions, taken on the footing that this is infrastructure and not a prototype. A **dialect engine** so a tier can carry its own schemas and versions through the spec without forking it - four fields, one resolution order, add-or-tighten but never remove-or-loosen. **Receipts** as records, so a promotion without a receipt is refused and "who put this here" is answerable without a service. **Cascade, hierarchy and sharding** as resolution: a chain of parents child-first, a tree of declared children with one owner per record, and shards that may be an alias, a path or a URI with an unreachable shard refused rather than reported empty. **Migrations** numbered, forward-only, idempotent, snapshot-first, recorded in the manifest and refused when unapplied - the first is `0001-root-namespaces-to-tiers`. **Snapshot lint** rather than ownership: minimum fields, producer's business beyond that.

Still open: who writes the record when a horcrux already carries its metadata inside the SVG (a subspec, deferred), and whether compare-and-swap belongs in vant's write path (a conversation, with a PR to vant's axolotl honing support allowed).

## 2026-12-05 - tresridge as the sanity frame, and the two vant questions

`tresridge` should own the `.this` resolver, because `refs` is a `.tres` edge with a name. That makes a `tresridge lint .this/` the natural CI frame for every refusal this spec has written: unresolved refs, cascade and ref cycles, duplicate ids, a blessed record pointing into staging, a stale payload, an unowned record in a hierarchy, an unreachable shard. `.this` gives tresridge the consumer it has been missing - a real tree with aliases, shards, cascade and immutable snapshots instead of synthetic fixtures - and tresridge gives `.this` a validator, so the refusals are real rather than prose.

Two questions go to vant. **Who writes the record**: vant should write `snapshot.json` at create time (`horcrux create --record`) because only vant knows what is inside the SVG; `.this` lints it, and an L3 artifact with no record is refused as `this_record_missing` rather than inferred from a filename. **CAS in vant's writes**: vant already has `horcrux verify` and an anchor ledger, so `--if-match` on brain writes is the same anchor applied to the write path; the question is whether vant's models writes go through one function, because one guard there covers every writer.

## 2026-12-05 - tresridge is three ridges, not a parser

Correction worth keeping: tresridge is not a Godot `.tres` parser and not a lint for one file format. The name is three ridges - **data, conformance, stability** - and the relation grammar is one facet. That maps onto this spec cleanly: `refs`, ids and payload hashes are the data ridge; the manifest, dialects, tiers and kinds are conformance; migrations, tombstones, immutable snapshots and shards are stability. A resolver that only checked edges would be one ridge of three, and a tree can be wrong in the other two - it can declare a dialect it does not satisfy, or migrate and leave a snapshot pointing at bytes that moved.

## 2026-12-05 - the build plan, and the colleagues

`labs/build-plan.md` is written for a team of agents: eight workstreams, each with an owner repository, a boundary it must not cross, an acceptance test and its refusals, plus ten invariants and seven do-not rules. The rule that makes it usable is that a workstream outside its owner is a bug, not a shortcut.

The cast is now written down as colleagues rather than dependencies. tresridge is the judgment (data, conformance, stability), govstruct is the framing that lets a tree declare and enforce its own profile, packstruct is the primitive that carries the dialect, vant is the producer, memstruct is the merge contract, synmergia is the first major adopter, railyard is the router. Two laws hold the cast together: one writer per fact, and the spec defines, the primitive implements, the package distributes.

The milestone that proves the spec is one record: keystone's horcrux, generated by vant, recorded by vant, verified by this-core, linted across all three ridges, promoted with a receipt. If a workstream cannot contribute to that, it is not in this build yet.

## 2026-12-05 - forges are producers, and a tree records its own making

The family operates forges - coreforge stamps a site, monoforge stamps a repository, creadev mints a marketing site - so `.this` gained the section that lets a tree say what made it. An `origin` record carries the forge id and version, the recipe id/version/hash, the inputs and outputs hashes and a receipt; a `recipe` record names the template and survives the forge moving on; the manifest declares which forges may touch the tree, and an undeclared forge is refused.

Four operations share one shape - stamp, forge, clone, artifact - and three rules make them safe: idempotent (a second stamp with the same inputs is a no-op, not a second history), merging never clobbering (a stamp into an existing `.this/` merges by memstruct or refuses without `--merge`), and an upgrade is a migration with a new origin record, never a silent rewrite.

Offline verification is the point: origin and recipe carry hashes, so a tree proves its lineage with no forge installed and no network. A forge whose work cannot be verified offline is one nobody can audit, and "what made this, and did it make the same thing twice" is the first question after an incident.

## 2026-12-05 - railyard edges observed, and the enterprise scope stated

A read-only pass over railyard found nine edges, none solved here: its `state.json` declares three tiers against this spec's four; "staging" is already a directory name (`coreforge-staging/`) and now collides in prose with the tier; its hash-chained `mounts/ledger.json` is the same shape as a receipt chain but runtime and gitignored; `boot: {}` on every mount is a third use of the word; railyard throws `railyard_*` where this spec throws `this_*`; railyard is the process that drives stamps, so the one-writer rule needs an answer for "the router drove the forge"; and the door has no `.this` surface at all.

The enterprise scope is now written down as a tension rather than a feature list: ISO regimes, audits, traces, mesh, travelers, accountability and governance, against adoption by a rando project with a symlink. The resolution is the one already used throughout - the spec owns the boundary, the adopter owns the enforcement - and the test for anything new is whether it lands as a record kind, a manifest field, a refusal, or a govstruct profile. If it needs none of those, it does not belong in the spec.

## 2026-12-05 - adoption is one-way

Written down as law 9: a consumer adopts the spec, the spec does not adopt a consumer's shape. railyard, monoforge, coreforge and Creadev adopt `.this`. Catering is allowed when it makes the space more solid, efficient, transparent or flexible for everyone, and refused when it exists to spare one consumer a change. The test is one question: does this make the spec better for every adopter, or only for this one? If only for this one, it is a dialect, a record kind, or a govstruct profile - which exist so the spec does not have to bend.

Which settles railyard's three tiers: that is W8's work to move, not a reason to drop `staging`, and the alias rule, the migration lane and the dialect engine already make the move cheap.

## 2026-12-05 - the 3.0 review, before the lock

Read the spec end to end looking for edges, gaps and thought bugs, and found twenty. Seven are blocking because the document contradicts itself: records have three incompatible paths (5, 8.3, 9.2, 9.3), L1 cannot coexist with law 6, 8.2 and 8.3 are interleaved, a tombstone cannot be a record (payload is required and the id derives from payload bytes), a receipt does not satisfy the record shape, law 4 still says the tier is an audience while section 8 says staging is readiness, and law 6 predates staging.

Eight more are shapes that cannot be implemented as written: the `.this-alias` pointer file cannot live inside the directory it aliases, `~/.this` in a committed manifest breaks portability, remote shards contradict the no-server posture, clone and re-stamp contradict each other, our own `this.json` declares kinds without schemas while `declare` requires one, the canonical record example carries a `password` field, dialect ids share a namespace with tier names, and `local/` has no entry rule into the promotion ladder.

Five are decisions to make before 3.0 ships: alias adoption versus L1, who applies a migration, whether cascade and sharding are part of the `refs` resolver, which staging obligations are checkable versus declared, and the refusal index that does not exist yet.

Recorded in `labs/review-3.0.md` with the reasoning for each and no fixes - the point was to find the holes before the lock, not to patch them in the same pass.

## 2026-12-05 - v3 direction: states, not tiers

Decisions taken on the review, before the 3.0 lock. These change the spec's vocabulary, not just its text.

**Tiers are dropped.** The four root directories are **states**: `public/`, `private/`, `local/`, `staging/`. The format is `.this/<state>/<...>/<boot>/`. Ops and providers organize their own tiers *inside* a state, and that is not the spec's business. Everything the spec said about tiers - the `tiers` list in the manifest, the nesting rules, "the tier is an audience", the tier/path law - comes out and is replaced by the four states as fixed vocabulary.

**Nothing lives at `.this/` root except states, `util`, and the manifest.** The three context files (`identity.md`, `guidance.md`, `scope.md`) move under a state. L1 has to be redefined accordingly, and 0.2 trees get a migration.

**Tombstones and receipts stay, and get a home.** ISO and other regimes need traceability, so deletion and audit cannot be implied. A `/completed` or `/audit` location will be defined if the states alone are not enough to hold them.

**Operations are all supported:** clone (copy), stamp (reorient), and move or ownership change. The review's contradiction between "re-stamp adds a new origin" and "clone refuses when an origin exists" is resolved by having three distinct operations rather than one overloaded one.

**Also on the list:** law numbering repaired, law 6 refreshed for four states, `local/` given an entry rule into the ladder, and staging added alongside it.

**Circling back later, explicitly:** the `.this-alias` pointer path, `~/.this` inside a committed manifest, the trust and canonical model for remote shards and how content is sifted and applied without clobbering, the full secrets spec, dialect ids (hash or reserved list), and our own `this.json` schemas.

## 2026-12-05 - v3 is a from-scratch rewrite, and the rules are the product

Mandate recorded in `labs/v3-rewrite-brief.md`: `.this` 3.0 keeps the folder name and nothing else. Conformance levels are out - a tree satisfies the spec or it does not. Migrations are out - the spec states rules and does not move anyone. Backwards compatibility is out. The word "tier" is out as a spec concept; ops organize tiers inside a state. Anything that exists because 2.0 had it goes unless it justifies itself from the four states, the records and the rules.

In: states (public, private, local, staging), the manifest, records, receipts, tombstones, aliases (symlink and pointer, which is how adoption costs a link instead of a refactor), forges (stamp, clone, move, fork), dialects, and two pieces still to define - the registry and the secrets model.

The rules are the product. The spec ships rules and the lint expectations that make them checkable; enforcement is the adopter's, and there is no partial credit and no shim to hide behind. "Follow the lint or you are not in the club" is the whole adoption story, which is what lets the rules stay short.

Circle-back agenda in priority order: registry, secrets, dialect ids, staging permissions and escalations, resolution model (cascade, hierarchy, shards), the alias pointer path, `~/.this` in a committed manifest, remote shard trust and canonical model, our own manifest schemas, and evidence aliases for results that stay out of scope.

## 2026-12-05 - native scale: tiers, groups and nodes; snapshots return

Two decisions and one architecture note. **Snapshots come back as a fifth type** - they were folded into staging, and pulling them out gives migrations a home and covers the compatibility cases that staging was being asked to carry. **Scale, taxonomy and node become native**: a scale is a level of scope, a tier is a group inside a scale, a node is an addressable member. Sharding, mesh, pods, cascade, remote and virtualized stores all reduce to those three, which is the distillation that lets a platform with its own tiers run `.this` at every level of scope without the spec knowing what its tiers are called.

Validation splits: govstruct owns the taxonomy and scale declarations, tresridge owns the nodes and edges. Neither defines the shape; this spec does.

Also confirmed: no conformance ladder anywhere in v3. Any remaining L1 language is 2.0 residue.
## 2026-12-05 - SPEC 3.0 written from scratch, labs rewritten

`SPEC.md` is now the v3 document: 20 sections, four states, five types, scale/taxonomy/nodes, records, receipts, tombstones, snapshots, aliases, dialects, forges, a 28-code refusal index, and the registry and secrets declared open rather than left silent. No conformance ladder, no migrations, no compatibility clause, no tier vocabulary.

`labs/prd-this.md` is rewritten as the current design record - problem, answer, the decisions with their reasons, the colleagues and what each owns, the open list, and the milestone. `labs/build-plan.md` gains the v3 workstream table (W1-W11) with owners and exit criteria. `labs/v3-rewrite-brief.md` keeps the mandate and the scale/taxonomy/node model. `labs/review-3.0.md` stays as history: its findings are what the rewrite answered.

## 2026-12-05 - circle-back designs: registry, secrets, permissions

`labs/design-circlebacks.md` holds proposals for the three that block the rest. The registry's core idea is that **identity is derived and names are claimed**: every `.this/` has a content-root identity from birth (`this:sha256:<root>`), so a stranger's folder is referenceable before anyone names it, and a name is a claim record mapping `@scope/name` to that identity with a checkable proof. The registry itself is an ordered, hash-chained claim list - a file, a repository or a service - never something the spec hosts. Collision is first-claim-wins per registry; an unnamed tree reports as `this:unclaimed` rather than invisible; a tree whose root drifts from its claim is `this_identity_drift`.

Secrets get a reference shape, not a store: three kinds (`env`, `file`, `provider`), a lint refusal for a value-shaped secret, and an honest note that detection will not catch everything. Permissions get an approval record for promotion and an escalation record with a scope and an expiry that is checked at use rather than at creation.
## 2026-12-05 - coverage matrix, and the three stubs designed

`labs/coverage.md` now lists every area with a status - SPEC'D, STUB, TBA, OPEN - so no hole is invisible. The spec covers states, namespaces, boot, snapshots, records, lifecycle, receipts, tombstones, aliases, scale/taxonomy/nodes, dialects, forges and the refusal index; registry, secrets and permissions are designed in `labs/design-circlebacks.md` and await spec text; the colleagues' workstreams are all TBA with owners.

Two decisions were locked while designing. The **content root excludes `local/` and `util/`** - a root that includes machine-local content changes per machine, which would make every claim unverifiable. And **names are unique per registry, not globally**, so a tree can be claimed in a private registry and a public one, with conflicts between registries visible rather than resolved by the spec.

The registry's shape: identity is derived (`this:sha256:<root>`), names are claimed (`@scope/name`), a claim is a record with a proof kind, and the registry itself is an ordered hash-chained claim list that the spec never hosts. Secrets carry an optional fingerprint so a resolver can prove it resolved the right value without the record holding one, and resolution happens at use rather than at put. Permissions attach roles to principals, which are nodes, so "who" and "what" share one vocabulary; grants and revocations are append-only records; an escalation expires at use.

Migrations are not a compatibility clause. The two known v2 folders are experimental stubs, never wired, but nobody knows what someone else adopted v2 for - so the mechanism is a snapshot before a change, which is what lets v3.1 change structure without pretending v2 never existed.

## 2026-12-17 - `this:unclaimed` is a non-addressable sentinel URI, distinct from identity

Issue #6 caught that §15.1 said an unclaimed tree "reports as `this:unclaimed`" without defining the string as a URI or specifying how it relates to `this:sha256:<content root>`, leaving tools free to invent incompatible formats (`this:unclaimed:<root>`, omitting `identity`, or treating `this:unclaimed` as addressable).

Defined in §15.1 and tightened in `kinds/claim.schema.json`: `this:sha256:<content root>` (`^this:sha256:[a-f0-9]{64}$`) is the canonical, addressable identity URI present from birth; `this:unclaimed` is the exact, parameterless sentinel URI under the `this:` scheme representing an absent name (`@scope/name`), never the identity. Tools report both separately (`name: this:unclaimed`, `identity: this:sha256:<content root>`), never fuse them, and refuse `this:unclaimed` wherever an identity, claim name, or target is required.
