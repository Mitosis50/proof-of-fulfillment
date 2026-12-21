# Fulfilled / Proof of Fulfillment — Handover for Claude

**Date of handover:** 2026-12-20  
**Repo:** https://github.com/Mitosis50/proof-of-fulfillment  
**License:** Apache License 2.0  
**Owner / maintainer:** Mitosis50  
**Product name:** Fulfilled  
**Protocol name:** Proof of Fulfillment  
**Object:** fulfillment receipt  
**Tagline (non-negotiable):** *We verify the obligation. We do not publish the person.*

---

## 1. One-paragraph summary

**Fulfilled** is a privacy-preserving receipt explorer and protocol for *bounded obligations* only — one term of tuition, one licensed consult, or one month of rent. A public **fulfillment receipt** proves that required evidence held under a frozen, published policy version. It deliberately does **not** prove a person, a diagnosis, a grade, academic performance, clinical outcome, creditworthiness, or any metaphysical truth. The repository is a **synthetic explorer** (no real students, patients, invoices, or bank identifiers). Auth is permanently off. Independent verification is free and does not reuse the issuance engine.

---

## 2. Core doctrine (load-bearing — never relax)

1. Verify evidence, not metaphysical truth.
2. Private lives stay off the public record. No names, emails, diagnoses, grades, invoices, bank identifiers, or household rosters on any receipt or portable file.
3. Policy versions are immutable. A one-byte change = new version + new hash.
4. Conclusions are correctable. Challenge/correction issues a *new* receipt; the prior digest still verifies as history.
5. No pay-for-verdict. Independent verification is free.
6. Conversation is not authority. Agents/chats may only report “Holds” or “Does not hold.” They may never mint `VERIFIED`, authorize funds, or rewrite policy.

**NOT ASSERTED is mandatory.** A `VERIFIED` receipt with an empty `not_asserted` list is invalid.

- Education receipts never assert academic performance, grades, transcripts, or attendance.
- Care receipts never assert clinical correctness, diagnosis, treatment effectiveness, or medical necessity.
- Housing receipts never assert creditworthiness, household roster, housing quality, or eviction history.

---

## 3. Architecture (do not collapse)

```
Intent → Obligation → Evidence → Policy → Verification run → Verdict → Receipt
```

- **Evaluator** (`evaluator.ts`) produces the receipt. It may see synthetic private evidence.
- **Independent verifier** (`verifier.ts`) must **not** import the evaluator. It only re-canonicalizes the public receipt, recomputes the digest, and checks policy-registry consistency, required assertions, NOT ASSERTED list, and chain links.
- Canonicalization: RFC 8785-style JCS.
- Digest = SHA-256 over domain-separated tag `pof.receipt.v1` + canonical bytes.
- Signature is detached Ed25519 on the digest only (never inside the hashed payload).
- Demo key id: `fulfilled-explorer-ed25519-v1` (private key is published on purpose for this explorer; it is not a production CA).
- Challenge and correction **issue a new receipt**. History is never mutated.
- Live workshop receipts use ids `pof_live_*`. Museum fixtures keep `pof_edu_*` / `pof_care_*` / `pof_rent_*`.

Portable artifacts:
- `.pof.json` file (public receipt + any ancestors). Privacy scan refuses any file that contains a person.
- Share link via URL fragment `#pof=…` (fragment is never sent to a server).
- Paper/PDF receipt with full digest, assertions, and not-asserted list.

---

## 4. Three frozen policies (v1.0.0)

| Policy        | Version | Hash |
|---------------|---------|------|
| EDU-TUITION   | 1.0.0   | `sha256:4d234eef41aecd0a114e172ceae7ad6122d16c9c615489583e15c43d240aad7a` |
| CARE-CONSULT  | 1.0.0   | `sha256:d455e8ec35b08de5bf224f9d8eed768f42a50b13cf3aa4c7c6831a65670f7be8` |
| HOUSING-RENT  | 1.0.0   | `sha256:d71e337d7daa799f97007d528925ce8e3874fb59c5000cb4f3895d8bea956f11` |

Pinned at `/registry` and `/registry.json`. Any drift fails the build. A one-byte policy change is a new version.

---

## 5. Golden cases (the living specification)

These verdicts and their digests are frozen. Changing any of them fails the test suite:

| Receipt ID          | Frozen verdict              |
|---------------------|-----------------------------|
| `pof_edu_t2_ok`     | Verified                    |
| `pof_care_c1_ok`    | Verified                    |
| `pof_rent_m9_ok`    | Verified                    |
| `pof_edu_t2_dup`    | Exception                   |
| `pof_edu_t2_part`   | Partially fulfilled         |
| `pof_care_c1_exp`   | Failed                      |
| `pof_rent_m9_dup`   | Exception                   |
| `pof_rent_m9_vac`   | Failed                      |
| `pof_edu_t2_cr`     | Failed (corrected)          |

Also frozen:
- Tamper the verdict → Does not hold
- Omit not-asserted → Does not hold
- Flip a signature byte → Does not hold
- Digests are computed **without** the signature attached

Public one-tap example that must remain VERIFIED: `pof_edu_t2_ok` (`/verify?example=pof_edu_t2_ok`).

