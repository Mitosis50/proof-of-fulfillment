# Current state and readiness

Last updated: 2026-12-20 by Claude (interactive session).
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
| Repo `Mitosis50/proof-of-fulfillment`, public, default branch `main` | Last `main` commit `93b2362`, 2026-09-09 | VERIFIED (GitHub) |
| Open pull requests / CI | None / no CI before this change | VERIFIED (GitHub API) |
| Branch `fulfilled-hardening` | Hardening, cleanup, docs; not yet pushed (GitHub App access pending) | VERIFIED (local) |
| Vercel project `proof-of-fulfillment` | Linked to the repo; production at `proof-of-fulfillment-seven.vercel.app`; no env vars; no database; no custom domain | VERIFIED (Vercel dashboard) |
| Vercel plan | Hobby. Hobby is for non-commercial use only; charging for receipts requires Pro | VERIFIED (Vercel docs) |
| Live site loads `grok.com` script and Google Fonts | Yes, until the branch is merged | VERIFIED (browser, 2026-12-20) |
| Other repos | `MIRRA` (separate project), `aba2parents-website` (ABA site, live at aba2parents.org), unrelated: `trialwatch`, `neurogate`, `guardian-*`, `friendships-in-action-fridge-card`, `hermes-agent` fork | VERIFIED (repo list); contents not inspected |
| CareLedger / Proof of Care material | Only as banned words in naming rules; no product code | VERIFIED (repo search) |

## What is implemented (on `fulfilled-hardening`)

| Capability | Label |
|---|---|
| Three frozen policies (EDU-TUITION, CARE-CONSULT, HOUSING-RENT v1.0.0) with locked hashes | VERIFIED (golden tests) |
| Nine golden receipts with frozen verdicts and digests | VERIFIED (golden tests) |
| RFC 8785-style canonicalization, domain-separated SHA-256 digest | VERIFIED (tests) |
| Detached Ed25519 signature with a **published demo key** (not a real issuer) | VERIFIED (tests) |
| Independent verifier, fails closed on re-signed forgeries and malformed input | VERIFIED (`verifier-hardening.test.ts`) |
| Challenge / correction issues a new receipt; ancestors must verify | VERIFIED (tests) |
| Portable `.pof.json`, `#pof=` share links, paper receipt, refusal page | VERIFIED (tests); UI smoke NOT TESTED in a browser |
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
2. **GitHub App not installed** on the repo, so Claude cannot push or open
   pull requests.
3. Live site still serves the old build until the branch is merged.
4. No customer evidence yet (brief B gate: 10 interviews before building).
5. No measured ICP costs; no local canister prototype.
6. Real issuer key model, threat model, and legal review missing before any
   real data.

## Recommended next steps

Phase 0 (now): install the GitHub App; merge `fulfilled-hardening` after
preview; owner answers D-OPEN-1 to D-OPEN-4.

Phase 1 (if direction is brief B): interview script and 10 customer
interviews; in parallel, a local-replica ICP prototype that measures the
real cost of issuing, certifying, and storing one receipt.
