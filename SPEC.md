# .this Specification - 3.0

**Status:** 3.0.0-rc1 (2026-12-05) - release candidate · **Rewrite:** from scratch; 0.2 is abandoned, not migrated · **Packages:** `this-core` · **Repository:** `dhaupin/.this`

## 0. What this is

A `.this/` directory is where a project keeps what it is, what it holds, and what was done to it - in one place, in shapes a machine can check.

It exists because every tool brings its own convention: `.cursorrules`, `.clinerules`, `.windsurfrules`, `CLAUDE.md`, `AGENTS.md`, `memory-bank/`, and hundreds more. The spec does not converge them. It contains them, and it adds the thing none of them have: a record of what the project holds, provable without a server.

`.this` is four things at once. A **lens**: it describes a tree without moving it, so adoption costs a symlink rather than a refactor. A **sanity check**: a record whose bytes drifted is stale and says so. An **interop surface**: any tool can read a state and a namespace without knowing which tool wrote them. And a **place for whatever** a project keeps, for any kind of project - a repository, a dataset, a game mod, a brain.

**Conformance is one sentence.** A tree is conformant when a doctor reports zero refusals for it. There is no ladder, no partial credit and no compatibility shim: a tree satisfies the spec or it does not, and the doctor's output is the whole verdict.

This is a **release candidate**. The shapes are frozen for implementers: every remaining TBA is additive, and can add a field, a code or a section, but cannot change a shape that exists here. Anything that would is 3.1.

3.0 defines the folder, the shapes, and the rules. It does not run anything, host anything, or enforce anything. **The rules are the product**: the spec ships the rules and the lint expectations that make them checkable, and an adopter that does not enforce them is not an adopter.

## 1. The folder

    .this/
      this.json        the manifest
      util/            tooling and scratch, never content
      public/          a state
      private/         a state
      local/           a state, never committed
      staging/         a state, explicitly disposable

Nothing else lives at the root. A state contains namespaces; a namespace contains data, an optional `boot/`, and optionally its own `snapshots/`. History is a namespace's, not the tree's: there is no tree-level `snapshots/`, because a capture belongs to the thing it captured.

    .this/private/keystone/
      identity.md guidance.md scope.md chain.md     data: flat, readable
      boot/keystone-p_<password>.svg                artifact: runs something
      snapshots/2026-12-05T21-40Z-9f2c/            history
        snapshot.json  brain.svg

## 2. Rules

1. **Nothing at the root but states, `util/` and the manifest.**
2. **A state is a claim about audience or readiness, and the path is the claim.** `public` means safe for a stranger to read; `staging` means not yet blessed.
3. **Never the payload.** A record names an artifact and proves it with a hash; the bytes stay where they were made.
4. **Provenance is required.** A record that cannot say what produced it is a file, not a record.
5. **A capture is immutable.** `boot/` is live and may change; `snapshots/` is history and may not.
6. **Deletion is recorded, never implied.** Silence is not a deletion; it is a bug that looks like one.
7. **Nothing blessed may reference staging.** A `public/` or `private/` record whose refs point into `staging/` is refused (`this_ref_staging`).
8. **One writer per fact.** The tool that knows a thing writes it; nobody re-derives what someone else wrote.
9. **One resolver.** Edges resolve through one grammar. A second resolver is how a graph becomes a pile.
10. **Adoption is one-way.** A consumer adopts the spec; the spec does not adopt a consumer's shape. What serves one tree is that tree's dialect, not a spec change.
11. **A tier is a group, not a scope.** A platform's free/pro/enterprise or dev/stage/prod is a taxonomy inside a scale. The spec never learns their names.
12. **The spec does not migrate anyone.** It states rules; adopters comply or they are not adopters.

## 3. States

| state | committed | means | reader |
| --- | --- | --- | --- |
| `public/` | yes | safe for a stranger | anyone |
| `private/` | yes | the project's own | collaborators |
| `staging/` | yes | not yet blessed, explicitly disposable | collaborators and runners |
| `local/` | **no** | this machine only | nobody else, ever |

