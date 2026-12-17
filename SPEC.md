# .this Specification - 3.0

**Status:** Draft 3.0.0 (2026-12-05) · **Supersedes:** 0.2.0 · **Packages:** `this-core` · **Repository:** `dhaupin/this`

## 0. TL;DR

A `.this/` directory is a project's context and its record store in one place. Three files say who, how and what. Namespaces hold each tool's own convention. Tiers say who may read. A manifest declares what kinds of thing the project holds, and records describe them without carrying their bytes.

    .this/
      this.json                          the manifest: spec version, kinds, tiers, resolver
      public/                            a tier: safe for another project to read
        <namespace>/                     a producer's own convention
          *.md                           data: flat, readable
          boot/                          artifact: the opaque bundle a tool ships
      staging/                           a tier: shared, visible, explicitly disposable
        <namespace>/boot/                a candidate awaiting promotion
      private/                           a tier: the project's own, in the repository
        keystone/
          identity.md guidance.md scope.md chain.md
          boot/keystone-p_<password>.svg  the live artifact
          snapshots/2026-12-05T21-40Z-9f2c/
            snapshot.json                 the record
            brain.svg                     the payload, as captured
      local/                             a tier: this machine only, gitignored

## 1. What `.this` is

`.this` is a universal project-context container for AI agents and humans, and - since 3.0 - a record store for the things a project holds.

It exists because the agent landscape is messy. Every tool brings a convention: `.cursorrules`, `.clinerules`, `.windsurfrules`, `CLAUDE.md`, `AGENTS.md`, `memory-bank/`, and hundreds more. The specification does not try to converge them. It **contains** them: the mess happens inside `.this/`, in namespaces, instead of scattered across the project root.

`.this` is four things at once, and the four explain every rule in this document. It is a **lens**: it describes a tree without moving it, so adopting it costs a symlink rather than a refactor (§9.3). It is a **sanity check**: a record whose payload drifted is stale and says so, and a capture is immutable because evidence that can change is not evidence. It is an **interop surface**: any tool can read a tier and a namespace without knowing which tool wrote them. And it is a **random spot for your metadata** - literally whatever a project needs to keep, for any kind of project, a repository or a dataset or a game mod or a brain.

3.0 adds the second job. A project with a published package, a database, a subscription and an agent brain has four things worth describing, and before 3.0 each one grew its own shape. A record is one shape for all of them.

## 2. Design laws

1. **Contain the chaos.** A tool's convention goes in a namespace. The spec never polices what is inside one.
2. **Never the payload.** A record carries a hash and a location. The bytes live where they were made - a brain in a file, a tarball on a registry, a backup at a provider.
3. **Provenance is required.** A record that cannot say what produced it is a file, not a record.
4. **The tier is an audience.** `public` does not mean "on a server"; it means "safe for someone else to read". A record changes audience by being re-declared, never copied quietly.
5. **One resolver.** Edges between records resolve through one grammar. A second resolver is how a graph becomes a pile.
5a. **Nothing blessed may depend on the landing pond.** A `public/` or `private/` record whose `refs` point into `staging/` is refused (`this_ref_staging`). A published artifact must not rest on something disposable.
6. **A namespace is a producer, a tier is an audience, and the tier contains the namespace.** Nothing lives at the `.this/` root but the manifest: every file is in `public/`, `private/` or `local/`, so the first question a reader asks is answered by the path.
7. **A capture is immutable.** `boot/` is live and may change; `snapshots/` is history and may not. A capture that can be edited is not evidence.
8. **Data is readable, artifacts are opaque.** A namespace holds both, and the difference is a directory: flat files are data a human or agent reads, `boot/` is an artifact a tool produced. An artifact needs a record; data does not.
9. **Adoption is one-way.** A consumer adopts the spec; the spec does not adopt a consumer's shape. Catering is allowed only where the change makes the spec better for every adopter - and a change that serves one tree is that tree's dialect or profile, not a spec change.
10. **Compatibility is a law.** A 0.2 tree is a valid 3.0 tree with no manifest. Adopting 3.0 is additive or it is not adoption.

## 3. Conformance levels

