# Core Banking System Development Plan (Incremental, Trackable)

Source aligned with: `AI-Driven Core Banking System Design.md`

## 1) Execution Rules and Status Model

Use these markers for every line item:
- `[ ]` Not started
- `[~]` In progress
- `[x]` Complete
- `[!]` Blocked (requires decision/clearance)

Definition of done for any task:
- Code/config implemented
- Tests written and passing
- Security/privacy checks completed
- Evidence linked (PR, test report, dashboard, or doc)

## 2) Mandatory Architecture Decisions (Clearance Gates)

### Gate A: Frontend stack clarification (Vite + Next.js)
- `[x]` Decide primary web app framework:
  - Option 1 (recommended): `Next.js (App Router) + Turbopack` for production SaaS web app
  - Option 2: `Vite + React` for primary app (drop Next.js)
  - Option 3: Hybrid: Next.js SaaS app + Vite-based component playground/micro-frontend shell
- `[ ]` Record approved choice in architecture decision record (`docs/adr/ADR-001-frontend-stack.md`)

### Gate B: Multi-tenant data isolation model
- `[x]` Approve one model: schema-per-tenant vs row-level with tenant_id + policy enforcement
- `[x]` Define regulatory target jurisdictions (for GDPR/CCPA/others)

### Gate C: AI model governance
- `[x]` Approve model hosting: managed API, self-hosted, or hybrid
- `[x]` Approve policy for PII in prompts, retention, and model audit logs

## 3) Program Increments and Timeline

- Increment 0: Platform Foundation (Weeks 1-6)
- Increment 1: CIF + Onboarding + Identity (Weeks 7-14)
- Increment 2: Real-Time Ledger (Weeks 15-24)
- Increment 3: Smart Lending Factory (Weeks 25-36)
- Increment 4: Payments + Fraud/AML Intelligence (Weeks 37-48)
- Increment 5: RegTech Automation (Weeks 49-58)
- Increment 6: Product Factory + Partner Sandbox (Weeks 59-68)
- Increment 7: Sidecar Migration + Legacy Decommissioning (Weeks 69-84)

Each increment ends with:
- `[ ]` Demo + stakeholder sign-off
- `[ ]` Security and compliance sign-off
- `[ ]` Production readiness review

## 4) Cross-Cutting Workstreams (Run in Parallel)

### 4.1 Platform and DevEx
- `[ ]` Create monorepo structure (`apps`, `services`, `packages`, `infra`, `docs`)
- `[ ]` Setup CI/CD (lint, test, SAST, container scan, deploy)
- `[ ]` Setup environment strategy (`dev`, `sit`, `uat`, `prod`)
- `[ ]` Setup API gateway, service mesh, and centralized configuration
- `[ ]` Setup event backbone (Kafka topics, schema registry, DLQ)
- `[ ]` Setup observability (logs, metrics, tracing, SLO dashboards)

Tests
- `[ ]` Pipeline contract tests for build/deploy
- `[ ]` Chaos test for one service failure isolation
- `[ ]` DR drill test (RPO/RTO targets)

### 4.2 Security and Privacy Baseline
- `[ ]` Implement IAM with RBAC + ABAC for tenant and role scope
- `[ ]` Implement secrets management and key rotation
- `[ ]` Enforce encryption in transit and at rest
- `[ ]` Implement immutable audit logging for sensitive actions
- `[ ]` Implement privacy controls (consent, masking, retention, deletion)
- `[ ]` Threat modeling per module before build starts

Tests
- `[ ]` SAST/DAST dependency scan gates in CI
- `[ ]` Pen test for auth, IDOR, SSRF, injection, privilege escalation
- `[ ]` Privacy test cases for consent revocation and data deletion SLA

### 4.3 Data and AI Governance
- `[ ]` Define canonical event schemas and data contracts
- `[ ]` Set data quality checks (completeness, timeliness, uniqueness)
- `[ ]` Setup feature store and model registry
- `[ ]` Setup model risk controls (bias, drift, explainability, rollback)
- `[ ]` Setup human-in-the-loop approvals for high-risk decisions

Tests
- `[ ]` Data contract backward-compatibility tests
- `[ ]` Model drift detection test with synthetic drift scenarios
- `[ ]` Explainability quality test for adverse action narratives

