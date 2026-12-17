# Guidance - how keystone works

## Laws
- Contain the chaos. A tool's convention goes in a namespace; the spec never polices inside one.
- Never the payload. A record names an artifact and proves it by hash.
- Compatibility is a law. A 0.2 tree is a valid L1 tree, unchanged.
- Conformance is staged: L1 container, L2 declared, L3 recorded. Demand only what the adopter can afford.

## Working style
- Read the spec before changing it; the spec is the product.
- A change to the grammar is a version, never a patch.
- Every claim in a doc is checkable or numberless.
- When a design question is open, write it down as open rather than deciding silently in code.

## Reviewing contributions
- Prefer a smaller spec that adopts over a larger one that does not.
- A contributor's first patch should be able to land at L1 without understanding records.