A tree adopts `.this` in three steps, and each one is complete on its own. A tool must say which level it reads.

| level | requires | what it buys |
| --- | --- | --- |
| **L1 - container** | `.this/` with `identity.md`, `guidance.md`, `scope.md` | one place for context; every tool's namespace inside it |
| **L2 - declared** | L1 plus `.this/this.json` with at least one kind | the tree says what it holds, and an undeclared kind can be refused |
| **L3 - recorded** | L2 plus records under a tier | the things it holds are describable, verifiable and resolvable; every artifact has one |

Most trees should sit at L1 or L2 for a long time. L3 is for trees with artifacts worth proving - a release, a brain, a database, a subscription.

## 4. The manifest

`.this/this.json`:

    {
      "spec": "3.0.0",
      "tiers": ["public", "staging", "private", "local"],
      "resolver": "refs",
      "kinds": {
        "brain": {
          "purpose": "an encrypted agent brain",
          "schema": "kinds/brain.schema.json",
          "mediaType": "image/svg+xml"
        }
      }
    }

Rules:

- `spec` is the grammar version this tree follows, not the tree's own version.
- `kinds` declares what the tree may hold. **An undeclared kind is refused.**
- A kind without a `purpose` is refused: a kind nobody can explain is a folder.
- `tiers` may be omitted, in which case the default four apply: `public`, `staging`, `private`, `local`.
- `resolver` names the edge grammar. `refs` is the only one in 3.0.

### 4.1 The dialect engine

A manifest that cannot say "this tier speaks a different schema" is a straightjacket. 3.0 defines a small dialect engine: an extensible surface that lets a tier, a namespace or a plugin carry its own schemas and versions through the spec without forking it.

    { "dialects": {
        "core":    { "version": "3.0.0" },
        "staging": { "version": "3.0.0", "schemas": { "candidate": "kinds/candidate.schema.json" } },
        "vant":    { "version": ">=0.4", "optional": false } } }

- A dialect is `{ version, schemas?, optional? }`. An unknown id with `optional: false` is refused (`this_dialect_unknown`); `optional: true` is a hint, not a requirement.
- Versions are semver ranges and are negotiated, not assumed. A mismatch is `this_dialect_version`.
- Schemas resolve **per tier first, then per tree**. That is how `staging` can require a `candidate` shape that `private` does not, without either tier forking the spec.
- A dialect may add kinds and may tighten a schema. It may not remove a kind or loosen a schema - loosening is a spec version, not a dialect.
- Plugins, adapters and connectors identify themselves by dialect id, so a tool can say what it implements and a tree can refuse what it does not have.
- The engine is deliberately four fields, one resolution order and one refusal per failure. Anything larger becomes a framework, which §8.1 already refuses.

## 5. The record

    {
      "id": "sha256:9f2c...:brain",
      "kind": "brain",
      "subject": "keystone",
      "producer": "vant horcrux create 0.4.1",
      "at": "2026-12-05T21:40:00Z",
      "payload": {
        "sha256": "9f2c...",
        "mediaType": "image/svg+xml",
        "location": "private/keystone/boot/keystone-p_<password>.svg"
      },
      "meta": { "password": "yes", "bytes": 48213 },
      "refs": [ { "rel": "derived-from", "id": "sha256:11ab...:transcript" } ]
    }

- `subject` is what the record is about; `producer` is what made it. They are not the same and both are required.
- `location` is relative to the `.this/` root unless it is an absolute URI.
- `meta` is free-form and is not validated beyond being an object. It never holds a secret.
- `refs` is the edge list: `{ rel, id }`, resolved by the tree's resolver.

A record file lives under a tier: `.this/<tier>/<kind>/<subject>.json`, and `local/` is gitignored.

## 6. Identity

    id = "sha256:" + hex(sha256(payload bytes)) + ":" + kind

Content-addressed **and** kind-scoped: the same bytes under the same kind is the same record; the same bytes under two kinds are two records, because a config and a document are not the same thing even when they are the same bytes. A kind carries a schema, and the schema is part of what the thing is.

A record whose payload is not present locally is still a record: `id` and `payload.sha256` are the proof, and `location` says where to look.

