# this

A `.this/` root folder specification: project context and a record store for AI agents and humans.

`.this/` contains the agent landscape's mess instead of trying to fix it. Three files say who, how and what. A namespace per tool keeps each convention where it belongs. Since 3.0, a manifest and records let a project describe what it holds - a release, a database, a subscription, an agent brain - without carrying the bytes.

- **Specification:** [SPEC.md](SPEC.md) - 3.0.0 draft
- **Design record:** [labs/prd-this.md](labs/prd-this.md)
- **Work log:** [labs/TASKS.md](labs/TASKS.md)
- **Packages:** `this-core` (npm, PyPI, crates)
- **This repository is its own first adopter:** [.this/](.this/)

## Quick start

    mkdir .this
    printf '# Project identity\n' > .this/identity.md
    printf '# How to work here\n' > .this/guidance.md
    printf '# In scope\n' > .this/scope.md

Three files is a working `.this/`. Add `this.json` to declare kinds, records under a tier to describe what the project holds.
