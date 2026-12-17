# Circle-back design: registry, secrets, permissions

Proposals, not spec text. Each states the shape, the refusals, and what is still TBA. Registry first, because records, nodes, forges and roles all reference identities.

## 1. Registry

**Problem.** A `.this/` has no name of its own: two projects both have `.this/`, and nothing distinguishes them.

**Core idea: identity is derived, names are claimed.** Every `.this/` has an identity from birth - a content root over what it declares - so a stranger's folder is referenceable before anyone names it. A name is a claim layered on top, and a claim is a record.

    identity = this:sha256:<content root>
    name     = @scope/name        (a claim, not an identity)

**The content root.** Merkle over the manifest and the declared records, excluding `local/` and `util/`:

    contentRoot = sha256( manifest.sha256 ||
                          sort( kind + ":" + subject + ":" + payload.sha256 for every record ) )

Excluding `local/` is not a detail - it is the whole property. A root that includes machine-local content changes per machine, which would make every claim unverifiable. `util/` is excluded for the same reason: tooling is not content.

**The claim record.**

    { "id": "sha256:...:claim", "kind": "claim", "subject": "@dhaupin/keystone",
      "producer": "this-core 3.0.0", "at": "...",
      "payload": { "sha256": "...", "location": "private/claims/@dhaupin/keystone.json" },
      "meta": { "identity": "this:sha256:...", "claimant": "dhaupin",
                "proof": { "kind": "repo", "ref": "dhaupin/keystone@main" },
                "supersedes": null } }

- A claim maps a **name** to an **identity**. Identity never changes; a name may be re-pointed, and every re-point is another claim with `supersedes` set, so the history of a name is legible.
- `proof` kinds: `repo`, `signed`, `hosted`, `none`. The spec defines the kinds; the adopter decides which it accepts. `none` is legal, and a registry that accepts `none` is saying it does not verify - which is a decision, not a loophole.
- A claim is a record: content-addressed, append-only, verifiable offline.

**The registry is an ordered claim list, not a server.**

    registry/
      index.json     { "entries": [ { "name", "identity", "claim", "at", "seq" } ] }
      chain.json     seq / prev / hash, one per accepted claim

It may live as a file in a repository, as its own repository, or behind a service. The spec defines the entry shape and the ordering rule; it hosts nothing.

**Collision and capture.**

- **First claim wins within a registry.** A second claim on a name is `this_name_taken` unless it supersedes with an accepted proof.
- **Names are unique per registry, not globally.** A tree may be claimed in a private registry and a public one; a conflict between registries is visible, not resolved by the spec.
- **An unnamed tree is unclaimed, not invisible.** It is addressable by `this:sha256:<root>` and reports as `this:unclaimed`. Capture means it can be named later or cited by identity now.
- **Drift is detectable.** A tree whose root no longer matches its claim is `this_identity_drift`; the claim does not silently follow.
- **`this` is reserved** for the spec itself, in every registry.

**Name syntax.** `@scope/name`, lowercase, 2-64 chars, `[a-z0-9._-]`, no reserved word (a state name, `boot`, `snapshots`, `util`, `main`, `this`).

**Refusals.** `this_name_invalid`, `this_name_taken`, `this_claim_unproven`, `this_identity_drift`, `this_registry_unreachable`, `this_claim_cycle`.

**TBA.** Whether a claim may point at a subtree rather than a whole `.this/`. Whether the registry index is signed as a whole. How a registry is discovered (it is a node, so §12 should answer it).

## 2. Secrets

**The shape, not the store.** A record may reference a secret; it may never carry one.

    "meta": { "secretRef": { "kind": "env", "ref": "KEYSTONE_PASSWORD", "fingerprint": "sha256:ab12..." } }
    "meta": { "secretRef": { "kind": "file", "ref": "~/.config/this/keystone.key", "fingerprint": "sha256:..." } }
    "meta": { "secretRef": { "kind": "provider", "ref": "vault://team/keystone", "fingerprint": "sha256:..." } }

- Three kinds only: `env`, `file`, `provider`. A provider is an adopter's business.
- **`fingerprint` is optional and useful.** It is a truncated hash of the secret value, so a resolver can prove it resolved the *right* secret without the record holding one. A mismatch is `this_secret_fingerprint_mismatch`.
- **Resolution happens at use, not at put.** A record is valid whether or not the secret is present; a tree that cannot resolve it refuses the operation, not the record.
- **A value-shaped secret is refused** (`this_secret_in_record`) by lint: known prefixes, entropy, and a rule that a `meta` key matching `(password|token|secret|key|credential)` must be a `secretRef` object, never a string. Detection will not catch everything, and the spec says so rather than promising a guarantee.
- **A `boot/` artifact may be encrypted.** The artifact's record carries `encrypted: true` and a `secretRef`; the key never lives inside the artifact. Vant's filename convention stays vant's convention.
- **Suggestions and models, not enforcement.** No secret resolution is specified, because a spec that resolves secrets is a secret store.

**Refusals.** `this_secret_in_record`, `this_secret_unresolved`, `this_secret_fingerprint_mismatch`.

**TBA.** Whether `secretRef` lives in `meta` or gets its own top-level field. Whether a `provider` kind needs a registered adapter or is just a URI.

## 3. Permissions and roles

**Leverage, not invention.** The tree already declares a taxonomy (§12), nodes are addressable, and records carry provenance. Roles attach to those instead of introducing a parallel system.

- **A principal** is a node: a person, an agent, a service. Its identity is a registry identity (§1) or a local name, so "who" is answerable in the same vocabulary as "what".
- **A role** is a named capability set, declared in the manifest:

      "roles": {
        "maintainer": { "may": ["put:private", "promote:staging->private", "claim", "forge"] },
        "contributor": { "may": ["put:staging"] },
        "auditor": { "may": ["verify", "read:private"] } }

- **A permission** is `<verb>:<scope>`. Verbs: `put`, `promote`, `claim`, `forge`, `approve`, `escalate`, `verify`, `read`, `delete`. A scope is a state, a namespace, or a taxonomy group - never a free string.
- **A grant** is a record binding a principal to a role, with a grantor, a time and an optional expiry. A revocation is another grant record with `revoked: true`, so grants are append-only like everything else.
- **An approval** is a record naming the subject, the transition, the approver and the hash of what was approved. A promotion without one is `this_approval_missing`.
- **An escalation** is a record with a scope, a reason, an approver and an **expiry**. It is how an operator says "this may pass the gate until Friday". The expiry is checked **at use**, not at creation, because a rule that only checks on write is a rule that stops being true quietly.

**Refusals.** `this_role_unknown`, `this_permission_denied`, `this_grant_expired`, `this_grant_revoked`, `this_approval_missing`, `this_escalation_expired`, `this_escalation_scope`.

**TBA.** Whether a principal may hold a role that grants `approve` on its own promotion. Whether an escalation may be authored by the person it unblocks (probably not - otherwise it is a self-serve waiver). Whether roles are declared per namespace or per tree.

## 4. Why migrations exist anyway

The two existing `.this` folders are experimental stubs, never wired - but nobody knows what someone else adopted v2 for, and v3.1 will change structure. So the mechanism is snapshots (§10 of the spec): a tool that changes a tree takes a snapshot first and records what changed. The spec does not migrate anyone, and the evidence still exists. That is the difference between "we abandoned v2" and "we cannot say what v2 was".
