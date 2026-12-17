# Contributing to .this

`.this` is a specification, not a product. The rules are the product, and the rules get better when people who run real trees push back on them.

## The posture

The spec is adopted, not negotiated - but it is not finished, and it is blazing a trail. Direction, insight and disagreement are welcome, and the way to offer them is written down here so nobody has to guess whether their idea will be heard.

Two things are true at once:

- **Adoption is one-way.** A consumer adopts the spec; the spec does not adopt a consumer's shape. That is what keeps it a spec instead of a config file.
- **The spec is open to direction.** A gap, a contradiction, a case we did not think of - those are contributions, not complaints. Some of the best decisions in `labs/` came from exactly that.

The difference is the test every proposal runs: **does this make the spec better for every adopter, or only for one tree?** If it is for one tree, it is a dialect, a record kind, or a profile - all of which exist so the spec does not have to bend.

## Ways to help, in order of value

1. **Adopt it and tell us what broke.** The most valuable contribution is a real tree, adopted by alias, with the lint run and the failures reported. A spec that has never met a real tree is a draft.
2. **Report a gap.** An area with no design, a rule that cannot be implemented, two sections that disagree. Use the issue shapes below.
3. **Propose a direction.** An RFC-shaped discussion, not a patch to `SPEC.md`. See the RFC shape.
4. **Implement a colleague.** `this-core`, `tresridge`, `govstruct`, `packstruct`, `vant`, `railyard`. Each has a workstream in `labs/build-plan.md` with an owner and an exit criterion.
5. **Improve the words.** A spec is read by tired people at 2am; clarity is a feature.

## Issue shapes

Use one of these in the title so the work is triageable:

| prefix | what it is | what to include |
| --- | --- | --- |
| `gap:` | an area with no design | the area, why it blocks, which section it belongs in |
| `contradiction:` | two parts of the spec disagree | both quotes, and which one you think should win |
| `adoption:` | a real tree hit a wall | the tree, the alias or layout, the lint output |
| `direction:` | a proposal that changes the spec | the RFC shape below |
| `implement:` | a colleague's workstream | the workstream id (W2, W3, ...) and the exit you intend to hit |

## The RFC shape

A direction proposal is four short sections, and a proposal that skips the fourth will be sent back:

    ## Problem
    What is undefined, wrong or expensive today. Quote the spec.

    ## Proposal
    The shape you would add or change. Rules, refusals, an example.

    ## Who it helps
    Every adopter, or one tree? If one tree, it is a dialect or a profile - say which.

    ## Cost
    What it adds to implement, what it removes, and what it makes harder later.

RFCs live in `labs/rfcs/NNNN-short-title.md`. Accepted ones become spec text and are cited by the section that adopted them. Declined ones stay, with the reason, because a declined proposal is the cheapest documentation of a decision a future reader would otherwise re-propose.

## How decisions are made

- **The owner decides**, and the owner reads everything first. There is no vote, because a spec with a committee produces two specs.
- **Input shapes the decision.** A proposal that names its cost and its beneficiaries gets a real answer; one that only asserts a preference gets a short one.
- **Decisions are recorded with their reasons** in `labs/`. The reasoning is the deliverable, not just the outcome - a decision without its reason gets re-litigated by the next person.
- **A grammar change is a version.** Nothing changes under an adopter's feet; a breaking change is 3.1, not an edit.

## What we will not accept

- A per-consumer exception in the spec. It is a dialect or a profile.
- A compatibility clause for a prior spec. Snapshots hold evidence; the spec does not carry history.
- A requirement for a server, a service or a vendor. Everything the spec asks for is a file, a hash and a refusal.
- A rule removed without a version, or a schema loosened instead of versioned.
- A green test that cannot fail. A check that never refuses proves nothing.

## Reading order for a new contributor

1. `SPEC.md` - the rules, the shapes, the refusals
2. `labs/coverage.md` - what is defined, stubbed, TBA and open, with owners
3. `labs/build-plan.md` - the workstreams and what "done" means for each
4. `labs/prd-this.md` - why the decisions were made, with their reasons
5. `labs/design-circlebacks.md` - the designs still waiting to become spec text

If a TBA has your name on it, you are already contributing.

## Conduct

Argue with the spec, not the person. Be direct; be specific; quote the thing you disagree with. A blunt "this cannot work, here is the case that breaks it" is more welcome than a polite agreement.