---

## 6. Independent verification checks

Independent verify reports **Holds** only if *every* check is true:

- `digest_matches`
- `signature_valid`
- `policy_known`
- `policy_hash_matches`
- `required_complete`
- `not_asserted_complete`
- `verdict_consistent`
- `chain_ok`

One false → **Does not hold**. Conversation is not authority.

---

## 7. Naming rules (allowed vs banned)

**Use these words:**
- obligation
- evidence
- policy
- verification run
- verdict
- fulfillment receipt
- commitment / digest
- not asserted
- challenge / correction / supersede

**Never use for this product:**
- CareLedger / Proof of Care
- trust score, social credit
- healed, cured, learned, passed
- student name, patient name (or any PII)
- on-chain identity
- guaranteed, certified true
- “AI decided” / “the agent verified”
- ledger of people

UI copy: complete sentences, paper-calm, no hype, no emoji unless the user asks. Speaks to a grandmother and a sponsor.

---

## 8. Stack & key file locations

- Framework: TanStack Start, file routes in `src/routes/`
- State: Zustand + localStorage (`src/store/receipts.ts`)
- Theme: paper cream `#F3EFE6`, ink `#1A1714`, pine `#2F4A42`; Newsreader + Source Sans 3
- Engine: `src/lib/fulfillment/`
- Receipt UI: `src/components/receipt/FulfillmentReceipt.tsx`
- Naming source of truth: `src/lib/fulfillment/naming.ts` + `/naming` page
- Product constitution: root `AGENTS.project.md`
- Engine rules: `src/lib/fulfillment/AGENTS.md`
- Whitepaper: `WHITEPAPER.md`
- Human check protocol: `HUMAN-CHECK.md`

**Key routes:**
| Route | Role |
|-------|------|
| `/` | Manifesto + museum cases |
| `/workshop` | Live synthetic issuance |
| `/verify` | Independent verifier |
| `/receipts/$id` | Public receipt view |
| `/doctrine` | Doctrine + golden case table |
| `/naming` | Allowed / banned words |
| `/policies` | Published policies |
| `/agents` | Machine contract |
| `/demo/tuition`, `/demo/consult`, `/demo/rent` | Guided demos |
| `/challenge` | Challenge museum |

Auth is **OFF**. Do not add accounts, family login, or a database of people.

---

## 9. What you may build next (only if asked)

- Additional *bounded* policies, each with its own golden cases and a complete NOT ASSERTED list.
- Never a general-purpose “anything” policy.
- Open-source layout is already in place (LICENSE, NOTICE, CONTRIBUTING, SECURITY).

---

## 10. What you must not build

- Real payment rails, wallets, escrow, or settlement systems
- Licensed money movement or disbursement
- Identity wallets that publish people
- Agent tools that can issue `VERIFIED` or authorize funds
- Rust/WASM rewrite of a working engine
- Feature flags around doctrine
- Dark patterns, engagement hacks, or social ranking
- CareLedger / Proof of Care branding
- Real students, patients, invoices, or bank identifiers

---

## 11. How to work (agent / maintainer rules)

1. Read `AGENTS.project.md` and `src/lib/fulfillment/AGENTS.md` *before* touching the engine, receipts, copy, or policies.
2. Prefer editing existing files. Do not add abstraction for a single use.
3. After engine or receipt changes: run `npm run test:fulfillment` and `npm run typecheck`.  
   After UI changes: smoke-test `/workshop`, `/verify`, `/doctrine`, `/naming`, and a receipt page at 1280px and 390px.
4. `npm run build` already runs the fulfillment tests. Keep that gate.
5. Speak to the user in product terms. Do not mention ports, workspace paths, or tool names.
6. If asked to add “viral” value, add integrity, not spectacle.
7. Owner intent is locked: open-source, transparent, honest, integrity, privacy. Maintain that even when a flashier demo would be easier.

---

## 12. Hosting notes

Intended public home = repository the owner controls + Vercel project the owner controls + domain the owner controls.  
Build command: `npm run build` (already set in `vercel.json`).  
Set `VITE_AUTH_ENABLED=false`.  
Node 22. The build fails if golden verdicts or policy hashes drift. That is correct.

---

## 13. Quick-start checklist for a new agent (Claude)

1. Open the repo: https://github.com/Mitosis50/proof-of-fulfillment
2. Read in order: `README.md` → `WHITEPAPER.md` → `AGENTS.project.md` → `src/lib/fulfillment/AGENTS.md`
3. Run: `npm install && npm run test:fulfillment && npm run typecheck`
4. Explore: `/workshop`, `/verify?example=pof_edu_t2_ok`, `/doctrine`, `/naming`
5. Never add real PII.  
   Never weaken or empty the NOT ASSERTED list.  
   Never let an agent mint a verdict.  
   Never mutate history.  
   Never revive CareLedger / Proof of Care language.

---

**End of handover.**  
All frozen hashes, golden cases, doctrine points, and architectural separations above are authoritative as of 2026-12-20. Any change that would allow a receipt to claim a person, an outcome, or a mutable policy is a protocol violation.