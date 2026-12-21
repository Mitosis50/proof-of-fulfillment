# Current state and readiness

Last updated: 2026-12-20 by Claude (interactive session), after PR #1 merged.
Labels: `VERIFIED` (checked, method stated) · `HISTORICAL` (from a handoff,
not re-checked) · `UNVERIFIED` · `FAILED` · `NOT TESTED`.

## Headline

The repository is a working, well-tested **synthetic receipt explorer**. It is
not yet the product described in brief B (ABA parent-coaching receipts on ICP
with organizations and billing). Two briefs describe two different products;
the owner must choose the direction before more is built
(`docs/DECISIONS.md`, D-OPEN-1).

## Where things are

| Item | State | Label |
|---|---|---|
| Repo `Mitosis50/proof-of-fulfillment`, public, default branch `main` | `main` at `db552ba` (PR #1 merged 2026-12-20) | VERIFIED (GitHub) |
| CI | `gates` job runs on every pull request and on `main`; green on `db552ba` | VERIFIED (GitHub checks) |
| Claude GitHub App | Installed; Claude can push branches and open pull requests | VERIFIED (push, PR #1) |
| Vercel project `proof-of-fulfillment` | Linked to the repo; production at `proof-of-fulfillment-seven.vercel.app`; no env vars; no database; no custom domain | VERIFIED (Vercel dashboard) |
| Vercel plan | Hobby. Hobby is for non-commercial use only; charging for receipts requires Pro | VERIFIED (Vercel docs) |
| Live site third-party requests | None. Only first-party scripts, requests, and fonts on ten checked pages; `/verify?example=pof_edu_t2_ok` reports Holds | VERIFIED (browser, 2026-12-20) |
| Other repos | `MIRRA` (separate project), `aba2parents-website` (ABA site, live at aba2parents.org), unrelated: `trialwatch`, `neurogate`, `guardian-*`, `friendships-in-action-fridge-card`, `hermes-agent` fork | VERIFIED (repo list); contents not inspected |
| CareLedger / Proof of Care material | Only as banned words in naming rules; no product code | VERIFIED (repo search) |

## What is implemented (on `main`)

| Capability | Label |
|---|---|
| Three frozen policies (EDU-TUITION, CARE-CONSULT, HOUSING-RENT v1.0.0) with locked hashes | VERIFIED (golden tests) |
| Nine golden receipts with frozen verdicts and digests | VERIFIED (golden tests) |
| RFC 8785-style canonicalization, domain-separated SHA-256 digest | VERIFIED (tests) |
| Detached Ed25519 signature with a **published demo key** (not a real issuer) | VERIFIED (tests) |
| Independent verifier, fails closed on re-signed forgeries and malformed input | VERIFIED (`verifier-hardening.test.ts`) |
| Challenge / correction issues a new receipt; ancestors must verify | VERIFIED (tests) |
| Portable `.pof.json`, `#pof=` share links, paper receipt, refusal page | VERIFIED (tests; pages load in preview and production; tamper demo reports Does not hold; corrected receipt Holds; phone width has no overflow) |
| No auth, no database, no third-party requests in built pages | VERIFIED (build scan + local preview) |
| Storage | Browser only (localStorage). Nothing server-side |
| Organizations, identities, attestations by real parties | Not implemented |
| Billing, metering, idempotent issuance | Not implemented |
| ICP canister, anchoring, certified data | Not implemented; no canister exists |
| ABA parent-coaching policy | Not implemented |
| OSS bounty policy | Not implemented |

## Security and privacy posture

- Verifier: hardened 2026-12-20. Six forgery classes that previously reported
  Holds now fail. VERIFIED.
- Production dependency audit: 0 known vulnerabilities. VERIFIED
  (`npm audit --omit=dev`, 2026-12-20). Dev tooling: 7 moderate. VERIFIED.
- Signing key is public by design, so signatures prove nothing about who
  issued a receipt. Any real pilot needs a real issuer key model. NOT TESTED.
- No threat model document exists yet. Brief B requires one.
- HIPAA or other regulatory applicability: not assessed. Needs counsel.

## ICP and IPFS

| Item | Label |
|---|---|
| ICP tokens purchased by owner | HISTORICAL (owner statement) |
| Any canister deployed (local or mainnet) | NOT TESTED — none recorded |
| MIRRA math, runtime, upgrade tests | HISTORICAL (ChatGPT summary); separate project |
| IPFS | Not used. Brief B keeps it optional |

## Economics

See `docs/COSTS.md`. Summary: a threshold signature per receipt costs about
3.6 cents and cannot fit a 1-cent price; certified data or batched signing
can. Card fees make anything under about $10 per charge uneconomic. Fixed
costs (Vercel Pro) need roughly 2,100+ paid receipts a month to cover.
All ICP figures are from published rates, not measured: NOT TESTED.

## Top blockers (in dependency order)

1. **Direction not chosen** (D-OPEN-1). Everything else depends on it.
2. **Human check not yet run** (`HUMAN-CHECK.md`: five strangers).
3. No customer evidence yet (brief B gate: 10 interviews before building).
4. No measured ICP costs; no local canister prototype.
5. Real issuer key model, threat model, and legal review missing before any
   real data.

## Recommended next steps

Phase 0 (now): run the human check on the live site; owner answers
D-OPEN-1 to D-OPEN-4. (GitHub App installed and PR #1 merged on 2026-12-20.)

Phase 1 (if direction is brief B): interview script and 10 customer
interviews; in parallel, a local-replica ICP prototype that measures the
real cost of issuing, certifying, and storing one receipt.
