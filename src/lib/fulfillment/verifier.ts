/**
 * Independent verifier.
 * Does not import the production evaluator. It only re-canonicalizes a public
 * receipt, recomputes the digest, checks the detached signature, and checks
 * policy-registry consistency.
 *
 * The explorer signing key is published on purpose, so a signature proves only
 * that these bytes were stood behind. Anyone can re-sign a doctored receipt.
 * The checks below are therefore what makes a receipt Hold: the assertions
 * must be exactly the policy's required set, every VERIFIED assertion must
 * meet the policy's minimum evidence level, the verdict must follow from the
 * assertion statuses, and every ancestor must itself verify.
 *
 * Anything malformed fails closed. This function never throws on bad input.
 */
import type {
  EvidenceLevel,
  IndependentReport,
  SignedReceipt,
} from "./types.ts";
import { ASSERTION_STATUSES, EVIDENCE_LEVELS, VERDICTS } from "./types.ts";
import { domainHash } from "./hash.ts";
import { findPolicyByHash } from "./policies.ts";
import { detachSeal, verifyReceiptSignature } from "./sign.ts";

/** Rules whose FAILED status may still yield PARTIALLY_FULFILLED. */
const SETTLEMENT_CODES = new Set([
  "SETTLEMENT_CONFIRMED",
  "PAYMENT_OR_FUNDING_CONFIRMED",
]);

/** Ancestors are followed this deep and no further. */
const MAX_CHAIN_DEPTH = 16;

