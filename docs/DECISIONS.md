# Decisions

Owner decisions, newest first. Claude records them; only the owner makes them.

## Made

| Date | Decision | Source |
|---|---|---|
| 2026-12-20 | ICP tokens are for anchoring receipt digests only: no payments, wallets, settlement, or on-chain identity | Owner, in session |
| 2026-12-20 | Changes reach production through a preview deployment first, then an owner merge | Owner, in session |
| 2026-12-20 | Remove the grok.com extension loader; no third-party scripts | Owner, in session |
| 2026-12-20 | Remove the unused auth and database stack | Owner, in session |
| 2026-12-20 | Maintenance runs monthly, not weekly | Owner, in session |
| 2026-12-20 | Claude maintains the repository; the owner keeps ownership and the decisions in `CLAUDE.md` | Owner, in session |
| before 2026-12-20 | Product name Fulfilled, protocol Proof of Fulfillment; CareLedger and Proof of Care abandoned | Handoff A |
| before 2026-12-20 | Money boundary: the product never holds, routes, or settles customer funds | Handoffs A and B agree |

## Open

**D-OPEN-1. Which product is this?** The two briefs describe different things.

| | Brief A (this repo today) | Brief B (ChatGPT brief) |
|---|---|---|
| What it is | Public synthetic explorer and protocol demo | Real receipts for ABA parent coaching, then OSS bounties |
| People | None, ever; no accounts | Organizations, providers, parents, agents with identities |
| Data | Synthetic only | Real, potentially health-related |
| Storage | Browser only | ICP canister state plus private evidence storage |
| Money | Free | $0.01 per issued receipt, organizations pay |

Options: (a) keep A as the public explorer and build B as the product on the
same protocol, with B's identities and billing in a separate service;
(b) stop at A; (c) replace A with B. Claude recommends (a): A's verifier,
golden cases, and NOT ASSERTED discipline are the strongest part of either
brief, and B needs them.

**D-OPEN-2. Receipt verification for B: public or organization-scoped?**
Public verification of ABA receipts risks confirming that a family receives
services, even with hashes only.

**D-OPEN-3. ICP signing design.** Per-receipt threshold signatures cost about
3.6 cents each. Options: certified data (no per-receipt signing fee), one
threshold signature per batch, or an off-chain issuer key with ICP used only
to anchor batch roots. See `docs/COSTS.md`.

**D-OPEN-4. Vercel plan.** Charging for receipts requires Vercel Pro
($20 per member per month) or moving the site to ICP asset canisters.
