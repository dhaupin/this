# v3 rewrite brief

The mandate: `.this` 3.0 is a complete rewrite from scratch. Nothing from 2.0 carries over except the literal folder name. No backwards compatibility, no legacy keys, no conformance ladder. The spec defines rules; a tree that wants to be in the club follows them. The goal is that every aspect is defined well enough that the whole thing can be built in one pass.

## Out

- **Conformance levels (L1/L2/L3).** Not in v3. A tree either satisfies the spec or it does not; a doctor reports what is missing and that is the whole ladder.
- **Migrations.** The spec does not move anyone. It states the rules; adopters comply or they are not adopters.
- **Backwards compatibility.** 0.2 trees are not a case. There is no compat clause, no legacy namespace handling, no `tiers`-as-alias.
- **The word "tier" as a spec concept.** Ops and providers organize tiers inside a state; the spec does not know they exist.
- **Anything in this document that exists because 2.0 had it.** If a section cannot justify itself from the four states, the records, and the rules, it goes.

## In

- **States.** `.this/<state>/...` where state is `public`, `private`, `local`, `staging`. Nothing at the root but states, `util`, and the manifest.
- **The manifest** (`this.json`): spec version, states present, kinds, dialects, forges, shards.
- **Records**: one shape for what a tree holds, with identity derived from payload hash and kind.
- **Receipts**: the audit spine - who, what, when, from where, and the hash of what moved.
- **Tombstones**: deletion is recorded, never implied. Required for any traceability claim.
- **Aliases**: symlink or pointer, so a tree describes what exists without moving it. This is how adoption costs a link instead of a refactor.
- **Forges**: stamp, clone, move, fork. Four operations, four receipts, four refusals.
- **Dialects**: a tier, namespace or plugin may carry its own schemas and versions without forking the spec.
- **Registry**: to be defined. It is the piece that makes names resolvable and keeps randos from colliding in a shared `.this` space.
- **Secrets**: to be defined. A model and suggestions; ops and providers enforce.

## The rules are the product

The spec ships rules and the lint expectations that make them checkable. Enforcement belongs to the adopter, and an adopter that does not enforce is not conformant - there is no partial credit and no compatibility shim to hide behind. "Follow the lint or you are not in the club" is the whole adoption story, and it is why the rules can stay short.

## Circle-back agenda, in order

1. **Registry.** The biggest undefined piece. Names, scopes, collision, and how a rando in a `.this` folder is captured rather than ignored.
2. **Secrets.** What a record may reference, what `boot/` may hold, how a reference resolves without the spec becoming a secret store.
3. **Dialect ids.** Important, and unresolved: hash, reserved list, or namespaced id.
4. **Staging permissions and escalations.** What may promote, who approves, how an escalation is recorded.
5. **Resolution model.** Cascade, hierarchy, shards, and whether `refs` is the edge grammar only while ordering is a separate concern.
6. **Alias pointer path.** The pointer form cannot live inside the directory it aliases; the real path needs deciding.
7. **`~/.this` in a committed manifest.** A machine path in a shared file breaks portability and offline proof.
8. **Remote shard trust and canonical model.** How content is sifted and applied without clobbering, and which copy is authoritative.
9. **Our own `this.json` schemas.** The spec's first adopter declares kinds with no schemas while the rules require one.
10. **Evidence aliases.** Results folders are out of scope, but linking evidence by alias or symlink is in scope and should use the same alias schema.

## Rewrite shape

A section list for the fresh document, so the pass is one shot:

1. What `.this` is (the folder, the four states, the manifest)
2. Rules (short, numbered, no legacy)
3. States (public, private, local, staging; what each means; what is committed)
4. The manifest
5. The record (shape, identity, provenance)
6. Lifecycle (put, resolve, verify)
7. Receipts and tombstones (the audit spine)
8. Aliases (symlink and pointer)
9. Dialects
10. Forges (stamp, clone, move, fork)
11. Registry (to define)
12. Secrets (to define)
13. Resolution (edges, cascade, shards - to settle)
14. Refusals (the index)
15. Non-goals
16. Open questions

Nothing in that list is there because 2.0 had it. Every item either describes the folder, describes a record, or describes a rule an adopter can be checked against.