`local/` must be gitignored. A record there has no history - the point, and the risk.

`staging/` is a landing pond, not a shelf. It holds work that must be shared and visible but is disposable: a candidate awaiting promotion, a brain mid-edit, a CI artifact that must not be blessed. A staging that is permanently full is a second `private` with a worse name.

**Promotion** moves a record from one state to another by **re-declaration** - re-put under the target state, sanitized, with a receipt (§8). Never a copy: a copy leaves two records with one identity and no way to say which is real.

**Obligations a tree takes on by using `staging/`.** These are declarations the spec requires and the adopter enforces:

1. production access from staging is scoped and read-only by default;
2. promotion sanitizes secrets, personal data and internal references, as a distinct step;
3. failure is fail-closed - when a workflow is unsure whether it may write, it does not write;
4. every staging artifact carries provenance, so a leaked draft is traceable;
5. nothing blessed references it (rule 7).

An obligation a tree declares and does not meet is `this_unsatisfied`. The spec cannot check a promise; it can require that the promise is a declaration a doctor can read.

**The staging flow.** Ingress is singular and reviewable; a gate runs before admission; approval is independent of authorship; others rebase and nobody force-pushes. A write declares the hash it expects to replace (`--if-match`), so a stale writer is refused (`this_stale_write`) rather than clobbering a collaborator. Realization promotes, and promotion empties the pond. Where a tree uses a branch model, the mapping is a `staging` branch, pull requests, CI, approval and no force-push - two implementations of one flow.

**Branches.** Nothing is written to `staging/` directly. A change is proposed on `.this/staging/<branch>/<namespace>/` and reaches the pond by merging into `staging/main/`, which advances by fast-forward only. A write to `main` is refused (`this_branch_write_main`). A branch is deleted after promotion; a branch that survives its promotion is a second pond.

## 4. The five types

| type | what it is | example |
| --- | --- | --- |
| **state** | where content stands | `public/`, `private/`, `local/`, `staging/` |
| **namespace** | who produced it | `private/keystone/`, `public/cursorrules/` |
| **boot** | an artifact that runs something | `keystone/boot/keystone-p_x.svg` |
| **snapshots** | history | `private/keystone/snapshots/<id>/snapshot.json` |
| **records** | what the tree holds | a release, a brain, a subscription, a receipt |

Five, not more. A new need either fits one of these or it is not this spec's business.

## 5. The manifest

`.this/this.json`:

    {
      "spec": "3.0.0",
      "states": ["public", "staging", "private", "local"],
      "kinds": {
        "brain":   { "purpose": "an encrypted agent brain", "schema": "kinds/brain.schema.json" },
        "release": { "purpose": "a published artifact",     "schema": "kinds/release.schema.json" }
      },
      "dialects": { "core": { "version": "3.0.0" } },
      "taxonomy": { "scale": "project", "groups": ["dev", "stage", "prod"] },
      "forges": [ { "id": "coreforge", "version": ">=1.9.0" } ]
    }

- `spec` is the grammar version, not the tree's version.
- `kinds` declares what the tree may hold. An undeclared kind is refused. A kind without a `purpose` is refused: a kind nobody can explain is a folder. A kind without a `schema` is refused at declaration.
- `states` may be omitted; the default four apply.
- `taxonomy` is optional and native (§12).
- Unknown fields are refused rather than ignored, so a typo cannot silently disable a rule.

## 6. The record

    {
      "id": "sha256:9f2c...:brain",
      "kind": "brain",
      "subject": "keystone",
      "producer": "vant horcrux create 0.4.1",
      "at": "2026-12-05T21:40:00Z",
      "payload": { "sha256": "9f2c...", "mediaType": "image/svg+xml",
                   "location": "private/keystone/boot/keystone-p_<password>.svg" },
      "meta": { "bytes": 48213 },
      "refs": [ { "rel": "derived-from", "id": "sha256:11ab...:transcript" } ]
    }