### 4.4 UI/UX Brand System (Professional Corporate SaaS)
- `[ ]` Define design tokens and theme system
- `[ ]` Enforce color direction:
  - Base: light grey scale (`#F3F5F7`, `#E7EBF0`, `#D7DEE7`)
  - Accent: light blue hints (`#DCEBFF`, `#CFE3FF`, `#BFD9FF`)
  - Text: deep neutral (`#1F2937`, `#374151`)
- `[ ]` Create accessible component library (WCAG 2.2 AA)
- `[ ]` Implement enterprise layout patterns (dashboard, tables, approvals, audit timelines)
- `[ ]` Define typography and spacing system for corporate tone

Tests
- `[ ]` Visual regression tests on core pages
- `[ ]` Accessibility tests (keyboard navigation, contrast, screen reader)
- `[ ]` Responsive tests for desktop/tablet/mobile breakpoints

## 5) Module-by-Module Delivery Plan

## Module 1: AI-Integrated CIF and Hyper-Personalization

### Build tasks
- `[x]` Implement unified customer profile domain model
- `[~]` Build real-time profile sync APIs and event consumers
- `[ ]` Implement multi-entity relationship graph (parent/subsidiary/director links)
- `[ ]` Implement behavioral telemetry ingestion pipeline
- `[x]` Build NBA service (rules + ML scoring + ranking)
- `[ ]` Build life-event detection pipeline and trigger engine
- `[x]` Build AI financial coaching assistant with guardrails and escalation
- `[x]` Add consent boundaries for personalization signals
- `[x]` Add branch/mobile/ATM channel adapters for CIF reads/writes

### QA and tests
- `[~]` Unit tests for profile merge/conflict logic
- `[~]` Integration tests for channel sync latency and consistency
- `[ ]` Contract tests for CIF APIs/events
- `[ ]` E2E tests: onboarding -> profile update -> channel reflection
- `[x]` AI tests for hallucination guardrails and prohibited advice patterns
- `[x]` Privacy tests for consent opt-in/opt-out behavior

### Security and compliance
- `[ ]` PII field-level encryption and tokenization
- `[ ]` Access policy tests for teller vs RM vs admin scopes
- `[ ]` Audit trace for profile edits and AI recommendations

## Module 2: Real-Time Ledger and Financial Truth Engine

### Build tasks
- `[~]` Define chart-of-accounts service and posting rules engine
- `[x]` Implement double-entry posting pipeline (ACID + idempotency)
- `[ ]` Implement multi-asset support (fiat, reward points, tokenized assets)
- `[x]` Implement real-time reconciliation engine
- `[x]` Implement immutable ledger journal and replay capability
- `[ ]` Implement smart rule execution hooks for programmable accounting
- `[ ]` Implement high-throughput posting partition strategy

### QA and tests
- `[x]` Unit tests for posting rule matrix and accounting invariants
- `[ ]` Property-based tests: debits always equal credits
- `[~]` Concurrency tests for duplicate event handling
- `[ ]` Performance tests (TPS, p95 latency, backpressure)
- `[x]` Recovery tests for replay after partial outage
- `[ ]` Financial close simulation test with no COB downtime

### Security and compliance
- `[~]` Tamper-evidence verification for ledger journals
- `[ ]` Segregation-of-duties controls for rule changes
- `[ ]` Audit export tests for regulators/internal audit

## Module 3: Integrated Smart Lending Factory (LOS + LMS)

### Build tasks
- `[ ]` Implement omnichannel loan application state machine
- `[ ]` Implement OCR/NLP document intake and verification workflow
- `[ ]` Implement credit decision engine (rules + ML models)
- `[ ]` Implement explainable adverse action narrative generator
- `[ ]` Implement collateral registry and dynamic revaluation service
- `[ ]` Implement underwriting assistant agent (missing docs, prioritization, memo draft)
- `[ ]` Implement sector-specific flows:
  - `[ ]` Retail STP micro-loan path
  - `[ ]` Commercial syndicated/limit monitoring path
  - `[ ]` Microfinance group-lending/offline officer path