## 7. Lifecycle

**declare -> put -> resolve -> verify.**

| step | what it does | refusal |
| --- | --- | --- |
| declare | a kind exists in `this.json` with a schema and a purpose | `this_kind_undeclared` |
| put | the record is validated against its kind's schema, then content-addressed and written under a tier | `this_schema_invalid`, `this_payload_missing` |
| resolve | `refs` are resolved through the one grammar | `this_ref_unresolved` |
| verify | the payload still hashes to `payload.sha256`, and the record still matches its schema | `this_stale` |

A tool that writes a record without verifying it has written a claim, not a record.

### 7.1 Receipts

Every state change that matters produces a receipt: who, what, when, from where. A promotion, a merge into `staging/main`, a tombstone, a migration. The receipt is a record (`kind: "receipt"`), so it verifies like anything else and a tree can answer "who blessed this, and when" without a service running.

    { "kind": "receipt", "subject": "keystone", "action": "promote",
      "from": "staging/keystone-v2", "to": "private", "by": "dhaupin", "at": "..." }

- A promotion without a receipt is refused (`this_receipt_missing`).
- Receipts are append-only and never edited; a correction is another receipt.
- A receipt names the hash of what it moved, so the claim and the bytes can be checked against each other.

This is the audit-shaped part of the spec and it is first class from day one rather than a later feature: the question "who put this here" is the one an operator asks first and the one most tools cannot answer.

## 8. Tiers

Four tiers. Three answer **audience**; `staging/` answers **readiness**, and that is deliberate rather than an oversight:

| tier | committed | answers | who may read it |
| --- | --- | --- | --- |
| `public/` | yes | audience | another project, a published artifact, a stranger |
| `staging/` | yes | **readiness** | collaborators and runners; nothing here is blessed |
| `private/` | yes | audience | the project and anyone it shares the repository with |
| `local/` | **no** | audience | this machine only |

The promotion ladder runs `local -> staging -> private -> public`. Each step is a re-declaration, never a copy.

**`staging/` is a landing pond, not a shelf.** It is the middle the other three cannot express: work that must be shared and visible but is explicitly disposable - a candidate bundle awaiting promotion, a brain mid-edit a collaborator needs to see, a CI artifact that must not be blessed. Without it that work either pollutes `private`, where every change owes a record and a tombstone, or hides in `local`, where nobody can see it and nothing is audited.

### 8.1 Staging is a sandbox, and enforcing that is the adopter's job

The reason to have `staging/` at all is that people need to test against production-like things without risking production. The spec cannot give you a sandbox - it describes a directory, not a runtime - but it can say what `staging/` is *for*, so an adopter has something to enforce against rather than a folder to fill.

**The purpose, stated as an obligation on the adopter.** A tree that ships `staging/` commits to:

1. **Production access from staging is scoped and read-only by default.** If staging needs a live system to be useful, it gets a credential that can read and cannot write. A staging area with production write credentials is not a sandbox, it is production with worse hygiene.
2. **Promotion sanitizes.** Nothing moves from `staging/` into `private/` or `public/` without a check for secrets, personal data and internal references. The spec cannot run that check; it can require that the promotion is a distinct step where it happens.
3. **Failure is fail-closed.** When a staging workflow is unsure whether it may write, it must not write. Ambiguity resolves to the safe side, because the cost of a false negative is a draft nobody sees and the cost of a false positive is a production incident.
4. **Every staging artifact carries provenance.** A draft that leaks should be traceable to what produced it. That is the same `producer` field a record already has, and it is the reason to record staging artifacts at all even though they owe no tombstone.
5. **Nothing blessed references it.** Already law 5a: `this_ref_staging`. A landing pond may depend on production; production may not depend on the landing pond.

**What the spec does not do.** It does not define a sandbox, a credential model, a redaction engine or a promotion pipeline. Those are adopter business, and a spec that pretends to own them becomes a framework nobody can implement twice. The spec's contribution is the boundary - `staging/` is the one tier whose contents are expected to be wrong - and the obligations above, which a `this-core` validator or a tree's own gate can check.

