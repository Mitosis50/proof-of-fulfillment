import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildDemoLibrary,
  canonicalize,
  detachSeal,
  domainHash,
  signReceiptDigest,
  verifyIndependently,
} from "./index.ts";
import type { SignedReceipt } from "./index.ts";

/**
 * The explorer signing key is published, so anyone can re-sign a doctored
 * receipt. These tests re-seal on purpose: only the independent checks stand
 * between a forged receipt and Holds.
 */
async function reseal(
  original: SignedReceipt,
  mutate: (payload: any) => void,
): Promise<SignedReceipt> {
  const payload: any = structuredClone(detachSeal(original));
  mutate(payload);
  const receipt_digest = await domainHash("pof.receipt.v1", payload);
  return { ...payload, receipt_digest, signature: await signReceiptDigest(receipt_digest) };
}

async function fixture(id: string) {
  const { receipts } = await buildDemoLibrary();
  const receipt = receipts.find((r) => r.receipt_id === id);
  assert.ok(receipt, `missing ${id}`);
  return { receipt, receipts };
}

describe("independent verifier fails closed on re-signed forgeries", () => {
  it("rejects VERIFIED assertions below the policy evidence level", async () => {
    const { receipt, receipts } = await fixture("pof_edu_t2_ok");
    const forged = await reseal(receipt, (p) => {
      for (const a of p.assertions) a.evidence_level = "F";
    });
    const report = await verifyIndependently(forged, receipts);
    assert.equal(report.digest_matches, true);
    assert.equal(report.signature_valid, true);
    assert.equal(report.verdict_consistent, false);
    assert.equal(report.ok, false);
  });

  it("rejects a required assertion that is not VERIFIED under a VERIFIED verdict", async () => {
    const { receipt, receipts } = await fixture("pof_edu_t2_ok");
    const forged = await reseal(receipt, (p) => {
      p.assertions[1].status = "NOT_APPLICABLE";
    });
    const report = await verifyIndependently(forged, receipts);
    assert.equal(report.verdict_consistent, false);
    assert.equal(report.ok, false);
  });

  it("rejects an assertion the policy does not define", async () => {
    const { receipt, receipts } = await fixture("pof_edu_t2_ok");
    const forged = await reseal(receipt, (p) => {
      p.assertions.push({
        code: "GRADES_PASSED",
        label: "Passed",
        status: "VERIFIED",
        evidence_level: "A",
      });
    });
    const report = await verifyIndependently(forged, receipts);
    assert.equal(report.required_complete, false);
    assert.equal(report.ok, false);
  });

  it("rejects a duplicated required assertion", async () => {
    const { receipt, receipts } = await fixture("pof_edu_t2_ok");
    const forged = await reseal(receipt, (p) => {
      p.assertions.push({ ...p.assertions[0] });
    });
    const report = await verifyIndependently(forged, receipts);
    assert.equal(report.required_complete, false);
    assert.equal(report.ok, false);
  });

  it("rejects PARTIALLY_FULFILLED on a failure that is not a settlement shortfall", async () => {
    const { receipt, receipts } = await fixture("pof_care_c1_exp");
    const forged = await reseal(receipt, (p) => {
      p.verdict = "PARTIALLY_FULFILLED";
    });
    const report = await verifyIndependently(forged, receipts);
    assert.equal(report.verdict_consistent, false);
    assert.equal(report.ok, false);
  });

  it("rejects a not-asserted code that is also asserted", async () => {
    const { receipt, receipts } = await fixture("pof_edu_t2_ok");
    const forged = await reseal(receipt, (p) => {
      p.not_asserted.push({ code: p.assertions[0].code, label: "x" });
    });
    const report = await verifyIndependently(forged, receipts);
    assert.equal(report.not_asserted_complete, false);
    assert.equal(report.ok, false);
  });

  it("does not hold when an ancestor no longer verifies", async () => {
    const { receipts } = await buildDemoLibrary();
    const corrected = receipts.find((r) => r.receipt_id === "pof_edu_t2_cr");
    assert.ok(corrected);
    const ancestorId = corrected.previous_receipt_id ?? corrected.supersedes_receipt_id;
    assert.ok(ancestorId, "the correction fixture should name an ancestor");
    const honest = await verifyIndependently(corrected, receipts);
    assert.equal(honest.ok, true);
    const broken = receipts.map((r) =>
      r.receipt_id === ancestorId
        ? { ...r, verdict: r.verdict === "FAILED" ? "VERIFIED" : "FAILED" }
        : r,
    ) as SignedReceipt[];
    const report = await verifyIndependently(corrected, broken);
    assert.equal(report.chain_ok, false);
    assert.equal(report.ok, false);
  });

  it("does not hold when a receipt names itself as its ancestor", async () => {
    const { receipt, receipts } = await fixture("pof_edu_t2_ok");
    const forged = await reseal(receipt, (p) => {
      p.previous_receipt_id = p.receipt_id;
    });
    const report = await verifyIndependently(forged, [...receipts, forged]);
    assert.equal(report.chain_ok, false);
    assert.equal(report.ok, false);
  });

  it("never throws on malformed input", async () => {
    const { receipt } = await fixture("pof_edu_t2_ok");
    const bad: unknown[] = [
      null,
      "text",
      {},
      { ...receipt, assertions: undefined },
      { ...receipt, not_asserted: "none" },
      { ...receipt, verdict: "GREAT" },
      { ...receipt, policy: null },
      { ...receipt, signature: { ...receipt.signature, signature: "zz" } },
    ];
    for (const input of bad) {
      const report = await verifyIndependently(input as SignedReceipt, []);
      assert.equal(report.ok, false);
    }
  });

  it("the public example still Holds", async () => {
    const { receipt, receipts } = await fixture("pof_edu_t2_ok");
    assert.equal((await verifyIndependently(receipt, receipts)).ok, true);
  });
});

describe("canonicalization refuses ambiguous input", () => {
  it("rejects unsafe integers, fractions, and non-plain objects", () => {
    assert.throws(() => canonicalize({ n: 2 ** 53 }));
    assert.throws(() => canonicalize({ n: 1.5 }));
    assert.throws(() => canonicalize({ n: Number.NaN }));
    assert.throws(() => canonicalize({ d: new Date(0) }));
    assert.throws(() => canonicalize({ m: new Map() }));
    assert.throws(() => canonicalize({ u: [undefined] }));
  });

  it("sorts keys and drops undefined object members", () => {
    assert.equal(canonicalize({ b: 1, a: [true, null], c: undefined }), '{"a":[true,null],"b":1}');
  });
});
