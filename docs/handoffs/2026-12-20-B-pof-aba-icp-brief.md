# Proof of Fulfillment (PoF)
## Project handoff and implementation brief for Claude

**Document purpose:** Give Claude a durable, self-contained project brief for independently assessing, designing, and advancing Proof of Fulfillment (PoF).

**Project owner:** repository owner (Mitosis50)  
**Repository / deployment status:** Not established in this brief. Claude must discover and verify any existing repositories, code, deployments, or artifacts before assuming implementation exists.  
**Document status:** Working handoff. Decisions explicitly made by the project owner are distinguished from hypotheses and items requiring validation.

---

# 1. Executive summary

Proof of Fulfillment (PoF) is intended to be a low-cost, privacy-conscious evidence and receipt infrastructure for recording whether an agreed task, service, or deliverable was fulfilled. It should make claims easier to inspect, verify, challenge, and correct without becoming a payment processor, escrow provider, or financial intermediary.

The initial market wedge is **ABA parent-coaching receipts**. A parallel, low-risk second use case is **open-source software (OSS) bounty fulfillment**, which can demonstrate the core receipt model without protected health information (PHI). The product should start narrowly and prove that a receipt is useful to the people who create, receive, and independently verify it.

The core product proposition:

- Record a clearly scoped agreement or fulfillment event.
- Capture attributable evidence and the relevant parties' attestations.
- Issue a durable, uniquely identified receipt.
- Permit free reading and independent verification.
- Preserve challenges, corrections, and superseding records as an auditable history rather than silently rewriting the past.
- Charge organizations or agent operators for newly issued receipts, not families or readers.
- Keep all money movement, payment authorization, escrow, settlement, refunds, and fund release outside PoF.

**Target economics:** one free receipt per organization, then **$0.01 per newly issued receipt**. A **$1 starter pack** is a possible simple onboarding purchase, equivalent to 100 paid receipts at the target rate. Reading and independent verification remain free. Retries are never charged. Batch billing (for example, $10 per 1,000 receipts) is a preferred way to reduce payment-collection overhead.

**Infrastructure direction:** Internet Computer (ICP) is the primary infrastructure candidate. IPFS is an optional storage/distribution component to evaluate, not a requirement and not a reason to weaken privacy. Do not assume that putting sensitive evidence on a public or content-addressed network is acceptable.

A major unresolved economic risk is the previously discussed estimate that ICP threshold-signature costs could be approximately **$0.037 per receipt** under the assumptions then being considered. That would exceed the $0.01 target before other costs. Claude must independently verify the current cost model and determine whether threshold signatures are actually needed for each receipt, whether a different verification design is appropriate, and whether the product can meet its unit-economics target without misleading claims. Do not quietly increase the price or ignore the issue.

---

# 2. Product mission and design principles

## 2.1 Mission

Create a neutral, inspectable proof-of-fulfillment layer that can answer:

1. What was agreed to?
2. What was claimed to have been completed?
3. Who attested to the agreement and fulfillment?
4. What evidence was attached or referenced?
5. What checks were performed?
6. Was the claim accepted, disputed, corrected, or superseded?
7. Can another party independently verify the receipt and its history?

PoF should establish a trustworthy record of a fulfillment claim. It must not claim to prove more than the evidence and attestations actually establish.

## 2.2 Principles

- **Evidence over marketing:** claims must be backed by inspectable records and reproducible checks.
- **Privacy by design:** collect the minimum necessary data; avoid putting PHI or sensitive raw evidence on public ledgers or public IPFS.
- **Free verification:** anyone authorized to see a receipt should be able to read and verify it without paying PoF.
- **Idempotency:** retries must not create duplicate billable receipts.
- **No hidden financial control:** PoF never controls or settles the underlying money.
- **Correction, not erasure:** preserve the fact that a record was challenged or corrected; use append-only events and superseding receipts where appropriate.
- **Portable evidence:** avoid unnecessary lock-in; use clear schemas and exportable receipt data.
- **Simple first release:** start with the minimum viable receipt lifecycle, not a broad marketplace or generalized workflow platform.
- **Transparent human/agent participation:** identify whether an action was performed by a person, organization, or agent acting under a defined authority.

---

# 3. Initial use cases and sequencing

## 3.1 First wedge: ABA parent-coaching receipts