### QA and tests
- `[ ]` Unit tests for loan state transitions and SLA timers
- `[ ]` Integration tests for OCR accuracy thresholds and exception routes
- `[ ]` Fairness tests for model outcomes across customer segments
- `[ ]` E2E tests from application to disbursement and servicing
- `[ ]` Offline sync conflict tests for microfinance mobile mode
- `[ ]` UAT tests with underwriter personas

### Security and compliance
- `[ ]` ECOA/GDPR explainability validation tests
- `[ ]` Data minimization tests for document retention policies
- `[ ]` Maker-checker controls for overrides and approvals

## Module 4: Autonomous Payments and Global Orchestration

### Build tasks
- `[ ]` Implement ISO 20022 message model and validation gateway
- `[ ]` Implement payment orchestration with smart rail routing
- `[ ]` Implement real-time liquidity monitor (Nostro/Vostro/reserves)
- `[ ]` Implement FX rate integration and quote lock windows
- `[ ]` Implement fraud decisioning engine (rules + ML + graph patterns)
- `[ ]` Implement sanctions screening and AML network analysis
- `[ ]` Implement deepfake/voice-biometric risk adapter for assisted channels

### QA and tests
- `[ ]` ISO 20022 schema compliance test suite
- `[ ]` Routing accuracy tests by cost/latency/priority policy
- `[ ]` Liquidity stress tests under peak settlement loads
- `[ ]` Fraud detection precision/recall benchmark tests
- `[ ]` False-positive governance tests for manual review queues
- `[ ]` E2E cross-border payment tests with FX and compliance checkpoints

### Security and compliance
- `[ ]` Sanctions list freshness and fail-safe tests
- `[ ]` Transaction non-repudiation controls validation
- `[ ]` Incident response playbook tests for payment fraud spikes

## Module 5: RegTech and Automated Compliance Intelligence

### Build tasks
- `[ ]` Implement regulatory reporting data marts and lineage tracking
- `[ ]` Implement automated report generation (Basel III, IFRS 9, Pillar 3)
- `[ ]` Implement continuous compliance rules engine for AML/KYC
- `[ ]` Implement GDPR/CCPA workflows (access/export/delete/mask)
- `[ ]` Implement GenAI narrative co-pilot for regulatory commentary
- `[ ]` Implement policy update recommender for changing regulations

### QA and tests
- `[ ]` Report reconciliation tests vs source systems
- `[ ]` Lineage completeness tests (field-level traceability)
- `[ ]` Compliance rule regression tests per regulation pack
- `[ ]` AI narrative factuality tests and citation trace checks
- `[ ]` SLA tests for data subject requests (privacy rights)

### Security and compliance
- `[ ]` Legal hold and retention policy enforcement tests
- `[ ]` Access logging and regulator-audit evidence package tests
- `[ ]` Red-team test for prompt injection into compliance co-pilot

## Module 6: Composable Product Factory and Low-Code Engine

### Build tasks
- `[ ]` Implement reusable product components (rates, fees, limits, schedules)
- `[ ]` Implement visual product composer with validation
- `[ ]` Implement product versioning and approval workflow
- `[ ]` Implement A/B and canary release controls
- `[ ]` Implement partner API sandbox with tenant isolation
- `[ ]` Implement programmable contracts runtime with guardrails
- `[ ]` Implement kill-switch and rollback for misconfigured products

### QA and tests
- `[ ]` Unit tests for product rule compiler and validators
- `[ ]` Integration tests for product deployment pipeline
- `[ ]` Sandbox isolation and quota tests for partner apps
- `[ ]` Canary success/failure auto-promotion tests
- `[ ]` Smart contract runtime determinism tests

### Security and compliance
- `[ ]` Tenant boundary break tests in partner sandbox
- `[ ]` Policy-as-code tests for forbidden product configurations
- `[ ]` Change-control audit tests for product lifecycle actions

## 6) Increment-by-Increment Delivery Backlog

## Increment 0: Foundation
- `[x]` Finalize gates A/B/C decisions
- `[x]` Bootstrap platform, CI/CD, observability, security baseline
- `[x]` Deliver design system v1 and authenticated shell UI
- `[x]` Deliver tenant management and IAM baseline