**Anti-patterns, named so they are refusable.** Staging that writes to production. Staging that holds a production secret in `meta`. Promotion that is a `git mv` with no sanitization step. A `public/` record whose payload was copied out of staging without a check. Each of these is a decision someone made once and then forgot, and each is the kind of thing a doctor can refuse.

### 8.2 The staging flow

A landing pond is only useful if work can land in it without stepping on work already there. The family already runs this flow on branches - `staging` is a fast-forward mirror of `main`, a tag drives the ladder, and a change reaches `main` through a pull request rather than a push. `staging/` the tier is the same flow applied to artifacts, and the spec defines its **properties**, not its tooling, so a tree can implement it with GitHub, with a script, or with an agent that follows the rules.

### 8.3 Branches live inside staging

Nothing is written to `staging/` directly. A change is proposed on a **branch** - `.this/staging/<branch>/<namespace>/` - and only reaches the pond by being merged into it. The base branch is `main`, and `staging/main/` is the admitted line: the family's own `staging` branch is a fast-forward mirror of `main`, and this is that relationship written as a path.

    .this/staging/
      main/keystone/          the admitted line; advanced only by a merge
      keystone-v2/keystone/   a proposal; written by its author

**Why inside staging rather than a fifth root.** A branch is staging-tier material by nature: shared, visible, unapproved, and disposable. Giving it its own root would duplicate staging's rules under a new name - committed, ephemeral, no tombstone - and would add a fifth dialect that vant and packstruct would have to carry. One tier with a branch dimension is one thing to implement; two roots is two.

The one condition that would reverse this: if branches ever need a **different audience** than staging - per-tenant branches, a partner who may read a branch but not the pond - then a branch is no longer staging-tier material and a separate root earns its keep. Until then, nesting is the cheaper and more honest shape.

**Rules.**

- A write targets `.this/staging/<branch>/`, never `.this/staging/main/`. A direct write to `main` is refused (`this_branch_write_main`).
- `main` advances by merge only, and the merge is a fast-forward when it can be: the admitted line never rewrites history it already published.
- A branch is named in `[a-z0-9][a-z0-9._-]*` and may not take a reserved name: `main`, `public`, `private`, `local`, `staging`, `boot`.
- A branch is deleted after promotion. A branch that survives its promotion is a second pond.
- `put --if-match` applies per branch, so two people on one branch still cannot clobber each other (§8.2).

**Ingress is singular and reviewable.** A change enters `staging/` as a reviewable unit - a pull request, a patch, a `this.put` with a declared intent - never as a direct write to a file someone else is holding. The unit is what gets approved, so it must be something a person can read before it lands.

**A gate runs before admission.** CI, a validator, a doctor, whatever the tree has: the change is admitted only if it passes, and a failing change does not sit in staging pretending to be landed. `staging/` is not a queue of unverified work; it is the place verified work waits.

**Approval is independent of authorship.** The spec does not fix how many approvals or who gives them. It requires that the approver is not the author, and that the approval is recorded - an artifact that arrived because "it was fine" is a draft nobody vouched for.

**Others rebase; nobody force-pushes; nobody clobbers.** Two properties make this checkable rather than aspirational:

- **No clobbering.** A write to `staging/` declares the hash it expects to replace (`put --if-match <sha256>`). If the artifact changed since the writer looked, the write is refused as `this_stale_write` instead of overwriting a collaborator's work. A stale writer loses; a fresh one proceeds.
- **No force.** Replacing an artifact another person is working from requires a new reviewable unit, not an overwrite. History in staging is short, but it is not nothing: a change that is not in the flow is invisible, and invisibility is how a teammate loses an afternoon.

**Realization promotes, and promotion empties.** When staging is stable - green gate, no in-flight conflicts, nothing half-landed - the change is promoted to `public/`, `private/` and/or `local/` by the §8 ladder: re-declare into the target tier, sanitize per §8.1, then delete the staging copy. `staging/` ends empty or holding only the next candidate; a staging that is permanently full is a second `private` with a worse name.

**Mapping to a branch model.** Where a tree uses GitHub, the natural mapping is a `staging` branch, pull requests into it, CI on the PR, approval required, and no force-push protection - the same rules the family's own repositories already run. The tier and the branch are two implementations of one flow, and a tree that runs both should keep them saying the same thing.