The first target workflow is documenting an agreed parent-coaching session or service and its fulfillment.

A receipt may need to represent:

- An agreed session or service scope.
- The provider or organization responsible.
- A parent/caregiver acknowledgment, or a recorded dispute / inability to acknowledge.
- A provider attestation that the agreed service occurred.
- Relevant evidence references and integrity commitments.
- The checks applied to the claim.
- A status such as issued, challenged, corrected, or superseded.
- The receipt's creation time, unique identifier, and verification material.

Important limits:

- PoF is not a clinical record system, diagnosis tool, treatment recommendation system, billing adjudicator, or substitute for professional judgment.
- Do not store detailed clinical notes, child identifiers, diagnoses, behavioral data, or other PHI in public ledger state.
- Do not assume that a hash makes sensitive data safe to publish. Metadata and hashes can themselves leak information or enable confirmation attacks.
- The product must not imply that a receipt proves clinical quality, medical necessity, or a successful treatment outcome. It records a scoped claim and the evidence/attestations associated with it.
- The provider and parent/caregiver should have clear ways to see what they are attesting to and to raise a disagreement.
- Any HIPAA or other regulatory applicability must be assessed by qualified counsel and relevant customers. Do not make a blanket claim that PoF is “HIPAA compliant.”

The initial workflow should be designed around the smallest real-world event that prospective ABA providers and parent-coaching organizations say they would actually use and pay for.

## 3.2 Second lane: OSS bounty fulfillment

OSS bounties are a parallel or follow-on use case with no PHI by design.

A receipt may represent:

- A bounty or task description and acceptance criteria.
- The repository and exact commit / pull request reference.
- Submitted implementation evidence.
- Automated test results or other reproducible checks.
- Maintainer review and explicit acceptance / rejection.
- Corrections, resubmissions, and final status.

This is useful for testing the generic receipt model with public artifacts and a technically sophisticated audience. Do not let this second lane distract from validating the ABA wedge.

## 3.3 Explicit sequencing

1. Validate the ABA parent-coaching workflow with prospective customers.
2. Define a minimal, safe receipt schema and prove the end-to-end lifecycle.
3. Use OSS bounty fulfillment as a parallel zero-PHI test lane where it helps validate generic mechanisms.
4. Expand only after real usage, trust, privacy, and unit economics are demonstrated.

---

# 4. Users, roles, and incentives

Potential roles include:

- **Issuing organization:** creates and pays for new receipts.
- **Provider / fulfiller:** attests to the service or work performed.
- **Recipient / parent / requester:** acknowledges, disputes, or views the fulfillment record.
- **Reviewer / verifier:** checks receipt integrity and the evidence available to them.
- **Organization administrator:** manages authorized users, policies, and billing.
- **Agent operator:** may automate authorized workflow steps and pay for receipts it issues.
- **Independent auditor:** inspects permitted records and verifies integrity.

The organization or agent operator pays. The family/parent should not be the payer for the initial ABA use case. Reading and independent verification are free.

Claude should validate which roles are actually needed for the first release. Do not build a complex role system before confirming the real workflow.

---

# 5. Receipt lifecycle and data model

## 5.1 Minimum lifecycle

A proposed lifecycle to validate:

1. **Agreement created** — parties, scope, acceptance criteria, and policy are defined.
2. **Agreement acknowledged** — required parties attest to the agreement.
3. **Fulfillment submitted** — fulfiller submits a claim and evidence references.
4. **Validation performed** — schema, authorization, integrity, and configured checks run.
5. **Receipt issued** — a unique, immutable receipt identifier is created for a newly accepted issuance.
6. **Acknowledged or disputed** — recipient may acknowledge, dispute, or record a reason for non-acknowledgment.
7. **Corrected or superseded** — later events reference the prior receipt; original history remains visible to authorized readers.
8. **Verified** — an independent verifier checks the receipt's integrity and signatures / attestations against the published verification rules.

The precise state machine must be formalized. Avoid ambiguous states and transitions.

## 5.2 Candidate receipt fields

The following are design candidates, not a final schema:

- Schema version.
- Receipt ID.
- Organization / issuer identifier.
- Agreement ID or commitment.
- Fulfillment category.
- Scope / acceptance-criteria commitment.
- Relevant party identifiers or privacy-preserving references.
- Fulfiller attestation.
- Recipient acknowledgment, dispute, or non-response status.
- Evidence manifest and integrity commitments.
- Validation rules and version.
- Validation results.
- Created / issued timestamps and ordering metadata.
- Previous receipt / supersedes / correction references.
- Status and reason codes.
- Cryptographic signatures or authenticated attestations.
- Verification instructions and public-key / identity references.
- Billing idempotency reference (kept separate from sensitive receipt content where possible).

Keep personally identifying and sensitive information off public state unless a reviewed legal and privacy design explicitly permits it. Prefer minimal metadata, scoped identifiers, encrypted off-chain storage, and access-controlled retrieval. A receipt should remain independently verifiable without disclosing private source documents to the public.

## 5.3 Evidence handling

Separate:

1. **Receipt metadata** — minimal information needed to identify and verify the record.
2. **Evidence manifest** — descriptions, content types, sizes, and integrity commitments.
3. **Evidence bytes** — private source files, stored only in an approved access-controlled location.
4. **Verification result** — what was checked, by which version of which verifier, and the outcome.

Potential evidence storage options:

- Private encrypted object storage or customer-controlled storage for sensitive files.
- ICP for receipt state, commitments, authorization, and certification where appropriate.
- IPFS only for public or appropriately encrypted, non-sensitive artifacts when there is a concrete benefit.

Never put PHI or confidential customer evidence on public IPFS by default. Encryption does not automatically solve metadata leakage, key management, deletion, retention, or legal access issues. Evaluate the entire lifecycle.

---

# 6. ICP and IPFS architecture direction

## 6.1 ICP as primary infrastructure

The project owner selected ICP as the primary infrastructure direction. Claude should assess an ICP-native implementation for:

- Canister-based receipt issuance and state transitions.
- Stable storage and upgrade-safe state.
- Authorization and organization boundaries.
- Deterministic receipt identifiers / commitments.
- Certified data or other verifiable state proofs where justified.
- Independent receipt verification.
- Idempotent issuance and billing records.
- Resource accounting and cycle budgets.
- Recovery and controller separation.
- Export and portability.

Do not assume every receipt needs an ICP threshold signature. Determine which guarantees require threshold signatures, which can be provided by certified data / canister signatures / signed attestations, and what the current protocol costs are. Validate against current ICP documentation and actual measurements.

## 6.2 IPFS as optional component

IPFS remains an option, not the default for all evidence.

Evaluate it for:
- Public OSS artifacts.
- Public, non-sensitive evidence packages.
- Content-addressed distribution where persistence and pinning are explicitly funded and managed.

Do not use public IPFS for ABA PHI or private evidence. A content identifier is not an access-control mechanism. If private content is ever stored in a content-addressed system, require a separately reviewed encryption, key lifecycle, access, retention, and revocation design.

## 6.3 Avoid premature complexity

Do not add multichain support, token incentives, a marketplace, escrow, or a generalized payment system to the MVP. ICP is the primary target; IPFS is optional. Keep the receipt format portable so a future migration is possible without building multichain infrastructure now.

---

# 7. Money boundary and regulatory risk

This boundary is a hard architectural constraint.

**PoF records and verifies fulfillment evidence. It does not control the underlying funds.**

PoF must not:

- Hold customer funds.
- Hold escrow balances or escrow keys.
- Initiate, authorize, release, block, redirect, or refund payments between the parties.
- Decide whether a payer must pay a fulfiller.
- Custody payment credentials or private keys used to control customer funds.
- Become the settlement layer for the underlying transaction.

Fund control and settlement stay outside the system. The payer and payee use their existing independent payment provider / financial arrangement. PoF can record a fulfillment receipt but must not operate as the payment intermediary.

PoF may need to collect its own software/service fees. Keep that billing flow separate from the underlying fulfillment payment and do not conflate the two. Use a third-party payment processor or another legally reviewed method for PoF's own fees. The application should not have authority over customer-to-provider funds.

The project owner previously flagged money transmission as a high-risk boundary. Claude must preserve this separation in product language, API design, key architecture, user flows, and contracts. Obtain qualified legal review before launch; do not present this brief as a legal determination.

---

# 8. Pricing and unit economics

## 8.1 Owner-approved target