- `subject` is what the record is about; `producer` is what made it. Both required, and they are not the same.
- `location` is relative to the `.this/` root unless it is an absolute URI.
- `meta` is free-form and never holds a secret.
- `refs` is the edge list, resolved by the one resolver (§9).
- A record file lives at `.this/<state>/<namespace>/<kind>/<subject>.json`. That is the only record path; snapshots and branches are the two named exceptions, both stated where they are defined.

**Identity:** `id = "sha256:" + hex(sha256(payload bytes)) + ":" + kind`. Content-addressed and kind-scoped: the same bytes under the same kind is the same record; the same bytes under two kinds are two records, because a kind carries a schema and the schema is part of what the thing is.

Two records may not share an id (`this_duplicate_id`). Identity is content-addressed, so a duplicate is either a copy that should be a reference or a collision that should stop the build.

## 7. Lifecycle

**put -> resolve -> verify.**

| step | what it does | refusal |
| --- | --- | --- |
| put | the record is validated against its kind, content-addressed, and written under a state | `this_kind_undeclared`, `this_schema_invalid`, `this_payload_missing` |
| resolve | `refs` resolve through the one grammar | `this_ref_unresolved` |
| verify | the payload still hashes to `payload.sha256` and the record still matches its schema | `this_stale` |

A tool that writes a record without verifying it has written a claim, not a record.

An artifact under a `boot/` with no record is refused (`this_record_missing`). The record is the only thing that can say what the artifact is and prove the bytes are still the bytes.

## 8. Receipts

Every state change that matters produces a receipt: who, what, when, from where, and the hash of what moved. A promotion, a merge into `staging/main`, a tombstone, a clone, a move.

    { "id": "sha256:...:receipt", "kind": "receipt", "subject": "keystone",
      "producer": "this-core 3.0.0", "at": "...",
      "payload": { "sha256": "<hash of the receipt body>",
                   "location": "private/receipts/keystone-promote.json" },
      "meta": { "action": "promote", "from": "staging/keystone-v2", "to": "private",
                "moved": "sha256:...", "by": "dhaupin" } }

- A promotion without a receipt is refused (`this_receipt_missing`).
- Receipts are append-only; a correction is another receipt.
- A receipt names the hash of what it moved, so the claim and the bytes can be checked against each other.

This is the audit spine. "Who put this here" is the first question an operator asks and the one most tools cannot answer.

## 9. Tombstones

A content-addressed store has no version history, so deletion cannot be a new version of anything. Deletion is a record:

    { "id": "sha256:<hash of the tombstone body>:tombstone", "kind": "tombstone",
      "subject": "keystone", "producer": "...", "at": "...",
      "payload": { "sha256": "<hash of the tombstone body>",
                   "location": "private/tombstones/keystone.json" },
      "meta": { "reason": "superseded by keystone-2" } }

`tombstone` is a reserved kind every tree declares. Its identity hashes the tombstone body rather than a subject payload, because there is no payload - that is the one exception to rule 3, and it is why a tombstone is a record of absence rather than a record of a thing.

A subject with a tombstone is **deleted**. A subject that is merely absent is **unresolved**. Those are different facts and must not be reported as each other.

## 10. Snapshots

`boot/` is live; `snapshots/` is history. A snapshot is a backup, a capture, an export, a dump, a pre-change state - whatever a tool produced at a moment in time.

    .this/<state>/<namespace>/snapshots/<id>/
      snapshot.json     the record
      <payload>         whatever the tool produced

- `<id>` is `YYYY-MM-DDTHH-MMZ-<sha256[:12]>`: the time, and the first bytes of the payload hash, so a capture verifies without trusting the folder name.
- A snapshot is immutable: added, never edited. Correcting one means adding another.
- `snapshot.json` is linted, not owned: kind, subject, payload hash, time and a `captured-from` ref are the minimum. Beyond that is the producer's business.
- Retention is the adopter's business. A spec that owns retention becomes a backup product.

**Migrations live here.** The spec does not migrate anyone, but a tool that changes a tree takes a snapshot first and records what it changed. That is how a rewrite stays honest: the old state is evidence, not a compatibility clause.

