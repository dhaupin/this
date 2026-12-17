# Coverage: what is defined, what is stubbed, what is TBA

Every area this project touches, with a status and the next action. **SPEC'D** means the spec has the shape and the refusals. **STUB** means a design exists in `labs/` and needs to become spec text. **TBA** means it is named and unowned. **OPEN** means a decision is owed by the owner.

Nothing here is allowed to stay TBA silently: an area with no design is a hole in the coverage claim, and the point of this file is that the holes are visible.

## The spec

| area | status | where | next action |
| --- | --- | --- | --- |
| states (4) | SPEC'D | §3 | conformant = zero refusals (§0) |
| namespaces | SPEC'D | §1, §4 | - |
| boot (runs something) | SPEC'D | §4 | - |
| snapshots | SPEC'D | §10 | - |
| records + identity | SPEC'D | §6 | - |
| lifecycle | SPEC'D | §7 | - |
| receipts | SPEC'D | §8 | - |
| tombstones | SPEC'D | §9 | - |
| aliases (symlink, pointer, evidence) | SPEC'D | §11 | pointer path shape is final; evidence alias shape is TBA |
| scale, taxonomy, nodes | SPEC'D | §12 | registry discovery through nodes is TBA |
| dialects | SPEC'D | §13 | id form settled: bare for family, `x-<owner>-<name>` for third party |
| forges (stamp, clone, move, fork) | SPEC'D | §14 | fork semantics across states is TBA |
| registry | SPEC'D | §15 | TBA: subtree claims, index signing, discovery |
| secrets | SPEC'D | §16 | TBA: secretRef placement, provider adapters |
| permissions, roles, grants, escalations | SPEC'D | §17 | TBA: self-approval, escalation authorship, role scope |
| refusal index | SPEC'D | §18 | 43 indexed, 43 referenced, guard green |
| non-goals, open questions | SPEC'D | §18-19 | - |

## The colleagues

| area | status | owner | next action |
| --- | --- | --- | --- |
| validator + resolver + verbs | TBA | `this-core` | W2 - manifest, put/resolve/verify |
| nodes and edges, three ridges | TBA | `tresridge` | W3 - data, conformance, stability |
| taxonomy and scale profiles | TBA | `govstruct` | W4 - profile shape, doctor output |
| pack manifest, states, merge-on-stamp | TBA | `packstruct` | W6 - states root, reserved names |
| brains, records, CAS on writes | TBA | `vant` | W5 - read side first, write side after Q5/Q7 |
| lane receipts as records | TBA | `railyard` | W8 - `this.*` verbs, four states |
| first real adoption | TBA | `synmergia` | W7 - adopt by alias, no refactor |
| recipes and origin records | TBA | coreforge, monoforge, creadev | W9 - stamp, clone, move, fork |

## Decisions owed

| decision | owner | blocking |
| --- | --- | --- |
| Content root over manifest + records only (proposed) | this | registry §15 |
| Names unique per registry, not globally (proposed) | this | registry §15 |
| `secretRef` in `meta` or a top-level field | this | secrets §16 |
| ~~self-approval~~ settled: no, and an escalation may not be authored by its beneficiary (§17) | this | closed |
| May an escalation be authored by its beneficiary | this | permissions |
| Dialect id: reserved list, hash, or namespace | this | dialects §13 |
| Remote node trust: which copy is canonical | this | nodes §12 |
| ~~`~/.this` in a manifest~~ settled: refused; machine cascade lives in `local/` (§12) | this | closed |
| ~~evidence alias shape~~ settled: `meta.evidence { what, sha256?, expires? }` (§11) | this | closed |
| `kinds/` schemas for our own manifest | this | W1 |
| Who writes the horcrux record (Q5) | vant | W5 write half |
| CAS in vant's write path (Q7) | vant | W5 write half |

## Migrations

The spec migrates nobody. The mechanism is a snapshot before a change (§10), which is why v3.1 can change structure without a compatibility clause: the evidence of what a tree looked like exists, whether or not anyone adopted v2 for real.

| area | status | next action |
| --- | --- | --- |
| v2 → v3 | not a case | the two known v2 folders are experimental stubs, never wired |
| v3 → v3.1 | TBA | define the snapshot + change record when the first structural change lands |
| unknown third-party v2 adopters | TBA | a migration document can be written from snapshots if one appears |