- One free receipt per organization.
- Then **$0.01 per newly issued receipt**.
- Organizations and agent operators pay.
- Do not make receipts free for families as the core pricing policy.
- Reading and independent verification are free.
- Retries are never charged.
- Rejected, duplicate, oversized, or unauthorized submissions are not charged.
- Consider batch billing, such as **$10 per 1,000 receipts**.
- A **$1 starter pack** is a possible onboarding mechanism at the one-cent target (100 paid receipts).

Clarify in product terms what counts as a newly issued receipt. A submission attempt, validation attempt, network retry, page view, or independent verification is not a new receipt.

## 8.2 Idempotency and billing

Billing must be tied to a successfully accepted, newly issued receipt, not to request count.

Required behavior:
- Stable idempotency key for issuance.
- Same request retried returns the same receipt / result and does not charge again.
- Duplicate receipt creation is prevented.
- Failed or rejected requests are not billed.
- Unauthorized and oversized submissions are rejected before billable issuance.
- Billing ledger is auditable and reconciles exactly to issued receipt IDs.
- A receipt issuance and its billing event must be made atomic or recoverably consistent.
- No double-charge during canister upgrade, retry, timeout, or client reconnect.
- Clear handling of reversals if an issuance is later found invalid; do not silently delete the historical receipt or billing record.

## 8.3 Unit economics concern

A previous planning estimate put ICP threshold-signature cost at roughly **$0.037 per receipt**, which would make a one-cent price structurally unviable if that cost is truly incurred for every receipt. This estimate is historical and must be recalculated using current ICP pricing, actual architecture, measured resource consumption, and current exchange-rate assumptions.

Claude must produce a transparent cost model with at least:

- Canister compute / instruction costs.
- Stable memory and storage growth.
- Update and query call costs.
- Certified-data / signature / verification costs.
- Ingress / network overhead.
- Evidence storage and egress (if PoF provides it).
- Payment processor fees and minimum charges.
- Operational monitoring, backups, and support.
- Abuse / spam / failed-request costs.
- Expected volume and utilization assumptions.
- Cost per receipt at low, medium, and high volume.

Distinguish marginal cost from fixed operating cost. Do not claim $0.01 is viable until the complete model supports it. Explore batching and amortization where technically valid, but do not weaken independent verification or security to force the price point. If the economics do not work, present the exact gap and possible architectural adjustments for the owner to decide.

---

# 9. Security, privacy, and trust requirements

Claude should produce a threat model and map each threat to a control and test.

## 9.1 Identity and authorization

- Organization-scoped identities and access control.
- Least privilege for providers, recipients, reviewers, and administrators.
- Explicit authorization for agents acting on behalf of an organization or person.
- Revocation and rotation of credentials.
- No shared administrator credentials.
- Separate deployer, operational, and recovery authorities where feasible.
- Avoid embedding secrets in source code, repositories, CI logs, prompts, or public artifacts.

## 9.2 Integrity and authenticity

- Canonical serialization before hashing/signing.
- Versioned schemas and verification rules.
- Strong binding between receipt, agreement, evidence manifest, and attestations.
- Prevent replay and cross-organization substitution.
- Authenticated timestamps / ordering with clearly documented guarantees.
- Preserve correction and supersession links.
- Independent verifier must be able to reproduce checks from receipt data and permitted evidence.

## 9.3 Availability and abuse resistance

- Rate limits and quotas.
- Size limits and content-type validation.
- Spam and denial-of-service controls.
- Bounded computation and storage.
- Safe retry semantics.
- Monitoring and alerting.
- Backups / recovery procedures.
- Upgrade tests and rollback / recovery plans.

## 9.4 Privacy and sensitive information

- Data minimization.
- No PHI in public ledger state, logs, analytics, URLs, or public IPFS.
- Avoid leaking names or sensitive facts through hashes and predictable metadata.
- Encrypt private evidence in transit and at rest.
- Explicit access control and key management.
- Retention and deletion policy for off-chain evidence.
- Audit access to sensitive evidence.
- Clear consent and notice for parties whose attestations are recorded.
- Privacy review before pilot deployment.

## 9.5 Honest claims

A valid receipt proves only that the defined record, attestations, and checks verify according to the stated rules. It does not automatically prove:
- The service was clinically effective.
- The evidence is truthful.
- The parties were not coerced.
- The underlying event was objectively performed exactly as described.
- Payment is owed or has been made.
- A regulatory requirement has been satisfied.

The UI and documentation must communicate these limits plainly.

---

# 10. Customer discovery and validation