## 11. Aliases

Nobody moves their files for an untested folder. An alias lets `.this/` describe a directory it does not own.

    # symlink
    .this/private/keystone -> ../../../models/public/keystone

    # pointer file, where symlinks do not survive (zips, CI caches, Windows)
    .this/private/keystone.this-alias
    { "target": "../../../models/public/keystone", "mode": "read-only" }

- **Resolution happens before any read.** A record's `location` may name the alias path or the target; both must verify to the same hash or the record is stale.
- **`mode` is `read-only` by default.** A write through a read-only alias is refused (`this_alias_read_only`). A `.this/` describing an existing directory must not be able to corrupt it by accident.
- **An alias is not a state.** `.this/private/keystone` pointing at `models/public/keystone` does not make the target public. The state is the path, not the target.
- **No chains.** A target may not itself be an alias (`this_alias_cycle`); depth is one.
- **Provenance records the hop.** A record written through an alias names the target in `meta.alias`.
- The pointer form sits **beside** the aliased name (`keystone.this-alias`), never inside it - the alias occupies the path it names.

**Evidence aliases.** A tree may point at evidence it does not own - a build log, an audit export, a test report - with the same alias shape. The results folder itself is out of scope; the link is not. An evidence link carries its own fields, so a reader knows what it proves without opening the target:

    "meta": { "evidence": { "what": "build log for release 1.9.0",
                            "sha256": "<hash of the target, when known>",
                            "expires": "2027-01-01T00:00:00Z" } }

`what` is required - an evidence link that does not say what it proves is a path. `sha256` is optional because a log may still be being written; `expires` is optional because some evidence is permanent.

## 12. Scale, taxonomy, nodes

A platform does not have one scope. It has a machine, a workspace, a project, a package, an artifact - and inside each, its own tiers of service or environment. The spec runs at every level without learning any of those names.

- **A scale** is a level of scope. A tree declares the scale it occupies and may declare children at a smaller scale.
- **A taxonomy** is the declared set of groups at a scale: `dev`, `stage`, `prod`; `free`, `pro`, `enterprise`. Groups are the adopter's vocabulary, carried in the manifest, never interpreted by the spec.
- **A node** is an addressable member at a scale: a record, a tree, a store, a forge target, an evidence link.
- **An edge** is a relation between nodes, resolved by the one grammar.

Everything that looked like a separate feature is an instance of those four:

| feature | it is |
| --- | --- |
| sharding | a node group by key |
| mesh | nodes and edges across scales |
| pod | a group at one scale |
| cascade | a parent scale and a child scale |
| remote or virtualized store | node addressing (alias, path, URI) |
| traveler or ISO trace | nodes, edges and receipts |

**Resolution order** is local first, then declared groups, then declared nodes in order. An unreachable node is `this_node_unresolved` and never silently empty, because "no records" and "could not look" are different answers.

**Canonical is by hash, not by node.** Two nodes holding one subject are not a conflict to resolve: the payload hash decides. A node that returns bytes which do not match `payload.sha256` is `this_stale`, and the tree keeps the copy that verifies. No node is authoritative - the hash is. That is what makes remote and virtualized stores safe to add: trust is in the arithmetic, not in the endpoint.

**No machine paths in a committed manifest.** A cascade entry like `~/.this` is refused (`this_schema_invalid`) in anything committed, because a home path is true on one machine and a lie on every other. Machine-local cascade belongs in `local/`, which is not committed, and a manifest that needs it declares it there. A scale that declares children may not cycle (`this_scale_cycle`). A taxonomy that names a state is refused (`this_taxonomy_invalid`), because a group is not a place.

## 13. Dialects

A manifest that cannot say "this group speaks a different schema" is a straightjacket.

    "dialects": { "core":    { "version": "3.0.0" },
                  "staging": { "version": "3.0.0",
                               "schemas": { "candidate": "kinds/candidate.schema.json" } },
                  "vant":    { "version": ">=0.4", "optional": false } }

