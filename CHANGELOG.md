# Changelog

## [3.0.0-rc1] - 2026-12-05

The rewrite. 0.2 is abandoned, not migrated: the spec keeps the folder name and nothing else.

### Added
- Four states: `public`, `private`, `local`, `staging`, with the path as the claim.
- Five types: state, namespace, `boot/`, `snapshots/`, records.
- Records with content-addressed, kind-scoped identity; provenance required; one resolver.
- Receipts as the audit spine; tombstones so deletion is recorded rather than implied.
- Snapshots as immutable history, and the place a change leaves its evidence.
- Aliases: symlink and pointer, read-only by default, so adoption costs a link.
- Scale, taxonomy and nodes: sharding, mesh, pods, cascade and remote stores as instances of groups and nodes.
- Dialects: a group may carry its own schemas and versions; add or tighten, never remove or loosen.
- Forges: stamp, clone, move, fork, each with an origin record and a receipt; offline verification of lineage.
- Registry: derived identity, claimed names, ordered claim lists the spec never hosts.
- Secrets: a reference shape with `env`, `file` and `provider`, an optional fingerprint, resolution at use.
- Permissions: principals as nodes, roles in the manifest, `<verb>:<scope>` permissions, append-only grants, approvals and expiring escalations.
- 43 named refusals, `kinds/` schemas for ten kinds plus the manifest, and a guard that fails on an unindexed code.

### Removed
- The conformance ladder (L1/L2/L3).
- Migrations as a spec concern; snapshots hold the evidence.
- Backwards compatibility with 0.2.
- "Tier" as a spec concept; a tier is now a group inside a scale.