A prior explicit priority was to interview **10 prospective customers** before overbuilding. Southern California and Arizona were identified as useful geographic areas for customer discovery.

The initial interviews should focus on organizations that actually deliver or coordinate ABA parent coaching, not just general technology enthusiasts.

Questions should establish:
- How parent-coaching sessions are currently agreed, documented, acknowledged, and disputed.
- Which parts of the workflow are costly, unreliable, or frequently contested.
- What evidence is currently collected and where it is stored.
- Who needs access and who should not have access.
- Whether a receipt would improve trust, reduce administrative work, or resolve a real dispute.
- Who would purchase it and from which budget.
- Expected monthly receipt volume.
- Acceptable onboarding and billing workflow.
- Whether one cent per receipt is attractive and credible.
- What privacy, contractual, payer, and compliance requirements would prevent adoption.
- Whether parents/caregivers would understand and trust the receipt.
- What would make an organization run a paid pilot.

Do not lead with blockchain. Lead with the problem and the workflow. Validate whether the proposed receipt is valuable before asking customers to adopt a new technical system.

## 10.1 Interview output

For each interview, record:
- Organization type (avoid unnecessary personal data).
- Role of interviewee.
- Current workflow.
- Pain point and frequency.
- Existing tools and cost.
- Data sensitivity / privacy constraints.
- Required receipt fields.
- Decision maker and budget owner.
- Estimated volume.
- Objections.
- Willingness to pilot and willingness to pay.
- Follow-up action.

Use anonymized or consented notes. Do not collect patient or child details during discovery.

## 10.2 Validation gates

Before building beyond a prototype, establish:
1. At least one clear, recurring workflow problem.
2. A named buyer / budget owner.
3. A realistic receipt volume.
4. Agreement on the minimum evidence and acknowledgment process.
5. A privacy-safe data flow.
6. A plausible cost model.
7. At least one organization willing to pilot under defined terms.

---

# 11. MVP scope

## 11.1 Must-have MVP

- Organization creation and scoped identity.
- A single narrow receipt workflow for ABA parent-coaching fulfillment.
- Agreement / scope capture.
- Provider attestation.
- Parent/caregiver acknowledgment or dispute.
- Evidence manifest with safe references / commitments.
- Receipt issuance with unique ID.
- Append-only challenge / correction / supersession events.
- Public or authorized receipt verification that does not expose private evidence.
- Idempotent retry behavior.
- Usage metering and auditable billing for newly issued receipts only.
- Exportable receipt data and verification instructions.
- Basic admin view and operational monitoring.

## 11.2 Explicitly out of scope for MVP

- Escrow, payment routing, settlement, or fund custody.
- A general-purpose marketplace.
- Clinical decision support or treatment recommendations.
- Full electronic health record functionality.
- Public storage of PHI.
- Token / speculative incentive mechanisms.
- Multichain deployment.
- Complex DAO governance.
- Generalized workflow automation for every industry.
- OSS bounty marketplace features beyond what is needed to test the generic receipt model.

---

# 12. Implementation roadmap

Claude should refine this roadmap after inspecting any existing code and interviewing / reviewing customer evidence. Do not assume a phase is complete because a document describes it.

## Phase 0 — Establish project truth

1. Search for existing PoF repositories, documents, prototypes, and deployments.
2. Identify the canonical project name and remove or clearly archive obsolete CareLedger material if it is still present. The owner previously wanted CareLedger replaced / removed because it overlapped with PoF; verify before deleting anything.
3. Record repository URLs, default branches, HEAD commits, open PRs, CI status, deployment URLs, and ownership.
4. Inventory implemented features versus documents / mockups.
5. Create an evidence ledger with labels: `VERIFIED`, `HISTORICAL`, `UNVERIFIED`, `FAILED`, `NOT TESTED`.
6. Do not make code changes or deploy in this phase unless explicitly authorized.

**Deliverable:** current-state report and prioritized blockers.

## Phase 1 — Customer and workflow validation

1. Define interview script.
2. Identify 10 prospective ABA parent-coaching customers in Arizona / Southern California.
3. Conduct and document interviews.
4. Map current workflow and failure points.
5. Validate buyer, volume, privacy requirements, and pilot willingness.
6. Validate whether OSS is useful as a parallel zero-PHI test lane.

**Deliverable:** evidence-based product requirements and go/no-go recommendation.