- A dialect is `{ version, schemas?, optional? }`. An unknown id with `optional: false` is refused (`this_dialect_unknown`); a version outside the range is `this_dialect_version`.
- Schemas resolve **per state first, then per tree**.
- A dialect may **add** kinds and **tighten** a schema. It may not remove a kind or loosen one; loosening is a spec version.
- Plugins, adapters and connectors identify themselves by dialect id.
- Dialect ids may not take a reserved word - a state name, `boot`, `snapshots`, `util`, `main` (`this_dialect_reserved`).
- **Dialect id form.** A core or family dialect is a bare lowercase id (`core`, `vant`, `tresridge`). A third-party dialect must be namespaced: `x-<owner>-<name>`, so a vendor cannot squat a family name and an operator can tell at a glance which ids are ours. Hashes were considered and rejected: an id exists to be read in a manifest by a person at 2am.

## 14. Forges

A forge creates or mutates a tree: coreforge stamps a site, monoforge stamps a repository, creadev mints one. The spec does not define a forge; it lets a tree say what forged it and prove it afterwards.

**Origin record**, written once, never edited:

    { "kind": "origin", "subject": "site", "producer": "coreforge 1.9.0", "at": "...",
      "payload": { "sha256": "<hash of the origin body>",
                   "location": "private/origin/site.json" },
      "meta": { "forge": { "id": "coreforge", "version": "1.9.0" },
                "recipe": { "id": "site", "version": "2", "sha256": "..." },
                "inputs": { "sha256": "..." }, "outputs": { "sha256": "..." } } }

**Operations**, each with a receipt:

| operation | meaning | refusal on misuse |
| --- | --- | --- |
| `stamp` | create a tree from a recipe | `this_origin_missing` |
| `clone` | copy a tree under a new identity | `this_clone_origin_missing` |
| `move` | change a tree's location or ownership | `this_move_unrecorded` |
| `fork` | branch a tree's history from a point | `this_fork_point_unknown` |

- **Idempotent.** A second stamp with the same inputs is a no-op, not a second history.
- **Merging, never clobbering.** Stamping into a tree that already has a `.this/` merges by the memstruct contract, or refuses without an explicit `--merge`.
- **A new forge version is a snapshot plus an origin record**, never a silent rewrite.
- **Declared forges only.** A forge not listed in the manifest is refused (`this_forge_undeclared`); a declared forge at a version outside its range is `this_forge_version`.
- **Drift is detectable.** A tree that no longer matches its origin is `this_origin_drift`, and `verify` reports it rather than repairing it.

**Offline verification.** Origin and recipe carry hashes, so a tree proves its lineage with no forge installed and no network. A forge whose work cannot be verified offline is one nobody can audit.

## 15. Registry

A `.this/` has no name of its own: two projects both have one. The registry gives a tree an identity, so names resolve, collisions are visible, and a stranger's folder can be cited rather than ignored.

### 15.1 Identity is derived, names are claimed

Every `.this/` has an identity from birth, whether or not anyone names it:

    identity = this:sha256:<content root>

The **content root** is a Merkle hash over the manifest and the declared records, and it **excludes `local/` and `util/`**:

    contentRoot = sha256( manifest.sha256 ||
                          sort( kind + ":" + subject + ":" + payload.sha256 for every record ) )

Triples sort byte-wise and identical triples are deduplicated, so a record that appears twice contributes once; a subject with two payloads contributes two triples and therefore a different root.

Excluding `local/` is the whole property, not a detail: a root that includes machine-local content changes per machine, which would make every claim unverifiable. `util/` is excluded for the same reason - tooling is not content.

A **name** is a claim layered on the identity: `@scope/name`. A tree without a claim reports as `this:unclaimed` and is still addressable by identity. That is what capture means - the tree was never invisible.

