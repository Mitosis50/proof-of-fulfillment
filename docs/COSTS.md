# Unit economics model

Status: estimate from published rates, 2026-12-20. **Not measured.** Every ICP
figure must be replaced by a measurement from a local-replica prototype
(`ic0.performance_counter`, `ic0.canister_cycle_balance`) before it is used to
set a price.

## Rates used

- 1 trillion cycles = 1 XDR; ICP docs use 1 XDR = $1.36643 (rate dated
  2026-05-22). Source: docs.internetcomputer.org/references/cycle-costs/
- 13-node subnet: update message base 5M cycles; 1B instructions = 1B cycles;
  ingress 1.2M cycles per message + 2,000 cycles per byte; storage about
  $13.68 per GiB per year; query calls free; canister creation 500B cycles
  (about $0.68, once).
- Threshold ECDSA/Schnorr, production key `key_1` (34-node fiduciary subnet):
  26,153,846,153 cycles per signature, about $0.0357.
- Stripe, US cards: 2.9% + $0.30 per successful charge. ACH: 0.8%, capped at
  $5.
- Vercel: Hobby is non-commercial only; Pro is $20 per member per month.

## Per-receipt marginal cost (assume a 2 KiB receipt, 100M instructions)

| Component | Cycles | USD |
|---|---|---|
| Ingress (1.2M + 2,048 × 2,000) | ~5.3M | ~$0.0000072 |
| Update base fee | 5M | ~$0.0000068 |
| Execution (hash, store, update certified tree) | ~100M (guess) | ~$0.000137 |
| Storage, first year | — | ~$0.000026 |
| **Subtotal without signing** | ~110M | **~$0.00018** |
| Threshold signature per receipt | 26.15B | **$0.0357** |
| Threshold signature per batch of 100 | 261.5M | $0.00036 |
| Threshold signature per batch of 1,000 | 26.2M | $0.000036 |

Conclusion: the historical ~3.7-cent concern is confirmed. A threshold
signature on every receipt costs 3.6 times the 1-cent price. Without
per-receipt threshold signing, marginal infrastructure cost is about
0.02 cents, well under 1 cent, if the instruction guess holds.

## Ways to avoid per-receipt threshold signing

1. **Certified data.** The canister keeps receipts in a certified Merkle tree;
   a query returns the receipt plus a certificate signed by the subnet. No
   per-receipt signing fee. Verifiers need the IC root key.
2. **Batched threshold signature.** Sign one Merkle root per hour or day;
   each receipt carries its Merkle path. One daily signature costs about
   $13 a year regardless of volume.
3. **Off-chain issuer key + ICP anchor.** Sign receipts with an ordinary
   Ed25519 issuer key (as this repo does) and anchor batch roots on ICP.
   Cheapest; the trust then rests on the issuer key's custody.

## Collecting the fee

| Charge | Stripe fee | Share lost |
|---|---|---|
| $0.01 single receipt | $0.30 | not possible |
| $1 starter pack | $0.33 | 33% |
| $10 per 1,000 receipts | $0.59 | 5.9% |
| $10 by ACH | $0.08 | 0.8% |

The $1 starter pack loses a third to card fees. Batches of $10 or more, or
ACH invoicing, are the realistic floor.

## Fixed costs and break-even (rough)

At $0.01 per receipt with 5.9% card fees, net is about $0.0094 per receipt.
Vercel Pro alone ($20/month, one member) needs about **2,130 paid receipts a
month** to cover. This excludes the owner's time, support, legal review,
monitoring, and domain. Hosting the site from an ICP asset canister instead
of Vercel would cut this fixed cost; that option is NOT TESTED.

## To measure next

Local-replica prototype that issues 1,000 receipts and records cycles per
issue, per certified query, per GiB stored, and per batch signature
(`test_key_1` on a local replica costs nothing).