## Phase 2 — Formalize receipt protocol

1. Define canonical receipt schema.
2. Define lifecycle state machine and allowed transitions.
3. Define identity and attestation model.
4. Define evidence manifest and privacy boundaries.
5. Define challenge, correction, and supersession semantics.
6. Define canonical encoding, hashing, signatures, and verification rules.
7. Define idempotency and billing semantics.
8. Write protocol specification and test vectors.

**Deliverable:** versioned PoF protocol specification, threat model, and verifier test vectors.

## Phase 3 — Economic and infrastructure proof

1. Build a current ICP cost model.
2. Re-evaluate the historical ~3.7-cent threshold-signature concern.
3. Compare the minimum architectures needed to achieve the intended guarantees.
4. Prototype receipt issuance and independent verification.
5. Measure compute, storage, signature, and network costs.
6. Evaluate private evidence storage and optional IPFS for public artifacts.
7. Verify whether one-cent economics can work at realistic volume.

**Deliverable:** measured unit-economics report and architecture decision record.

## Phase 4 — Local / test environment implementation

1. Implement the minimal canister / backend and verifier.
2. Implement organization-scoped authorization.
3. Implement receipt lifecycle and immutable event history.
4. Implement idempotent issuance.
5. Implement billing metering with no-charge rules.
6. Implement safe evidence references and private storage integration if needed.
7. Add deterministic test fixtures and independent verifier tests.

**Deliverable:** working end-to-end test environment with reproducible tests.

## Phase 5 — Security, privacy, and reliability

1. Complete threat model and abuse cases.
2. Test cross-organization access isolation.
3. Test replay, duplicate, retry, and concurrency behavior.
4. Test upgrade / recovery behavior.
5. Test malformed, oversized, and unauthorized submissions.
6. Review metadata and hash leakage.
7. Validate encryption, retention, and deletion behavior for private evidence.
8. Conduct external security and privacy review appropriate to pilot risk.

**Deliverable:** security test report, privacy data-flow map, and remediation list.

## Phase 6 — Controlled pilot readiness

1. Secure a pilot organization and define the scope.
2. Agree on data-processing and service terms with qualified review.
3. Set retention, access, incident, and support procedures.
4. Configure billing and free first receipt.
5. Establish monitoring, cost alerts, and cycle budgets.
6. Train staff and provide plain-language explanations for parents/caregivers.
7. Establish rollback and incident-response procedures.

**Deliverable:** signed-off pilot runbook and acceptance checklist.

## Phase 7 — Pilot and measured iteration

1. Run a small, controlled pilot with non-production or appropriately approved data.
2. Measure completion rate, dispute rate, time saved, support burden, and receipt cost.
3. Verify every receipt independently.
4. Reconcile billed receipts against unique issuance IDs.
5. Collect feedback from providers and parents/caregivers.
6. Fix observed workflow and reliability issues before expanding.

**Deliverable:** pilot report and explicit scale / pause / redesign recommendation.

## Phase 8 — Expand carefully

Only after the ABA workflow is validated:
- Add OSS bounty workflow as a separate zero-PHI lane.
- Generalize the protocol where evidence supports reuse.
- Add integrations based on actual customer demand.
- Preserve portable schemas and independent verification.

---

# 13. Testing requirements

At minimum, create automated tests for:

## Protocol correctness
- Canonical encoding is stable.
- Receipt commitments bind the intended fields.
- Signatures / attestations are validated correctly.
- Schema version handling is explicit.
- Verification is deterministic and independently reproducible.

## Lifecycle
- Valid agreement-to-issuance flow.
- Parent/caregiver acknowledgment.
- Dispute and challenge.
- Correction and supersession.
- Invalid state transition rejection.
- Concurrent submissions.

## Idempotency and billing
- Exact retry returns original receipt.
- Retry after timeout does not create a second charge.
- Duplicate request does not issue a second receipt.
- Rejected submission is not charged.
- Unauthorized submission is not charged.
- Oversized submission is not charged.
- Failed validation is not charged.
- Billing ledger exactly reconciles to billable receipt IDs.
- Upgrade / recovery does not create duplicate charges.

## Privacy and authorization
- Organization A cannot access Organization B's private evidence.
- Public verifier cannot retrieve private evidence.
- PHI does not appear in public state, logs, URLs, or analytics.
- Revoked credentials stop working.
- Agent actions are bound to scoped authority.
- Hash / metadata leakage tests are included.

