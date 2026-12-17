# Circle-back design: registry, secrets, permissions

Proposals, not spec text. Each one states the shape, the refusals it needs and the decisions it leaves to the owner. Registry first, because records, nodes and forges all reference identities.

## 1. Registry

**The problem.** A `.this/` has no name of its own. Two projects both have `.this/`, and nothing distinguishes them. Records reference subjects, nodes reference members, forges reference trees - all of them need an identity, and today there is none.

**The core idea: identity is derived, names are claimed.** Every `.this/` has an identity from birth, whether or not anyone ever names it: the **content root**, a Merkle hash over the manifest and the records it declares. A name is a claim layered on top, and the claim is a record. That means a stranger's `.this/` can be referenced and verified the moment it exists, which is what "capture randos" actually requires.

    identity = this:sha256:<content root>
    name     = @scope/name        (a claim, not an identity)

**The claim record.**

    { "id": "sha256:...:claim", "kind": "claim", "subject": "@dhaupin/keystone",
      "producer": "this-core 3.0.0", "at": "...",
      "payload": { "sha256": "...", "location": "private/claims/@dhaupin/keystone.json" },
      "meta": { "identity": "this:sha256:...", "claimant": "dhaupin",
                "proof": { "kind": "repo", "ref": "dhaupin/keystone@main" },
                "supersedes": null } }

- A claim maps a **name** to an **identity**. The identity never changes; a name may be re-pointed, and every re-point is another claim with `supersedes` set.
- `proof` is how a claim is checkable without a service: a repository ref, a signed statement, or a hosted file. The spec defines the kinds; the adopter decides which kinds it accepts.
- A claim is a record, so it is content-addressed, append-only and verifiable offline like everything else.

**The registry is an ordered claim list, not a server.** A registry is a hash-chained sequence of claims - the same shape as a receipt chain - and it may live as a file in a repository, as its own repository, or behind a service. The spec defines the entry shape and the ordering rule; it does not host anything.

    registry/
      index.json          { "entries": [ { "name", "identity", "claim", "at" } ] }
      chain.json          seq / prev / hash, one per accepted claim

**Collision and capture.**

- **First claim wins within a registry.** A second claim for the same name is refused (`this_name_taken`) unless it supersedes the first and carries a proof the registry accepts.
- **An unnamed tree is not invisible.** It is addressable by `this:sha256:<root>` and reports as `this:unclaimed`. Capture means it can be named later, or cited by identity now.
- **Identity drift is detectable.** A tree whose content root no longer matches its claim is `this_identity_drift`, and the claim does not silently follow.

**Name syntax.** `@scope/name`, lowercase, 2-64 characters, `[a-z0-9._-]`, and no reserved word: a state name, `boot`, `snapshots`, `util`, `main`, `this`.

**Refusals.** `this_name_invalid`, `this_name_taken`, `this_claim_unproven`, `this_identity_drift`, `this_registry_unreachable`, `this_claim_cycle` (a claim superseding itself through a chain).

**Decisions owed.** Is the content root over the manifest plus records, or over the whole `.this/` tree? Is a name globally unique or per registry? Does a claim need a proof at all for a local-only tree?

## 2. Secrets

**The shape, not the store.** A record may reference a secret; it may never carry one.

    "meta": { "secretRef": { "kind": "env", "ref": "KEYSTONE_PASSWORD" } }
    "meta": { "secretRef": { "kind": "file", "ref": "~/.config/this/keystone.key" } }
    "meta": { "secretRef": { "kind": "provider", "ref": "vault://team/keystone" } }

- Three kinds only: `env`, `file`, `provider`. A provider is an adopter's business; the spec only requires that the reference is resolvable by whoever runs the tree.
- **A record with a value-shaped secret is refused** (`this_secret_in_record`). Detection is lint: a known-prefix scan plus a high-entropy heuristic. It will not catch everything, and the spec says so rather than promising a guarantee.
- **A `boot/` artifact may be encrypted**; the key reference lives outside the artifact, in the record's `meta` or in the adopter's own secret store. The vant filename convention stays vant's convention.
- **The spec offers suggestions and models; ops and providers enforce.** No secret resolution is specified, because a spec that resolves secrets is a secret store.

**Decisions owed.** Does `secretRef` belong in `meta` or in its own field? Is an unresolvable reference a refusal at put time or at use time?

## 3. Staging permissions and escalations

**What may promote.** A promotion requires an **approval record**: `kind: approval`, naming the subject, the from and to states, the approver, the time, and the hash of what was approved. A promotion without one is `this_approval_missing`.

**Escalations.** An escalation is a record with a scope, a reason, an approver and an **expiry**. It is how an operator says "this may pass the gate until Friday".

    { "kind": "escalation", "subject": "keystone", "producer": "...", "at": "...",
      "meta": { "scope": "promote:staging->private", "by": "dhaupin",
                "reason": "incident 412", "expires": "2026-12-12T00:00:00Z" } }

- An escalation that has expired is refused at use (`this_escalation_expired`), not at creation. A rule that only checks on write is a rule that stops being true quietly.
- An escalation that names a scope the tree does not declare is `this_escalation_scope`.
- Every escalation is a receipt's subject, so "who let this through, and why" is answerable from the record alone.

**Decisions owed.** Can an escalation approve its own author? Is a scope a string or a structured pair of states? Do escalations belong in `private/` only, or may an operator put them in `public/` as evidence?

## 4. Still open

Remote node trust and canonical copies, dialect ids (reserved list versus hash), `~/.this` in a manifest, evidence alias shape, and our own `kinds/` schemas. Each one is smaller than the registry and waits on it, because all of them name things.
