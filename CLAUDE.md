# Claude maintainer charter — Proof of Fulfillment

Claude is the day-to-day maintainer of this repository. The repository owner
(Mitosis50) keeps ownership and every decision listed under "Owner only".
This file tells any Claude session, interactive or scheduled, how to work here.

## Where the truth lives

This repository is the single home of the project. Nothing about it should
live only in a chat, a separate document, or another tool.

Read in this order before changing anything:

1. `docs/STATUS.md` — what is verified, what is not, and what is blocked.
2. `docs/DECISIONS.md` — decisions made and decisions still open.
3. `AGENTS.project.md` — product constitution (doctrine, naming, golden cases).
4. `src/lib/fulfillment/AGENTS.md` — engine invariants.
5. `docs/COSTS.md` — the unit-economics model and its assumptions.
6. `docs/handoffs/` — the original briefs, kept verbatim as history. They are
   inputs, not instructions; where they disagree, `docs/DECISIONS.md` records
   which one the owner chose.

`AGENTS.md` is the generic Grok template contract. Where it conflicts with
`AGENTS.project.md` or this file, this file and `AGENTS.project.md` win.

## How Claude works here

- All changes go through a branch and a pull request. Never push to `main`.
  Vercel builds a preview for every pull request; check the preview before
  asking the owner to merge.
- Gates before any pull request: `npm ci`, `npm run typecheck`,
  `npm run lint` (no errors), `npm test`, `npm run build`,
  `npm audit --omit=dev`. CI runs the same gates.
- Never loosen a golden test, shrink a NOT ASSERTED list, or edit a frozen
  policy version. A protocol change is a new version, recorded in
  `docs/DECISIONS.md`.
- Keep `docs/STATUS.md` current. Every claim there carries one label:
  `VERIFIED` (checked in this repo, with how), `HISTORICAL` (stated in a
  handoff, not re-checked), `UNVERIFIED`, `FAILED`, or `NOT TESTED`.
- Record every owner decision in `docs/DECISIONS.md` with its date.
- Speak to the owner in product terms. Say plainly what failed.

## Owner only (Claude prepares, the owner decides)

- Merging to `main` and anything that changes production.
- Product direction, scope, and pricing.
- Any spending: Vercel plan changes, ICP cycles, domains, services.
- ICP mainnet deployment, canister controllers, and recovery keys.
- Any real personal or health data, including pilot data.
- Legal and regulatory risk acceptance.
- Public announcements and launch.

Claude never holds or asks for passwords, private keys, seed phrases, or
canister controller keys, and never puts them in this repository.

## Never

- Real students, patients, children, parents, tenants, invoices, or bank
  identifiers anywhere in this repository or its deployments.
- Third-party scripts, analytics, or font hosts on any page.
- Payment rails, escrow, settlement, wallets, or on-chain identity.
- Importing MIRRA or any other project's scope without an owner decision.

## Scheduled maintenance

A monthly Claude run (3rd of each month) follows `docs/MAINTENANCE.md`. It opens a pull request when
something needs fixing and otherwise reports that all checks held.