## Reliability and operations
- Upgrade and stable-state migration.
- Recovery from interrupted operations.
- Rate limits and storage caps.
- Monitoring and alerting.
- Backup / restore.
- Resource and cycle exhaustion tests.

## OSS lane
- Receipt binds to exact repository / commit / PR identity.
- Acceptance criteria are versioned.
- Automated tests are linked to the exact submitted revision.
- Maintainer acceptance is attributable.
- Resubmission and correction history is preserved.

---

# 14. Product experience and language

The experience should be simple enough for a provider and parent/caregiver who do not care about blockchain.

Use plain-language concepts:
- “Agreement”
- “Fulfillment”
- “Evidence”
- “Receipt”
- “Acknowledge”
- “Dispute”
- “Correction”
- “Verify”

Avoid presenting a receipt as an absolute guarantee. Explain:
- What the receipt records.
- Who attested.
- What evidence is included or referenced.
- Which checks passed.
- What remains unverified.
- How a party can dispute or correct the record.

Do not require a wallet for ordinary users unless a demonstrated security requirement makes it necessary. Prefer familiar authentication and clear delegated authority. The technical trust layer should not impose unnecessary user friction.

---

# 15. Metrics

Track the metrics that establish real value and sustainable economics:

**Adoption**
- Organizations onboarded.
- Active organizations.
- Receipts per organization per month.
- Provider and recipient completion rates.
- Pilot-to-paid conversion.

**Trust and quality**
- Verification success rate.
- Dispute / challenge rate.
- Correction rate.
- Invalid / rejected submission rate.
- Time to resolve disputes.
- Independent verifier agreement.

**Economics**
- Marginal infrastructure cost per receipt.
- Total cost per receipt at actual volume.
- Payment processing cost.
- Support cost.
- Gross margin by volume tier.
- Cycle runway / budget variance.

**Privacy and reliability**
- Unauthorized access attempts.
- Privacy incidents.
- Duplicate issuance / duplicate billing count (target: zero).
- Availability and recovery time.
- Evidence access failures.

Do not optimize vanity metrics such as total hashes or total on-chain records without evidence of customer value.

---

# 16. Governance and authority

Claude is being asked to act as an independent technical architect, reviewer, and implementation partner. Claude should challenge assumptions and surface risks, not simply agree with the project owner.

The project owner retains authority over:
- Product direction and scope.
- Pricing changes.
- Legal / regulatory risk acceptance.
- Production data use.
- Mainnet deployment.
- Controller / recovery authority changes.
- Spending and payment authorization.
- Public claims and launch decisions.

Do not deploy to mainnet, change controllers, spend meaningful funds, transfer assets, change recovery authority, or process real PHI without explicit owner approval. Do not infer authorization from this handoff.

Keep all secrets out of prompts, issues, logs, and generated documents. If credentials are needed, ask for secure, user-controlled configuration rather than requesting secrets in chat.

---

# 17. Open questions Claude must resolve

1. Does a receipt need to be publicly verifiable, or is organization-scoped verification sufficient for the ABA use case?
2. What is the minimum proof required to make a receipt independently useful?
3. Which attestations should be signed by the provider, parent/caregiver, organization, or agent?
4. How should non-response be represented without implying consent?
5. How can disputes be recorded fairly without allowing one party to rewrite the record?
6. What data can safely be committed to ICP state?
7. What evidence must remain private and off-chain?
8. Is IPFS useful for any initial use case, or should it be deferred?
9. Are ICP threshold signatures required per receipt? What current cost applies?
10. Can batching / amortization reduce cost without weakening the trust model?
11. Can $0.01 per receipt work after all marginal costs and payment fees?
12. Should the $1 starter pack be implemented, and how should unused credits be handled?
13. What billing approach avoids payment processor minimum fees making tiny transactions uneconomic?
14. What is the safest and simplest authentication approach for providers and parents?
15. What privacy / contractual / regulatory obligations apply to the first pilot?
16. What minimum customer evidence is required before committing to a production build?
17. Is there an existing PoF repository or prototype, and what is genuinely implemented?

Claude should answer each with evidence, confidence, alternatives, and a recommendation. Mark unknowns as unknown; do not invent decisions.

---

