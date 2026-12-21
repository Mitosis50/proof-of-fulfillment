# Decisions

Owner decisions, newest first. Claude records them; only the owner makes them.

## Made

| Date | Decision | Source |
|---|---|---|
| 2026-12-20 | ABA parent-coaching direction dropped. Exploring diaspora education payments instead: proof for scholarship sponsors and diaspora groups that a student's tuition in the Philippines was paid, without publishing the student | Owner, in session |
| 2026-12-20 | ICP tokens are for anchoring receipt digests only: no payments, wallets, settlement, or on-chain identity | Owner, in session |
| 2026-12-20 | Changes reach production through a preview deployment first, then an owner merge | Owner, in session |
| 2026-12-20 | Remove the grok.com extension loader; no third-party scripts | Owner, in session |
| 2026-12-20 | Remove the unused auth and database stack | Owner, in session |
| 2026-12-20 | Maintenance runs monthly, not weekly | Owner, in session |
| 2026-12-20 | Claude maintains the repository; the owner keeps ownership and the decisions in `CLAUDE.md` | Owner, in session |
| before 2026-12-20 | Product name Fulfilled, protocol Proof of Fulfillment; CareLedger and Proof of Care abandoned | Handoff A |
| before 2026-12-20 | Money boundary: the product never holds, routes, or settles customer funds | Handoffs A and B agree |

## Open

**D-OPEN-1. First paying customer.** ABA is dropped (see Made). Candidate:
scholarship sponsors and diaspora groups funding tuition in the Philippines,
who must show donors that tuition was paid. Validate with interviews before
building: senders, 2–3 school finance offices, 2+ sponsor groups. Kill rule:
no sponsor group or school wants proof of payment.

**D-OPEN-2. Receipt verification: public or sponsor-scoped?**
Public verification could confirm that a named family receives support, even
with hashes only. Sponsor-scoped verification is the safer default.

**D-OPEN-3. ICP signing design.** Per-receipt threshold signatures cost about
3.6 cents each. Options: certified data (no per-receipt signing fee), one
threshold signature per batch, or an off-chain issuer key with ICP used only
to anchor batch roots. See `docs/COSTS.md`.

**D-OPEN-4. Vercel plan.** Charging for receipts requires Vercel Pro
($20 per member per month) or moving the site to ICP asset canisters.