function levelMeets(actual: EvidenceLevel, min: EvidenceLevel): boolean {
  return EVIDENCE_LEVELS.indexOf(actual) <= EVIDENCE_LEVELS.indexOf(min);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

/** Returns the reasons a value cannot be read as a signed receipt. */
function shapeProblems(value: unknown): string[] {
  if (!isRecord(value)) return ["Receipt is not an object."];
  const problems: string[] = [];
  if (!isString(value.receipt_id)) problems.push("receipt_id is not a string.");
  if (!isString(value.receipt_digest)) problems.push("receipt_digest is not a string.");
  if (!isRecord(value.policy)) {
    problems.push("policy is missing.");
  } else {
    const p = value.policy;
    if (!isString(p.id) || !isString(p.version) || !isString(p.hash) || !isString(p.title)) {
      problems.push("policy must carry string id, version, hash, and title.");
    }
  }
  if (!(VERDICTS as readonly string[]).includes(value.verdict as string)) {
    problems.push("verdict is not a known verdict.");
  }
  if (!Array.isArray(value.assertions)) {
    problems.push("assertions is not a list.");
  } else {
    for (const a of value.assertions) {
      if (
        !isRecord(a) ||
        !isString(a.code) ||
        !(ASSERTION_STATUSES as readonly string[]).includes(a.status as string) ||
        !(EVIDENCE_LEVELS as readonly string[]).includes(a.evidence_level as string)
      ) {
        problems.push("An assertion has a missing code, an unknown status, or an unknown evidence level.");
        break;
      }
    }
  }
  if (!Array.isArray(value.not_asserted)) {
    problems.push("not_asserted is not a list.");
  } else if (value.not_asserted.some((n) => !isRecord(n) || !isString(n.code))) {
    problems.push("A not-asserted entry has no code.");
  }
  if (!isNullableString(value.previous_receipt_id)) {
    problems.push("previous_receipt_id must be a string or null.");
  }
  if (!isNullableString(value.supersedes_receipt_id)) {
    problems.push("supersedes_receipt_id must be a string or null.");
  }
  return problems;
}

/** Which verdicts the assertion statuses allow, mirroring the published rules. */
function allowedVerdicts(
  assertions: SignedReceipt["assertions"],
): { allowed: SignedReceipt["verdict"][]; note?: string } {
  const statuses = assertions.map((a) => a.status);
  if (statuses.includes("CONFLICTING") || statuses.includes("REVOKED")) {
    return { allowed: ["EXCEPTION"] };
  }
  if (statuses.includes("FAILED")) {
    const othersNotVerified = assertions.some(
      (a) => !SETTLEMENT_CODES.has(a.code) && a.status !== "VERIFIED",
    );
    const settlement = assertions.find((a) => SETTLEMENT_CODES.has(a.code));
    const partialPossible =
      !othersNotVerified && settlement !== undefined && settlement.status === "FAILED";
    return { allowed: partialPossible ? ["FAILED", "PARTIALLY_FULFILLED"] : ["FAILED"] };
  }
  if (statuses.includes("INSUFFICIENT")) {
    return { allowed: ["INSUFFICIENT_EVIDENCE"] };
  }
  if (statuses.some((s) => s !== "VERIFIED")) {
    return {
      allowed: [],
      note: "A required assertion is neither VERIFIED nor failed; no verdict follows from that.",
    };
  }
  // All VERIFIED. A public receipt does not carry the settled amount, so a
  // partial settlement with every rule met cannot be told apart from VERIFIED.
  // PARTIALLY_FULFILLED is the cautious reading, so it is accepted.
  return { allowed: ["VERIFIED", "PARTIALLY_FULFILLED"] };
}

function failedReport(
  receipt: unknown,
  notes: string[],
  extra: Partial<IndependentReport> = {},
): IndependentReport {
  const r = isRecord(receipt) ? receipt : {};
  return {
    ok: false,
    digest_matches: false,
    computed_digest: "",
    stated_digest: isString(r.receipt_digest) ? r.receipt_digest : "",
    signature_valid: false,
    signer_key_id: isRecord(r.signature) && isString(r.signature.key_id) ? r.signature.key_id : null,
    policy_known: false,
    policy_hash_matches: false,
    required_complete: false,
    verdict_consistent: false,
    not_asserted_complete: false,
    chain_ok: false,
    notes,
    ...extra,
  };
}

export async function verifyIndependently(
  receipt: SignedReceipt,
  chain: SignedReceipt[] = [],
): Promise<IndependentReport> {
  try {
    return await verifyInternal(receipt, chain, []);
  } catch {
    return failedReport(receipt, ["Receipt could not be read. It does not hold."]);
  }
}

async function verifyInternal(
  receipt: SignedReceipt,
  chain: SignedReceipt[],
  trail: string[],
): Promise<IndependentReport> {
  const problems = shapeProblems(receipt);
  if (problems.length > 0) {
    return failedReport(receipt, [...problems, "Receipt is malformed. It does not hold."]);
  }

  const notes: string[] = [];
  const payload = detachSeal(receipt);
  const computed = await domainHash("pof.receipt.v1", payload);
  const digest_matches = computed === receipt.receipt_digest;
  if (!digest_matches) {
    notes.push("Receipt digest does not match canonical payload.");
  }

  const sig = await verifyReceiptSignature(receipt.receipt_digest, receipt.signature);
  const signature_valid = sig.ok;
  notes.push(sig.note);

  const policy = await findPolicyByHash(receipt.policy.hash);
  const policy_known = Boolean(policy);
  const policy_hash_matches = policy
    ? policy.policy_hash === receipt.policy.hash &&
      policy.policy_id === receipt.policy.id &&
      policy.version === receipt.policy.version &&
      policy.title === receipt.policy.title
    : false;
  if (!policy_known) notes.push("Policy hash is not in the local registry.");
  if (policy && !policy_hash_matches) {
    notes.push("Policy identifier does not match the hashed artifact.");
  }

  // The assertions must be exactly the policy's required set, once each.
  let required_complete = true;
  if (policy) {
    const seen = new Map<string, number>();
    for (const a of receipt.assertions) seen.set(a.code, (seen.get(a.code) ?? 0) + 1);
    const requiredCodes = new Set(policy.required.map((r) => r.code));
    for (const rule of policy.required) {
      if (!seen.has(rule.code)) {
        required_complete = false;
        notes.push(`Missing required assertion ${rule.code}.`);
      }
    }
    for (const [code, count] of seen) {
      if (!requiredCodes.has(code)) {
        required_complete = false;
        notes.push(`Assertion ${code} is not part of policy ${policy.policy_id}.`);
      } else if (count > 1) {
        required_complete = false;
        notes.push(`Assertion ${code} appears more than once.`);
      }
    }
  }

  // The verdict must follow from the statuses, and VERIFIED must meet the
  // policy's evidence floor.
  let verdict_consistent = true;
  if (policy) {
    for (const a of receipt.assertions) {
      const rule = policy.required.find((r) => r.code === a.code);
      if (rule && a.status === "VERIFIED" && !levelMeets(a.evidence_level, rule.min_level)) {
        verdict_consistent = false;
        notes.push(
          `Assertion ${a.code} is VERIFIED at level ${a.evidence_level}, below the required ${rule.min_level}.`,
        );
      }
    }
  }
  const expected = allowedVerdicts(receipt.assertions);
  if (expected.note) notes.push(expected.note);
  if (!expected.allowed.includes(receipt.verdict)) {
    verdict_consistent = false;
    notes.push(`Verdict ${receipt.verdict} is inconsistent with assertion statuses.`);
  }

  let not_asserted_complete = true;
  if (policy) {
    for (const item of policy.not_asserted) {
      if (!receipt.not_asserted.some((n) => n.code === item.code)) {
        not_asserted_complete = false;
        notes.push(`Receipt omits required NOT ASSERTED claim ${item.code}.`);
      }
    }
  }
  const assertedCodes = new Set(receipt.assertions.map((a) => a.code));
  for (const n of receipt.not_asserted) {
    if (assertedCodes.has(n.code)) {
      not_asserted_complete = false;
      notes.push(`${n.code} is both asserted and not asserted.`);
    }
  }
  if (receipt.verdict === "VERIFIED" && receipt.not_asserted.length === 0) {
    notes.push("A VERIFIED receipt must still name what was not asserted.");
    not_asserted_complete = false;
  }

  // History stays intact: every referenced ancestor must be present, must not
  // loop back, and must itself verify.
  let chain_ok = true;
  const nextTrail = [...trail, receipt.receipt_id];
  const links: [string, string | null][] = [
    ["Previous", receipt.previous_receipt_id],
    ["Superseded", receipt.supersedes_receipt_id],
  ];
  for (const [label, ref] of links) {
    if (!ref) continue;
    if (nextTrail.includes(ref)) {
      chain_ok = false;
      notes.push(`${label} receipt ${ref} loops back into its own history.`);
      continue;
    }
    if (nextTrail.length >= MAX_CHAIN_DEPTH) {
      chain_ok = false;
      notes.push("Receipt history is deeper than this verifier follows.");
      continue;
    }
    const prior = chain.find((r) => isRecord(r) && r.receipt_id === ref);
    if (!prior) {
      chain_ok = false;
      notes.push(`${label} receipt is not available to this verifier.`);
      continue;
    }
    const priorReport = await verifyInternal(prior, chain, nextTrail);
    if (!priorReport.ok) {
      chain_ok = false;
      notes.push(`${label} receipt ${ref} no longer verifies.`);
    }
  }

  const ok =
    digest_matches &&
    signature_valid &&
    policy_known &&
    policy_hash_matches &&
    required_complete &&
    verdict_consistent &&
    not_asserted_complete &&
    chain_ok;

  if (ok) notes.push("Independent verification passed. History is intact.");

  return {
    ok,
    digest_matches,
    computed_digest: computed,
    stated_digest: receipt.receipt_digest,
    signature_valid,
    signer_key_id: receipt.signature?.key_id ?? null,
    policy_known,
    policy_hash_matches,
    required_complete,
    verdict_consistent,
    not_asserted_complete,
    chain_ok,
    notes,
  };
}
