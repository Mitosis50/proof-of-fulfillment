# Proof of Fulfillment — Hash Verification Process

**Protocol:** Proof of Fulfillment  
**Product:** Fulfilled  
**Object:** fulfillment receipt  
**Tagline:** We verify the obligation. We do not publish the person.

---

## Overview

The hash verification process is deliberately simple, deterministic, and independent of the issuance engine. Verification never re-runs the original evaluation logic and never requires private data.

---

## 1. Canonicalization (before any hashing)

The public receipt payload is turned into a stable byte sequence using **RFC 8785-style JSON Canonicalization Scheme (JCS)**.

- Keys are sorted lexicographically
- No insignificant whitespace
- Numbers and strings are normalized according to the JCS rules
- The result is a single, reproducible sequence of bytes

This step removes any ambiguity that could arise from different JSON serializers.

---

## 2. Domain-separated digest

A SHA-256 digest is computed over:

```
SHA-256( "pof.receipt.v1" || canonical_bytes )
```

- The string `"pof.receipt.v1"` is a domain separator. It prevents the same bytes from being valid in a different context.
- The signature is **never** included in the hashed payload. Digests are always computed on the unsigned public receipt.

The resulting 32-byte value is the **receipt digest**.

---

## 3. Detached signature

An Ed25519 signature is created over the digest only:

```
signature = Ed25519.sign( private_key, digest )
```

- The public key id used in the explorer is `fulfilled-explorer-ed25519-v1`.
- The private key is published on purpose for this synthetic explorer. It is **not** a production certificate authority.
- The signature travels *with* the receipt but is never folded into the digest itself. This keeps golden digests stable across versions.

---

## 4. Independent verification checks

The independent verifier (`verifier.ts`) **must not** import or call the evaluator. It only performs the following checks on the public receipt (or the portable `.pof.json` file):

| Check                    | What it verifies |
|--------------------------|------------------|
| `digest_matches`         | Re-canonicalize the payload → recompute SHA-256 with the same domain tag → exact match with the claimed digest |
| `signature_valid`        | Ed25519 verify of the detached signature against the digest and the known public key |
| `policy_known`           | The policy ID + version exists in the frozen registry |
| `policy_hash_matches`    | The policy body hash stored in the receipt equals the registry hash for that version |
| `required_complete`      | Every assertion the policy marks as required is present and has a valid status |
| `not_asserted_complete`  | The full NOT ASSERTED list required by the policy is present (a VERIFIED receipt with an empty list fails) |
| `verdict_consistent`     | The recorded verdict is consistent with the assertion statuses under the policy rules |
| `chain_ok`               | Any ancestor / correction / challenge links form a valid chain (prior digests still verify) |

**All** of the above must be true for the verifier to report **Holds**.  
One false result → **Does not hold**.

---

## 5. Key design properties

- **Independent** — verification never re-runs the original evaluation logic.
- **Deterministic** — same bytes always produce the same digest.
- **Tamper-evident** — changing any field (including the verdict or the not-asserted list) changes the digest or fails a consistency check.
- **History-preserving** — a later correction issues a *new* receipt that points to the old one; the old digest continues to verify as a historical artifact.
- **Privacy-preserving** — the hashed payload never contains names, diagnoses, grades, invoices, or bank identifiers.

---

## 6. Practical verification flow

When someone verifies a receipt:

1. Receive the portable `.pof.json` (or the `#pof=…` fragment, or a paper receipt’s digest).
2. Re-canonicalize the public payload.
3. Recompute the domain-separated SHA-256 digest.
4. Check the detached Ed25519 signature.
5. Look up the policy version in the frozen registry and confirm its hash.
6. Validate required assertions + complete NOT ASSERTED list.
7. Confirm verdict consistency and any chain links.
8. Output a single result: **Holds** or **Does not hold**.

---

## Notes

- Golden case digests are computed **without** the signature attached.
- A one-byte change to policy, assertions, or payload produces a different digest or fails a consistency check.
- Conversation, agents, or chat interfaces have no authority to mint or override a verdict. They may only report the result of the independent checks above.

---

**End of document.**  
Source of truth: `WHITEPAPER.md`, `AGENTS.project.md`, and `src/lib/fulfillment/` in the repository https://github.com/Mitosis50/proof-of-fulfillment.