### 15.2 The claim record

    { "id": "sha256:...:claim", "kind": "claim", "subject": "@dhaupin/keystone",
      "producer": "this-core 3.0.0", "at": "...",
      "payload": { "sha256": "...", "location": "private/claims/@dhaupin/keystone.json" },
      "meta": { "identity": "this:sha256:...", "claimant": "dhaupin",
                "proof": { "kind": "repo", "ref": "dhaupin/keystone@main" },
                "supersedes": null } }

- A claim maps a **name** to an **identity**. The identity never changes; a name may be re-pointed, and every re-point is another claim with `supersedes` set, so the history of a name is legible.
- `proof.kind` is one of `repo`, `signed`, `hosted`, `none`. The spec defines the kinds; the registry decides which it accepts. `none` is legal, and a registry that accepts it is stating that it does not verify.
- A claim is a record: content-addressed, append-only, verifiable offline.

### 15.3 The registry is an ordered claim list

    registry/
      index.json     { "entries": [ { "name", "identity", "claim", "at", "seq" } ] }
      chain.json     seq / prev / hash, one per accepted claim

It may live as a file in a repository, as its own repository, or behind a service. The spec defines the entry shape and the ordering rule; it hosts nothing.

### 15.4 Collision and drift

- **First claim wins within a registry.** A second claim on a name is `this_name_taken` unless it supersedes with an accepted proof.
- **Names are unique per registry, not globally.** A tree may be claimed in a private registry and a public one; a conflict between registries is visible, not resolved by the spec.
- **Drift is detectable.** A tree whose content root no longer matches its claim is `this_identity_drift`; the claim does not silently follow.
- **`this` is reserved** for the spec itself, in every registry.

### 15.5 Name syntax

`@scope/name`, lowercase, 2-64 characters, `[a-z0-9._-]`, and no reserved word: a state name, `boot`, `snapshots`, `util`, `main`, `this`.

### 15.6 Refusals

`this_name_invalid`, `this_name_taken`, `this_claim_unproven`, `this_identity_drift`, `this_registry_unreachable`, `this_claim_cycle`.

### 15.7 TBA

Whether a claim may point at a subtree rather than a whole `.this/`. Whether the registry index is signed as a whole. How a registry is discovered - it is a node, so §12 answers it.

## 16. Secrets

A record may reference a secret. It may never carry one.

### 16.1 The reference shape

    "meta": { "secretRef": { "kind": "env",      "ref": "KEYSTONE_PASSWORD",        "fingerprint": "sha256:ab12..." } }
    "meta": { "secretRef": { "kind": "file",     "ref": "~/.config/this/keystone.key" } }
    "meta": { "secretRef": { "kind": "provider", "ref": "vault://team/keystone" } }

- Three kinds only: `env`, `file`, `provider`. A provider is an adopter's business; the spec requires only that whoever runs the tree can resolve it.
- `fingerprint` is optional: a truncated hash of the secret value, so a resolver can prove it resolved the **right** secret without the record holding one. A mismatch is `this_secret_fingerprint_mismatch`.
- **Resolution happens at use, not at put.** A record is valid whether or not the secret is present; a tree that cannot resolve it refuses the operation, not the record. That is what lets a record travel without its key.

### 16.2 Never a value

A record carrying a value-shaped secret is refused (`this_secret_in_record`). Detection is lint, and the lint has three passes:

1. known prefixes - provider token shapes, PEM headers, `ghp_`, `sk-`, and the rest of the list a validator carries;
2. entropy - a long high-entropy string in `meta`;
3. **name shape** - a `meta` key matching `(password|token|secret|key|credential)` must be a `secretRef` object, never a string.

The third pass is the one that catches the honest mistake. The first two will not catch everything, and the spec says so rather than promising a guarantee: a lint is a net, not a wall.

### 16.3 Encrypted artifacts

A `boot/` artifact may be encrypted. Its record carries `meta.encrypted: true` and a `secretRef`; the key never lives inside the artifact. A filename that embeds a password - vant's `keystone-p_<password>.svg` - is a producer's convention for a single-user brain, not a security property, and the spec does not treat it as one.

### 16.4 Suggestions, not enforcement