Exit tests
- `[ ]` Platform smoke + non-functional baseline tests passed
- `[ ]` Security baseline and pen test criticals = 0

## Increment 1: CIF MVP
- `[x]` Customer profile, onboarding, channel sync, consent
- `[x]` NBA v1 and basic coaching assistant

Exit tests
- `[x]` End-to-end onboarding + profile sync test passed
- `[x]` Personalization safety tests passed

## Increment 2: Ledger MVP
- `[x]` Core posting engine, reconciliation, immutable journal
- `[x]` Real-time ledger dashboard and audit views

Exit tests
- `[x]` Accounting invariant tests passed at production-like load
- `[x]` Replay/recovery tests passed

## Increment 3: Lending MVP
- `[ ]` LOS/LMS unified flow, doc AI, scoring, explainability
- `[ ]` Retail STP flow first, then commercial and microfinance extensions

Exit tests
- `[ ]` Decision SLA and model governance thresholds achieved
- `[ ]` Adverse action explainability tests passed

## Increment 4: Payments MVP
- `[ ]` ISO 20022 gateway, routing, liquidity, fraud/AML core

Exit tests
- `[ ]` Cross-border and instant payment scenarios passed
- `[ ]` Fraud performance and false-positive thresholds met

## Increment 5: RegTech MVP
- `[ ]` Auto reporting pack, continuous controls, privacy workflows

Exit tests
- `[ ]` Reg report reconciliation and lineage tests passed
- `[ ]` Privacy rights SLA tests passed

## Increment 6: Product Factory MVP
- `[ ]` Low-code product composer, canary, sandbox, smart rules runtime

Exit tests
- `[ ]` New product launch dry run completed in target time window
- `[ ]` Sandbox and policy controls validated

## Increment 7: Sidecar Migration and Cutover
- `[ ]` Run sidecar data sync with legacy core
- `[ ]` Migrate selected product lines by risk-based waves
- `[ ]` Decommission legacy to read-only archive

Exit tests
- `[ ]` Parallel run reconciliation tolerance met
- `[ ]` Cutover rehearsal and rollback drills passed

## 7) QA Master Strategy (Across All Modules)

- `[ ]` Test pyramid established: unit, integration, contract, E2E, non-functional
- `[ ]` Synthetic test data framework for regulated domains
- `[ ]` Performance suite: throughput, latency, soak, spike, failover
- `[ ]` Security suite: authz, secrets leakage, API abuse, tenant isolation
- `[ ]` AI suite: bias, drift, explainability, factuality, prompt safety
- `[ ]` Compliance suite: AML/KYC scenarios, regulatory reporting, privacy rights

Release quality gates
- `[ ]` `>= 85%` critical domain unit coverage
- `[ ]` `100%` pass for contract and regulatory tests
- `[ ]` `0` open critical/high vulnerabilities at release
- `[ ]` SLO compliance in staging for 7-day soak run

## 8) SaaS Readiness and Commercialization Tasks

- `[ ]` Tenant onboarding automation and billing meter hooks
- `[ ]` Feature flag and plan entitlements (Starter/Pro/Enterprise)
- `[ ]` Audit package export for enterprise procurement
- `[ ]` SLA dashboard and uptime reporting
- `[ ]` Incident management and customer communication playbooks
- `[ ]` Data residency controls per tenant contract

Tests
- `[ ]` Multi-tenant load tests and noisy-neighbor protection tests
- `[ ]` Billing reconciliation tests
- `[ ]` Contractual SLA evidence generation tests

## 9) Suggested Team Structure per Increment

- `[ ]` Platform squad (DevOps, SRE, security engineering)
- `[ ]` Core domain squad (ledger, payments, lending services)
- `[ ]` Data/AI squad (feature store, scoring, GenAI safety)
- `[ ]` Web product squad (Next.js/Vite decision dependent)
- `[ ]` QA and test automation squad
- `[ ]` Compliance and risk engineering squad

## 10) Immediate Next Actions

- `[x]` Approve Gate A (frontend stack decision for "Vite + Next.js")
- `[x]` Approve Gate B (tenant isolation + jurisdictions)
- `[x]` Approve Gate C (AI hosting and governance)
- `[ ]` Start Increment 0 sprint planning and convert this plan to Jira epics/stories