**Anti-patterns.** A direct push to `staging/`. A force-write over an in-flight artifact. A promotion with a red gate. A staging area that is really a second main. Each is refusable by a doctor, and each is the shape a shortcut takes when someone is in a hurry.

**`staging/` is ephemeral: no tombstone is owed.** `public/` and `private/` have a history contract; staging does not. That is the whole difference, and it is why the tier is worth a directory rather than a convention.

A tier contains namespaces. `public/keystone/` and `private/keystone/` are two namespaces with one name and two audiences, which is deliberate: the same producer can publish a sanitized brain and keep the engineering one.

`local/` must be gitignored. A record there has no history, which is the point and also the risk: an agent that writes `local/` is writing something nobody will audit.

Moving a record between tiers is a **re-declaration** - re-put under the new tier - never a copy. A copy leaves two records with one identity and no way to say which is real.

## 9. Namespaces

A directory inside a tier is a **namespace**: a producer's own convention, contained. Nothing sits at the `.this/` root except `this.json` and the tiers.

    .this/private/keystone/   a vant brain: identity.md, guidance.md, scope.md, chain.md, boot/
    .this/public/cursorrules/      a tool's rules, in that tool's format
    .this/private/memory-bank/     another tool's memory, in its format

The spec does not validate what is inside a namespace. It only requires that namespaces are directories, that they are not named after a tier, and that a namespace which produces records declares its kind in `this.json`.

### 9.3 Aliases: adopt without refactoring

Nobody is going to move their files for an untested folder. A tree already has `models/`, `memory-bank/`, `.cursor/`, a `data/` directory - and the honest way to adopt `.this` is to **point at what exists**, not to demand a refactor. An alias is how a `.this/` describes a directory it does not own.

Two forms, one meaning:

    # a symlink
    .this/private/keystone -> ../../../models/public/keystone

    # a pointer file, for platforms and archives where symlinks do not survive
    .this/private/keystone/.this-alias
    { "target": "../../../models/public/keystone", "mode": "read-only" }

Rules.

- **Resolution happens before any read.** An alias resolves to a path inside the tree (relative), or to an absolute URI for a store that lives elsewhere. A record's `location` may name either the alias path or the target; both must verify to the same hash, or the record is stale.
- **`mode` is `read-only` by default.** A write through a read-only alias is refused (`this_alias_read_only`). This is the safety property that makes aliasing acceptable at all: a `.this/` describing an existing directory must not be able to corrupt it by accident. `read-write` is opt-in, per alias, and says so in the file.
- **An alias is not a tier.** `.this/private/keystone` pointing at `models/public/keystone` does not make the target public. **The tier is the path, not the target.** That is precisely why aliasing works: the same bytes can be `public` in one tree and `private` in another, and this spec only says which one it is *for this tree*.
- **No chains.** An alias target may not itself be an alias (`this_alias_cycle`); resolution depth is one. A chain is a configuration problem pretending to be a feature.
- **Provenance records the hop.** A record written through an alias names the target in `meta.alias`, so the receipt says where the bytes actually live.

An alias is what makes this spec adoptable at infinity: a platform that has never heard of `.this` can ship a symlink and be conformant, and a tree with a decade of layout can describe itself without moving a file.

### 9.2 Snapshots: boot is live, snapshots are history

`boot/` holds the artifact a tool ships now. `snapshots/` holds the ones it shipped before - a backup, a capture, an export, a dump, a pre-migration state, whatever the tool produced at a moment in time. They sit at the same depth, inside the same namespace and the same tier, because both are artifacts and both answer to the same audience:

    .this/<tier>/<namespace>/
      boot/                          live: the artifact in use
      snapshots/<id>/                history: point-in-time captures
        snapshot.json                the record
        <payload>                    whatever the tool produced

A snapshot is **immutable**. It is added, never edited; correcting one means adding another. That is the whole value of the directory - a capture that can change is not evidence.