The spec defines the reference shape and the refusal. It does not resolve secrets, because a spec that resolves secrets is a secret store. Models and suggestions belong to adopters; enforcement belongs to whoever runs the tree.

### 16.5 Refusals

`this_secret_in_record`, `this_secret_unresolved`, `this_secret_fingerprint_mismatch`.

### 16.6 TBA

Whether `secretRef` lives in `meta` or gets its own top-level field. Whether a `provider` kind needs a registered adapter or is just a URI.

## 17. Permissions

Permissions attach to what the tree already declares: nodes, groups and records. Nothing here is a parallel system.

### 17.1 A principal is a node

A principal is a person, an agent or a service, addressed as a node (§12) and identified by a registry identity (§15) or a local name. "Who" is answerable in the same vocabulary as "what".

### 17.2 Roles

    "roles": {
      "maintainer":  { "may": ["put:private", "promote:staging->private", "claim", "forge"] },
      "contributor": { "may": ["put:staging"] },
      "auditor":     { "may": ["verify", "read:private"] } }

### 17.3 Permissions

A permission is `<verb>:<scope>`. Verbs: `put`, `promote`, `claim`, `forge`, `approve`, `escalate`, `verify`, `read`, `delete`. A scope is a state, a namespace, or a taxonomy group - never a free string, so a typo cannot widen a grant.

**Where it is enforced.** Two places, and they are different jobs. The **doctor** checks that roles, grants, approvals and escalations are well formed and in date - it can see a grant that expired, and it reports it. **`this-core` enforces on the write path** - it is the only thing that sees the principal at the moment of the `put` or `promote`, so it is the only thing that can refuse `this_permission_denied`. An adopter that routes writes through its own gate may enforce there instead, provided it refuses the same codes: the spec cares that the refusal happens, not which process says it.

### 17.4 Grants

A grant is a record binding a principal to a role, with a grantor, a time and an optional expiry. A revocation is another grant record with `revoked: true`. Grants are append-only like everything else: the history of who could do what is the point.

### 17.5 Approvals and escalations

A **promotion** requires an approval record naming the subject, the transition, the approver and the hash of what was approved. A promotion without one is `this_approval_missing`.

An **escalation** is a record with a scope, a reason, an approver and an expiry - how an operator says "this may pass the gate until Friday":

    { "kind": "escalation", "subject": "keystone", "producer": "...", "at": "...",
      "meta": { "scope": "promote:staging->private", "by": "dhaupin",
                "reason": "incident 412", "expires": "2026-12-12T00:00:00Z" } }

- An expired escalation is refused **at use** (`this_escalation_expired`), not at creation. A rule that only checks on write is a rule that stops being true quietly.
- An escalation naming a scope the tree does not declare is `this_escalation_scope`.
- An escalation is a receipt's subject, so "who let this through, and why" is answerable from the records alone.

### 17.6 Refusals

`this_role_unknown`, `this_permission_denied`, `this_grant_expired`, `this_grant_revoked`, `this_approval_missing`, `this_escalation_expired`, `this_escalation_scope`.

### 17.7 TBA

Whether a principal may hold a role that lets it approve its own promotion. Whether an escalation may be authored by the person it unblocks - the argument against is that it is then a self-serve waiver. Whether roles are declared per namespace or per tree.

## 18. Refusals

Every refusal is a named code, and a code exists here before it is thrown.

