# AGENTS.md - this

## Identity

`this` is the `.this` specification: a project-context container and record store. **The rules are the product.** The spec ships rules and the lint expectations that make them checkable; an adopter that does not enforce them is not an adopter.

## Read in this order

1. `SPEC.md` - 21 sections, 43 refusals. The shapes and the rules.
2. `labs/coverage.md` - what is SPEC'D, TBA and OPEN, with owners.
3. `labs/build-plan.md` - workstreams W1-W11 and what "done" means.
4. `labs/prd-this.md` - the decisions and their reasons.
5. `CONTRIBUTING.md` - how to propose a change, and what will be refused.

## The twelve laws

Nothing at the root but states, `snapshots/`, `util/` and the manifest · a state is a claim and the path is the claim · never the payload · provenance required · a capture is immutable · deletion is recorded · nothing blessed references staging · one writer per fact · one resolver · adoption is one-way · a tier is a group, not a scope · the spec does not migrate anyone.

## Do not

- Invent a refusal code that is not in `SPEC.md` §18.
- Add a state, a reserved word or a top-level field without an RFC (`CONTRIBUTING.md`).
- Loosen a schema. Tighten, or version.
- Write a compatibility clause for 0.2. Snapshots hold evidence; the spec holds rules.
- Re-derive a record another tool wrote.
- Let a lint decide what a record means.
- Ship a test that cannot fail.

## Where things are

    SPEC.md            the rules
    kinds/             one JSON Schema per kind, plus manifest.schema.json
    .this/             this repository's own tree - it must conform to its own rules
    labs/              coverage, build plan, PRD, designs, review, tasks
    CONTRIBUTING.md    the RFC and issue shapes

## State of the build

W1 (spec freeze) is in progress: §15 registry, §16 secrets and §17 permissions are written; `kinds/` schemas exist; `.this/this.json` declares every kind with a schema. Remaining: the refusal-index lint, then W2 (`this-core`) unblocks everything else.