# 18. Working instructions for Claude

Please take the role of an independent principal engineer, security architect, and product-systems reviewer for Proof of Fulfillment.

Start by reading this entire handoff. Then:

1. **Establish the current state.** Search the available GitHub repositories, local project files, documents, and deployments for PoF and any older CareLedger artifacts. Do not assume a repo, code, deployment, or feature exists until verified.
2. **Preserve project boundaries.** This is PoF, not MIRRA. Do not import MIRRA's correction-weighting architecture or unrelated project scope unless there is a concrete, justified dependency.
3. **Separate fact from proposal.** Create an evidence ledger with `VERIFIED`, `HISTORICAL`, `UNVERIFIED`, `FAILED`, and `NOT TESTED` labels.
4. **Challenge economics.** Independently recalculate ICP costs, especially the historical ~3.7-cent threshold-signature estimate. Do not state that one-cent pricing is viable without measurements and a complete cost model.
5. **Preserve the money boundary.** PoF must not custody, route, release, block, redirect, or settle the underlying customer-to-provider funds.
6. **Protect privacy.** Treat ABA data as potentially sensitive. Do not place PHI in public state or public IPFS. Identify privacy and regulatory questions requiring qualified review.
7. **Keep the MVP narrow.** Focus on one ABA parent-coaching receipt workflow. OSS bounties are a parallel zero-PHI lane, not permission to build a broad marketplace.
8. **Do not overbuild.** No token, escrow, multichain, DAO, or generalized marketplace features in the MVP.
9. **Do not make irreversible changes.** No production deployment, real PHI processing, controller changes, payment actions, or meaningful spending without explicit owner approval.
10. **Deliver an actionable plan.** Provide exact next steps, dependencies, tests, acceptance criteria, and estimated effort / cost ranges with assumptions.

## Required first deliverable

Before changing code, produce a **PoF Current-State and Readiness Report** containing:

- Existing repositories, branches, commits, PRs, CI, deployments, and documents found.
- What is implemented versus only proposed.
- Current architecture and data flows, if any.
- Current security and privacy posture.
- Current ICP / IPFS status.
- Current pricing and unit-economics analysis.
- Historical decisions confirmed or contradicted.
- Top blockers ranked by severity and dependency.
- A recommended Phase 0 / Phase 1 execution plan.
- Questions that require the project owner's decision.

Do not start by writing a large amount of code. First establish truth, then specify, then build the smallest testable system.

---

# 19. Definition of success

PoF is successful only when it demonstrates all of the following:

1. A real organization has a recurring fulfillment-recording problem that PoF materially improves.
2. The receipt clearly binds the agreement, fulfillment claim, attestations, evidence commitments, and verification rules.
3. A party can acknowledge or dispute without erasing the original history.
4. An independent verifier can check the receipt according to documented rules.
5. Private evidence remains private and is not exposed through public ledger state or public IPFS.
6. Retries and duplicates never create duplicate receipts or charges.
7. Billing is auditable and applies only to newly issued receipts.
8. The system does not control or settle the underlying transaction's funds.
9. The measured economics support the actual price, or the owner receives an honest explanation of why they do not.
10. A small pilot shows real workflow value and acceptable operational burden.

The north star is not “put receipts on a blockchain.” It is **make fulfillment claims more trustworthy, inspectable, and correctable at a price ordinary organizations can afford, without taking custody of their money or exposing sensitive information.**

---

# 20. Short prompt to start the Claude session

> You are the independent principal engineer and security architect for Proof of Fulfillment. Read the attached handoff completely. First establish the real current state of all PoF repositories, files, branches, CI, and deployments. Do not assume anything is implemented. Produce the PoF Current-State and Readiness Report before changing code. Preserve the core constraints: ABA parent-coaching receipts are the first wedge; OSS bounties are a parallel zero-PHI lane; ICP is primary and IPFS optional; one free receipt per organization then $0.01 per newly issued receipt; reading and verification free; retries, rejected, duplicate, oversized, and unauthorized submissions never charged; organizations and agent operators pay; and PoF never controls or settles the underlying funds. Recalculate the historical ~3.7-cent ICP threshold-signature cost concern rather than assuming the one-cent model works. Treat privacy and PHI carefully. Do not deploy, process real PHI, change controllers, or spend funds without explicit owner approval. Be skeptical, evidence-driven, and precise.
