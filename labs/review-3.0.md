# 3.0 review: edges, gaps and thought bugs

Read end to end before locking. No fixes here - each item says what breaks and what has to be decided. Ordered by how much damage it does if it ships.

## Blocking: the document contradicts itself

**1. Records have three incompatible paths.** Section 5 says `.this/<tier>/<kind>/<subject>.json`. Section 8.3 says `.this/staging/<branch>/<namespace>/`. Section 9.2 says `.this/<tier>/<namespace>/snapshots/<id>/snapshot.json`. Section 9.3 says `.this/<tier>/<namespace>`. Three layouts, one spec. **Decision:** which is canonical, and whether the other two are exceptions that must be named.

**2. L1 cannot coexist with law 6.** L1 requires `.this/identity.md`, `guidance.md`, `scope.md` at the root. Law 6 says nothing lives at the root but the manifest and the tiers. Every 0.2 tree is L1 by definition, and every one of them violates law 6. **Decision:** either the three files move into a tier (and 0.2 trees need a migration to be L1), or law 6 gets an exception for the context files.

**3. Section 8.2 and 8.3 are interleaved.** The 8.2 intro paragraph appears, then 8.3 begins, then 8.2's body ("Ingress is singular...") runs to the end of the section. A reader hits the staging flow's rules under the branches heading. **Fix is editorial, but it must happen before anyone implements from this page.**

**4. A tombstone cannot be a record.** Section 5 requires `payload`; section 6 derives `id` from the payload's bytes; section 7's `put` refuses a missing payload (`this_payload_missing`). A tombstone has no payload. Section 10 gives it an id (`sha256:...:tombstone`) with no rule for computing one. **Decision:** tombstone identity, and whether "never the payload" (law 2) has an exception for records that describe absence.

**5. A receipt does not satisfy the record shape.** Section 7.1 says a receipt *is* a record, but its example has no `id`, no `payload`, no `producer`, and "names the hash of what it moved" without a field to name it in. As written, a receipt fails its own schema.

**6. Law 4 contradicts section 8.** Law 4: "The tier is an audience." Section 8: `staging` answers readiness. The section says the mixed axis is deliberate; the law still claims otherwise. **Also:** law 5a is a fudge - the laws need renumbering to 1-10, and 5a folded into 5 or promoted.

**7. Law 6 predates `staging`.** "every file is in `public/`, `private/` or `local/`" - three names, four tiers.

## Serious: shapes that cannot be implemented as written

**8. The `.this-alias` file cannot exist where it is specified.** Section 9.3 shows `.this/private/keystone/.this-alias`, which requires `keystone/` to be a directory. But an alias *is* the directory - the path itself is the pointer. As specified, a pointer file would have to live beside the aliased name, not inside it. **Decision:** the real path for the pointer form.

**9. `~/.this` in a committed manifest.** Section 11.1's cascade example includes a home-directory path. A committed manifest with a machine-specific path breaks portability, and it breaks the offline-verification claim the moment a second machine reads it.

**10. Shards contradict the no-server posture.** Section 11.3 allows `store: "https://..."` while sections 15.5 and 16 say a tree verifies offline and no server is required. Both can be true, but the spec never says how: a remote shard implies a trust boundary, a failure mode and a cache, none of which are named.

**11. Clone and re-stamp contradict each other.** Section 15.1: "a re-stamp is a new origin record, and the old one stays." Section 15.4: `clone` refuses with `this_stamp_clobber` when the tree "already has an origin." Which is it - a second origin is legal or it is not?

**12. Our own manifest violates the declare rule.** Section 7's `declare` requires a kind to have a schema. `.this/this.json` in this repository declares `brain` with no `schema` and `tombstone` with no `schema`. The spec's first adopter is non-conformant at L2.

**13. The canonical record example contains a password field.** `"meta": { "password": "yes" }` in section 5, while section 16 says a secret is never in a record and section 8.1 lists "a production secret in `meta`" as an anti-pattern. It is only a flag, but it is the example every implementer will copy.

**14. Tier names and dialect ids share one namespace.** Section 4.1's example declares a dialect called `staging`, which is also a tier. Nothing forbids a dialect named `public`, `boot` or `snapshots`, and branch names already reserve those words. **Decision:** whether dialect ids need the same reserved list.

**15. `local/` has no entry rule into the ladder.** The promotion ladder starts at `local`, but `local/` is gitignored and unaudited. Promoting out of it into `staging` means the receipt chain begins with an event nobody can see. Nothing in the spec addresses it.

## Worth deciding before 3.0 ships

**16. Alias adoption versus L1.** A tree adopted by alias (W7, synmergia) points at a directory that may have none of the three context files. Either L1 is about the `.this/` path and not the target, or aliased trees cannot be L1.

**17. Who applies a migration.** Section 14.1 records applied migrations in the manifest, but nothing says what runs them. If the answer is "this-core", it is a write path with a snapshot requirement, which is a bigger claim than the section makes.

**18. `resolver: "refs"` versus cascade and shards.** If cascade and sharding are resolution behaviours, they belong to the resolver and `refs` is not "the only one in 3.0" - it is one part of one resolver. If they are not, the manifest field is under-specified.

**19. Staging obligations are unverifiable as written.** Section 8.1 lists five obligations, and only the fifth (`this_ref_staging`) has a refusal code. The other four are prose an adopter can claim and a doctor cannot check. That is acceptable, but the spec should say which obligations are checkable and which are declarations.

**20. No refusal index yet.** Roughly 25 `this_*` codes exist across the document, with no single list and no rule that a code must appear there before it is thrown. This is W1, and it is the cheapest thing on this page.

## What is solid

Worth saying, so the review is not only a list of holes: the tier model, the alias rule, snapshots as immutable history, the dialect engine's add-or-tighten rule, receipts as the audit spine, the one-way adoption law, and the "spec owns the boundary, adopter owns enforcement" split all hold up under a hostile read. The failures above are mostly places where a later section outran an earlier law - which is what a review before a lock is for.