| code | when |
| --- | --- |
| `this_kind_undeclared` | a record's kind is not in the manifest |
| `this_schema_invalid` | a record or manifest fails its schema |
| `this_payload_missing` | a record names bytes that are not there |
| `this_ref_unresolved` | a ref target does not resolve |
| `this_stale` | a payload no longer hashes to its record |
| `this_stale_write` | a write's `--if-match` no longer matches |
| `this_branch_write_main` | a write targets `staging/main` directly |
| `this_ref_staging` | a blessed record references staging |
| `this_receipt_missing` | a state change with no receipt |
| `this_record_missing` | an artifact with no record |
| `this_duplicate_id` | two records share one id |
| `this_node_unresolved` | a declared node cannot be reached |
| `this_scale_cycle` | scale declarations form a cycle |
| `this_taxonomy_invalid` | a taxonomy names a state or an undeclared group |
| `this_dialect_unknown` | a required dialect is not implemented |
| `this_dialect_version` | a dialect version is outside its range |
| `this_dialect_reserved` | a dialect id takes a reserved word |
| `this_forge_undeclared` | a forge not listed in the manifest |
| `this_forge_version` | a forge version is outside its range |
| `this_origin_missing` | a stamp produced no origin record |
| `this_origin_drift` | a tree no longer matches its origin |
| `this_clone_origin_missing` | a clone with no source origin |
| `this_move_unrecorded` | a move with no receipt |
| `this_fork_point_unknown` | a fork from a hash that is not there |
| `this_alias_read_only` | a write through a read-only alias |
| `this_alias_cycle` | an alias points at an alias |
| `this_name_invalid` | a claim's name breaks the syntax or takes a reserved word |
| `this_name_taken` | a second claim on a name without a valid supersede |
| `this_claim_unproven` | a claim's proof kind is not accepted by the registry |
| `this_identity_drift` | a tree's content root no longer matches its claim |
| `this_registry_unreachable` | a declared registry cannot be read |
| `this_claim_cycle` | a claim supersedes itself through a chain |
| `this_secret_in_record` | a record carries a value-shaped secret |
| `this_secret_unresolved` | a secret reference cannot be resolved at use |
| `this_secret_fingerprint_mismatch` | a resolved secret does not match its fingerprint |
| `this_role_unknown` | a manifest names a role it does not declare |
| `this_permission_denied` | a principal lacks the permission for the operation |
| `this_grant_expired` | a grant's expiry has passed |
| `this_grant_revoked` | a grant has been revoked |
| `this_approval_missing` | a promotion with no approval record |
| `this_escalation_expired` | an escalation's expiry has passed at use |
| `this_escalation_scope` | an escalation names a scope the tree does not declare |
| `this_unsatisfied` | a declared obligation is not met |

### 18.1 The doctor

Conformance (§0) is "a doctor reports zero refusals", so the doctor is part of the contract, not an implementation detail.

    this doctor [path] [--json]

- **Input:** a tree, or the current directory. It reads the manifest first and stops if the manifest itself is invalid (`this_schema_invalid`), because every later check depends on it.
- **Output:** every refusal it finds, as `{ code, where, detail }`. A code is only ever one from this index; a doctor that invents one is not a doctor.
- **Exit:** `0` when zero refusals, `1` when one or more, `2` when the tree cannot be read at all. `2` is not a conformance result - it means the doctor could not answer.
- **Order:** deterministic. Manifest, then states, then records, then refs, then receipts and tombstones. Two runs on an unchanged tree print the same bytes, so a diff means a change.
- **Scope:** the doctor reports. It does not repair, migrate or promote. A doctor that fixes things is a forge.

An adopter may add refusals in a dialect or a profile; it may not remove one, and it must name every addition in its own index so `this doctor` output stays greppable.

## 19. Non-goals

- Not a package registry, not a server, not a service, not a vendor.
- Does not define recipes, template syntax, artifact builds, retention policy or a sandbox.
- Does not police what is inside a namespace.
- Does not migrate anyone, and keeps no compatibility clause for a prior spec.

## 20. Open questions

1. **Remote node trust** - how content is sifted and applied without clobbering, and which copy is canonical.
2. **Dialect ids** - reserved list only, or also a hash or namespace form.
3. **`~/.this` in a committed manifest** - portability and offline proof.
4. **Evidence aliases** - the link shape, once the results folder stays out of scope.
5. **Our own manifest** - this repository's `this.json` must carry schemas for every kind it declares.
6. **Registry TBA** - subtree claims, signing the index as a whole, discovery through nodes (§15.7).
7. **Secrets TBA** - `secretRef` placement, provider adapters (§16.6).
8. **Permissions TBA** - self-approval, escalation authorship, role scope (§17.7).
