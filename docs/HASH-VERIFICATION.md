# Proof of Fulfillment — Hash Verification

Protocol: Proof of Fulfillment. Product: Fulfilled. Object: fulfillment receipt.
We verify the obligation. We do not publish the person.

This file describes what `src/lib/fulfillment/` actually does. If the code and this
file disagree, the code and the golden tests win; fix this file.

## 1. Canonicalization

`canonical.ts` is RFC 8785-style JSON for known payloads: keys sorted by UTF-16 code
unit, no whitespace, `undefined` object members dropped. Only safe integers are
accepted (money in minor units, counts). Fractions, NaN, unsafe integers, Dates, Maps,
and other non-plain objects throw instead of being serialized ambiguously.

## 2. Domain-separated digest

```
digest = "sha256:" + hex( SHA-256( UTF-8( tag + "\n" + canonical_json ) ) )
```

Receipts use the tag `pof.receipt.v1`. Note the single newline between tag and
payload. The hashed payload is the public receipt without `receipt_digest` and
`signature`, so signatures never move golden digests.

## 3. Detached signature

```
message   = UTF-8( "pof.receipt.sig.v1" + "\n" + digest )
signature = Ed25519.sign( private_key, message )      // 64 bytes, 128 lowercase hex
```

Key id `fulfilled-explorer-ed25519-v1`. The private key is published on purpose for this
synthetic explorer; it is not a certificate authority. A valid signature therefore means
only that these bytes were stood behind. Anyone can re-sign a doctored receipt, which is
why section 4 exists.

## 4. Independent checks (`verifier.ts`, never imports the evaluator)

Holds only if every check is true. Malformed input fails closed and never throws.

| Check | Meaning |
|---|---|
| `digest_matches` | Recomputed digest equals the stated digest |
| `signature_valid` | Well-formed Ed25519 signature by the published explorer key over the digest message |
| `policy_known` | Policy hash is in the frozen registry |
| `policy_hash_matches` | Registry id, version, and title match the receipt |
| `required_complete` | Assertions are exactly the policy's required codes, each once; no extras |
| `verdict_consistent` | Every VERIFIED assertion meets the policy's minimum evidence level; the verdict follows from statuses (see below) |
| `not_asserted_complete` | Every policy NOT ASSERTED code is present; none is also asserted; VERIFIED never has an empty list |
| `chain_ok` | Each previous or superseded receipt is present, does not loop, and itself verifies |

Verdict rules: any CONFLICTING or REVOKED gives EXCEPTION; else any FAILED gives FAILED
(PARTIALLY_FULFILLED only when the settlement rule is the sole non-VERIFIED rule); else
any INSUFFICIENT gives INSUFFICIENT_EVIDENCE; else VERIFIED. A required assertion in any
other status supports no verdict.

Known limit: a public receipt does not carry the settled amount, so an all-VERIFIED
receipt relabelled PARTIALLY_FULFILLED cannot be told from a real partial settlement. It
is a cautious downgrade, never an upgrade, and is accepted.

## 5. Flow

1. Receive a `.pof.json`, a `#pof=` fragment, or a paper digest.
2. Canonicalize the public payload and recompute the digest.
3. Check the signature.
4. Look up the policy in the registry; check assertions, levels, verdict, NOT ASSERTED.
5. Verify every ancestor the same way.
6. Report one result: Holds or Does not hold.

Conversation, agents, and chat have no authority to mint or override a verdict.