`<id>` is `YYYY-MM-DDTHH-MMZ-<sha256[:12]>`: the time it was taken and the first bytes of its payload hash, so two captures of the same bytes at different times are distinguishable, and either one can be verified without trusting the folder name.

`snapshot.json` is a record with `kind: "snapshot"`, `payload.location` pointing at the payload beside it, and `refs` naming what it captured (`captured-from`). A snapshot is self-describing, so a directory can be moved, archived or handed to someone else without a lookup table.

**Why not a fifth root.** `.this/snapshots/` would break the law that the path answers the audience question first, and it would make a snapshot's tier something to remember instead of something to read. A snapshot is a namespace's history, not a peer of its tiers. The same condition as branches applies in reverse: if snapshots ever need an audience of their own - a compliance archive a partner may read but whose live artifacts they may not - then the retention axis has become an audience axis, and a root earns its keep.

**Retention is the adopter's business.** The spec requires that a snapshot is immutable and verifiable. It does not say how many to keep, when to take one, or what to do at the limit - a spec that owns retention becomes a backup product.

### 9.1 Two modes: data and artifact

A namespace holds two kinds of thing, and the difference is a directory, not a format:

| mode | where | what it is | record |
| --- | --- | --- | --- |
| **data** | anywhere in the namespace | flat files a human or agent reads and edits - identity, guidance, scope, a transcript, a prompt library | optional |
| **artifact** | `<tier>/<namespace>/boot/` | an artifact that **boots or runs something** - a horcrux that restores a brain, a zip that unpacks a runtime, a dump that seeds a database | **required** |

`boot/` is the directory whose name means "this runs something". The format inside is the tool's business: an SVG horcrux, a zip, a tarball, an image. The name is a promise about intent, not about bytes - which is why a password embedded in a filename (vant's `keystone-p_<password>.svg`) is a producer's convention and not a family law. `boot/` is one level below the namespace root, which is one below the tier, the same place vant puts a brain's boot horcrux (`models/public/<brain>/boot/`), so a vant brain and a `.this` namespace agree about where the artifact goes without either learning a new convention.

Data needs no record because it is readable: a diff shows what changed, and a human can review it. An artifact is opaque, so its record is the only thing that can say what it is, what produced it, and whether the bytes are still the bytes. That is the whole reason the record layer exists, and it is why L3 requires a record for every artifact and none for data.

## 10. Tombstones

A content-addressed store has no version history, so deletion cannot be a new version of anything. Deletion is a record:

    { "id": "sha256:...:tombstone", "kind": "tombstone", "subject": "keystone",
      "at": "...", "reason": "superseded by axolotl-2" }

`tombstone` is a reserved kind and every tree at L3 declares it. A subject with a tombstone is deleted; a subject that is merely absent is **unresolved**, which is a different fact and must not be reported as deletion. Silence is not a deletion - it is a bug that looks like one.

## 11. Resolution

`refs` is the 3.0 grammar: a directed edge with a relation name and a target id. Resolution is local first - the record is in this tree - and then by `location` if the payload is elsewhere. A resolver must report an unresolved edge as unresolved rather than dropping it.

A reference from a blessed tier into `staging/` is refused: `this_ref_staging`. Staging may reference anything; nothing may reference staging.

An edge is not ownership. `derived-from`, `supersedes`, `attached-to` and `cites` are relations, not containment; the spec defines no containment.

### 11.1 Cascade

A `.this/` may declare a parent:

    { "cascade": ["../.this", "~/.this"] }

Resolution walks the chain child-first: the child wins on conflict, the parent supplies what the child does not declare. A cycle is refused (`this_cascade_cycle`). Cascade is how a monorepo shares one glossary while a package keeps its own records without copying the root.

### 11.2 Hierarchy

Cascade is a chain; hierarchy is a tree. A workspace `.this/` may declare children:

    { "children": ["packages/*"] }

Precedence is child, then parent, then grandparent, then the built-in defaults. A record is owned by exactly one `.this/` - the nearest one that declares its kind - so "where does this live" has one answer even in a deeply nested tree. Hierarchy never resolves downward: a parent cannot read a child's records without the child declaring them.

### 11.3 Sharding

Records do not have to live in the tree. A manifest may shard by kind or subject prefix:

    { "shards": [
        { "key": "kind=brain",   "store": "alias:models" },
        { "key": "kind=release", "store": "https://records.example/keystone" } ] }

Resolution consults local tiers first, then shards in declared order. A shard may be an alias (§9.3), a path, or a URI. An unreachable shard is `this_shard_unreachable` and never silently empty, because "no records" and "could not look" are different answers. A shard's records are still records: same identity, same verification, same tombstones.

Sharding is what lets a large tree keep its `.this/` small and put records where they belong - a database, a registry, another repository - without the spec growing a server.

## 12. Merging

Two records about the same subject merge by the **memstruct** contract, not by a rule invented here. The spec requires that a merge is a merge - it reports what it changed - and that an unresolvable conflict is a refusal, not a last-write-wins.

## 13. Naming and packaging

| surface | name | why |
| --- | --- | --- |
| directory | `.this/` | paths are not identifiers; ours by convention, no registry needed |
| manifest | `.this/this.json` | the spec declares itself inside its own root |
| repository | `dhaupin/this` | a repo name, not a symbol |
| packages | `this-core` | free on npm, PyPI and crates.io (404 on 2026-12-05) |
| Python / Rust module | `this_core` | each language's spelling |
| wire verbs | `this.put`, `this.get`, `this.resolve`, `this.verify` | a string is never a keyword |
| generated clients | a property (`yard.this.put`) or an accessor (`records.put`) | a keyword is only special in identifier position |

**No binding, package, module or import may be named `this`.** It is a keyword in JavaScript, Java, C#, PHP, Kotlin and Swift, and `import this` in Python already prints the Zen of Python.

## 14. Compatibility with 0.2.x

A 0.2 tree has `identity.md`, `guidance.md`, `scope.md` and namespaces at the root, and no manifest. It is a valid **L1** tree under 3.0 with no changes; its root-level namespaces are read as `private` until the tree moves them under a tier, which is a move, not a rewrite. Adding `this.json` makes it L2; adding a record makes it L3. Nothing in 0.2 is deprecated - the container is the part of the spec that was already right.

### 14.1 Migrations

The spec ships `migrations/` the way a database does: numbered, forward-only, one file per change, each saying what it does and how to undo it in prose. A tree records what it has applied:

    { "migrations": ["0001-root-namespaces-to-tiers"] }

- Migrations are ordered and idempotent; running one twice is not an error, it is a no-op.
- A tree that has not applied a migration its spec version requires is refused (`this_migration_unapplied`).
- A migration takes a snapshot first (§9.2). That is what snapshots are for, and it is the difference between a migration and a hope.
- The first migration is `0001-root-namespaces-to-tiers`, because 0.2 trees exist.

## 15. Forges: stamping, forging, cloning, artifacts

A **forge** is a producer that creates or mutates a tree: coreforge stamps a site, monoforge stamps a repository, creadev mints a marketing site. `.this` does not run a forge and does not define one. It lets a tree say what forged it, from what, and prove it afterwards - because a tree that cannot say what made it is a tree nobody can safely upgrade.

### 15.1 The origin record

Every stamped tree carries an `origin` record under a tier (usually `private/`):

    { "kind": "origin", "subject": "site",
      "forge": { "id": "coreforge", "version": "1.9.0" },
      "recipe": { "id": "site", "version": "2", "sha256": "..." },
      "inputs": { "sha256": "..." }, "outputs": { "sha256": "..." },
      "at": "...", "receipt": "sha256:...:receipt" }

It answers three questions in one place: what made this tree, from which template, and can I prove the result is the one that was made. `origin` is written once and never edited; a re-stamp is a new origin record, and the old one stays.

### 15.2 The recipe record

A `recipe` record names the template a forge used: its id, version, content hash, and which forge understands it. Recipes are records like anything else, so a tree can pin one, verify it, and keep it after the forge's own copy has moved on. A recipe that is not a record is a template nobody can audit.

### 15.3 Declaring forges

    { "forges": [ { "id": "coreforge", "version": ">=1.9.0", "recipe": "site@2" } ] }

A tree declares which forges may touch it. A forge that is not declared is refused (`this_forge_undeclared`), and a declared version that does not satisfy the range is `this_forge_version`. This is the dialect posture applied to producers: a tool says what it implements, a tree refuses what it does not have.

### 15.4 Operations

Four operations, one shape. Every one of them is receipt-bearing (§7.1): who ran it, with which forge version, from which recipe, producing which hash.

| operation | what it does | refusal on misuse |
| --- | --- | --- |
| `stamp` | create a tree from a recipe | `this_origin_missing` - a stamp with no origin record |
| `forge` | mutate an existing tree: sync, update, re-render | `this_origin_drift` - the tree no longer matches its origin |
| `clone` | copy a tree under a new identity | `this_stamp_clobber` - a clone onto a tree that already has an origin |
| `artifact` | produce a build artifact and record it | `this_record_missing` - an artifact with no record |

Three rules make them safe:

- **Idempotent.** A second stamp with the same inputs is a no-op, not a second origin. Running a forge twice must not produce two histories.
- **Merging, never clobbering.** Stamping into a tree that already has a `.this/` merges by the memstruct contract, or refuses without an explicit `--merge`. The adopter's context is the one thing a forge must never destroy.
- **An upgrade is a migration.** A new forge version produces a new origin record plus a migration (§14.1), never a silent rewrite of the tree.

### 15.5 Offline verification

`origin` and `recipe` carry hashes, so a tree can prove its lineage with no forge installed and no network. `this.verify` on an origin record recomputes the recipe hash and the outputs hash and reports `this_stale` when they disagree. A forge whose work cannot be verified offline is a forge nobody can audit, and the first thing an operator asks after an incident is "what made this and did it make the same thing twice".

### 15.6 What the spec does not do

It does not define recipes, template syntax, a forge's inputs, or how an artifact is built. A provider offers whatever it offers; the spec requires only that the tree records what happened, that the record verifies, and that a second run is a no-op rather than a second history. Recipes are a producer's business, exactly as `boot/` contents and snapshot lint are.

## 16. Security

- **A secret is never in a record.** `meta` is not a hiding place; a credential belongs in a secret reference, resolved by whatever holds it.
- **`local/` is not a trust boundary.** It is uncommitted, so it is unaudited. A tool that reads `local/` must say so.
- **Provenance is a disclosure.** A `public/` record's `producer` can leak more than its payload describes; a tree publishing records should assume `producer` is public too.

## 17. Non-goals

- `.this/` is not a package registry. Records describe artifacts; they do not host them.
- The spec does not police tool conventions, file formats inside namespaces, or how a tool renders a record.
- No server. A record store that needs a server is a different specification.

## 18. Quick start

    mkdir .this
    printf '# Project identity\n' > .this/identity.md
    printf '# How to work here\n' > .this/guidance.md
    printf '# In scope\n' > .this/scope.md

That is L1 and it is complete. To declare what the tree holds:

    cat > .this/this.json <<'JSON'
    { "spec": "3.0.0", "kinds": { "release": { "purpose": "a published artifact" } } }
    JSON

To record an artifact, put it under `<namespace>/boot/`, write its record under a tier, and verify the hash. To read a tree, read the manifest first, then the tiers, then the namespaces.

## 19. Open questions

1. **Is `staging/` a tier or a state?** Settled: a tier, with the mixed axis named. It is the only tier that answers readiness, it owes no tombstone, and nothing blessed may reference it.
2. **Do tiers nest namespaces, or sit beside them?** Settled: tiers nest namespaces. Nothing lives at the root but the manifest, so the path answers the audience question before the reader opens a file. The open part is what a 0.2 tree's root-level namespaces are called when it upgrades - legacy, read as `private`.
3. **Is a 0.2 tree tierless or `private` by default?** 3.0 says tierless: `private` is a claim the tree never made.
4. **Who may write `local/`?** Unspecified, and that is a gap worth closing before an agent writes one.
5. **Is `tombstone` a kind or a flag on a record?** 3.0 says kind, so the schema can be strict.
6. **What is the smallest useful `kinds/` schema dialect?** 3.0 assumes JSON Schema; a tree with no validator may not agree.
