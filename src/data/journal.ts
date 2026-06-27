import { BrainCircuit, BookOpenCheck, DatabaseZap, GitBranch, GraduationCap, Layers3, LockKeyhole, PackageCheck, Route, type LucideIcon } from "lucide-react";

export type JournalTheme = "AI Tooling" | "Architecture" | "Security" | "Operations" | "Release" | "Lessons";
export type SourceDocType = "Product promise" | "Architecture" | "Security" | "Operations" | "Maintainer workflow" | "Release" | "Timeline" | "Audit";

export interface SourceDocument {
  readonly title: string;
  readonly path: string;
  readonly type: SourceDocType;
  readonly role: string;
  readonly href: string;
}

export interface JournalDecision {
  readonly title: string;
  readonly why: string;
  readonly tradeoff: string;
  readonly outcome: string;
}

export interface JournalMilestone {
  readonly label: string;
  readonly title: string;
  readonly description: string;
}

export interface JournalArticleSection {
  readonly eyebrow: string;
  readonly title: string;
  readonly body: string;
  readonly flow?: readonly string[];
  readonly showDecisions?: boolean;
  readonly proofs?: readonly string[];
  readonly variant?: "default" | "lesson";
}

export interface JournalEntry {
  readonly slug: string;
  readonly projectSlug: string;
  readonly projectTitle: string;
  readonly title: string;
  readonly seoTitle: string;
  readonly subtitle: string;
  readonly summary: string;
  readonly readTime: string;
  readonly depth: string;
  readonly themes: readonly JournalTheme[];
  readonly icon: LucideIcon;
  readonly sourceDocuments: readonly SourceDocument[];
  readonly milestones: readonly JournalMilestone[];
  readonly decisions: readonly JournalDecision[];
  readonly articleSections: readonly JournalArticleSection[];
  readonly sourceLinks: readonly {
    readonly label: string;
    readonly href: string;
  }[];
}

const mcpPostmanDocsBase = "/journal/evidence/journal-mcp-postman-runner";
const tuitionErpDocsBase = "/journal/evidence/journal-tuition-erp";
const schoolErpDocsBase = "/journal/evidence/journal-school-erp";
const coreReactDocsBase = "/journal/evidence/journal-core-react-design-system";
const jiraMcpDocsBase = "/journal/evidence/journal-jira-mcp-server";
const resumeAtsDocsBase = "/journal/evidence/journal-resume-ats-builder";

export const journalEntries = [
  {
    slug: "from-jira-ticket-to-executable-api-evidence",
    projectSlug: "mcp-postman-runner",
    projectTitle: "MCP Postman Runner",
    title: "From Jira ticket to executable API evidence",
    seoTitle: "Building an MCP server that runs Postman folders and reports assertion results",
    subtitle:
      "How a gap in agentic API testing became a published MCP runner for Postman folders, auth scripts, and assertion-level evidence.",
    summary:
      "Agents could derive useful API test cases, but the workflow still needed a deterministic runner that could execute a Postman folder and return proof. This is the engineering story behind the small execution engine that closed that loop.",
    readTime: "6 min story",
    depth: "Architecture deep dive",
    themes: ["AI Tooling", "Architecture", "Security", "Release", "Lessons"],
    icon: Route,
    sourceDocuments: [
      {
        title: "README.md",
        path: "README.md",
        type: "Product promise",
        role: "Explains the workflow gap, quick start, tools, result shape, and package value.",
        href: `${mcpPostmanDocsBase}/readme.md`,
      },
      {
        title: "ARCHITECTURE.md",
        path: "ARCHITECTURE.md",
        type: "Architecture",
        role: "Documents the stateless engine, request lifecycle, sandbox subset, and design decisions.",
        href: `${mcpPostmanDocsBase}/architecture.md`,
      },
      {
        title: "SECURITY.md",
        path: "SECURITY.md",
        type: "Security",
        role: "Defines the credential-less trust boundary and the risk of executing collection scripts.",
        href: `${mcpPostmanDocsBase}/security.md`,
      },
      {
        title: "CONTRIBUTING.md",
        path: "CONTRIBUTING.md",
        type: "Maintainer workflow",
        role: "Shows the test, TypeScript, tool-registration, and conventional-commit workflow.",
        href: `${mcpPostmanDocsBase}/contributing.md`,
      },
      {
        title: "docs/PUBLISHING.md",
        path: "docs/PUBLISHING.md",
        type: "Release",
        role: "Captures npm publishing, semantic-release, tarball contents, and fallback release steps.",
        href: `${mcpPostmanDocsBase}/publishing.md`,
      },
      {
        title: "CHANGELOG.md",
        path: "CHANGELOG.md",
        type: "Timeline",
        role: "Records the first release and the cleanup that made the examples generic for public use.",
        href: `${mcpPostmanDocsBase}/changelog.md`,
      },
    ],
    milestones: [
      {
        label: "Gap",
        title: "The missing execution step",
        description:
          "The agentic workflow could derive API tests and organize a Postman folder, but still needed a way to run that folder and return assertion-level evidence.",
      },
      {
        label: "Build",
        title: "A focused runner, not a full clone",
        description:
          "The first implementation reproduced only the slice needed for folder execution: variables, pre-request scripts, requests, and `pm.test` results.",
      },
      {
        label: "Harden",
        title: "Engine separated from transport",
        description:
          "The execution engine stayed independent from MCP wiring, making the behavior easier to test and easier to wrap with another transport later.",
      },
      {
        label: "Release",
        title: "From local tool to npm package",
        description:
          "Repository metadata, semantic-release, npm packaging, security notes, and public cleanup turned the tool into a reusable package.",
      },
    ],
    decisions: [
      {
        title: "Split the engine from the MCP layer",
        why: "The tool needed deterministic logic that could be tested without a live MCP transport.",
        tradeoff: "It adds an internal boundary, but keeps the hardest behavior isolated and reusable.",
        outcome: "The same execution path can be tested with mocked fetch and wrapped by MCP tools cleanly.",
      },
      {
        title: "Implement the useful Postman subset",
        why: "The workflow needed auth variables, pre-request scripts, request execution, and assertions, not a complete Newman runtime.",
        tradeoff: "Unsupported `pm` APIs fail clearly instead of pretending to support the entire Postman surface.",
        outcome: "The package stays small, understandable, and aligned with agent-driven smoke/contract testing.",
      },
      {
        title: "Stay credential-less by design",
        why: "The runner should not become another place where API secrets are stored or logged.",
        tradeoff: "Callers must pass collection and environment JSON for each run.",
        outcome: "Secrets live in memory for a single run, and the security model is honest about trusted scripts.",
      },
    ],
    articleSections: [
      {
        eyebrow: "The gap",
        title: "Agents could plan API tests, but they still needed proof.",
        body:
          "The useful workflow was clear: start from a Jira ticket, derive test cases, create a Postman folder, run the folder, inspect assertion results, and bring the evidence back to the ticket. The missing piece was not another way to create requests. It was a deterministic execution engine that an assistant could call and understand.",
        flow: ["Jira ticket", "Test cases", "Postman folder", "run_folder", "Assertions", "Comment"],
      },
      {
        eyebrow: "The turning point",
        title: "The Postman API was not the runner.",
        body:
          "The Postman connector could manage collection data, but the assistant still needed to execute the folder and receive structured results. Newman was powerful, but pulling in the full runtime would make this small MCP tool heavier than the problem demanded. The better move was to implement the narrow runtime slice the workflow actually needed.",
      },
      {
        eyebrow: "Architecture move",
        title: "A pure engine made the tool testable.",
        body:
          "The core decision was to split the execution engine from the MCP transport. The engine resolves variables, runs pre-request scripts, performs requests, evaluates `pm.test` assertions, and returns a summary. The MCP layer only registers tools and shapes inputs and outputs.",
        showDecisions: true,
      },
      {
        eyebrow: "Trust model",
        title: "Credential-less does not mean risk-free.",
        body:
          "The runner does not persist Postman, Jira, or target-API secrets. Collection and environment JSON arrive with each call, variables stay in memory for a single run, and response bodies are truncated before they return to the caller. But Postman scripts still execute in the server process, so the security model has to say the uncomfortable part clearly: only run collections you trust.",
      },
      {
        eyebrow: "Release proof",
        title: "The public package needed more than working code.",
        body:
          "The release path added repository metadata, semantic-release, published-file boundaries, a changelog, npm packaging, and a cleanup pass that removed project-specific references. That cleanup matters because a tool only becomes reusable when the examples and tests are no longer tied to the original context that created it.",
        proofs: [
          "Tests exercise real tool handlers with mocked `fetch`.",
          "`semantic-release` versions the package from Conventional Commits.",
          "The package ships bundled output and public docs, not raw source internals.",
        ],
      },
      {
        eyebrow: "What I learned",
        title: "Small tools become trustworthy when their boundaries are explicit.",
        body:
          "The strongest part of this project is not that it runs a Postman folder. It is that the tool says what it does, what it intentionally refuses to become, where secrets live, where scripts run, and what proof comes back to the assistant. That clarity is what turns a local utility into reusable engineering infrastructure.",
        variant: "lesson",
      },
    ],
    sourceLinks: [
      { label: "npm package", href: "https://www.npmjs.com/package/mcp-postman-runner" },
      { label: "Evidence docs", href: `${mcpPostmanDocsBase}/readme.md` },
    ],
  },
  {
    slug: "building-tenant-safe-coaching-erp",
    projectSlug: "tuition-erp",
    projectTitle: "Tuition ERP",
    title: "Building tenant-safe coaching ERP from the messy middle",
    seoTitle: "How EduSyn Tuition ERP evolved through tenant validation, fee ledgers, demo tenants, and deployment hardening",
    subtitle:
      "The journey behind EduSyn: turning a coaching-center feature list into a tenant-aware operating system with branch context, ledgers, demos, and hard-won deployment notes.",
    summary:
      "EduSyn did not become interesting because it has modules. It became interesting when tenant URLs, invalid organizations, fee correctness, demo credibility, and production deployment all started pulling on the architecture at the same time.",
    readTime: "7 min story",
    depth: "Product architecture journey",
    themes: ["Architecture", "Security", "Operations", "Release", "Lessons"],
    icon: DatabaseZap,
    sourceDocuments: [
      {
        title: "README.md",
        path: "README.md",
        type: "Product promise",
        role: "Documents the modular monolith, domains, tenant/branch isolation, RBAC, audit logging, and local tenant subdomains.",
        href: `${tuitionErpDocsBase}/backend-readme.md`,
      },
      {
        title: "docs/research/host-based-multi-tenancy-lld.md",
        path: "docs/research/host-based-multi-tenancy-lld.md",
        type: "Architecture",
        role: "Captures the AsyncLocalStorage and host-based tenancy research that shaped request-scoped tenant context.",
        href: `${tuitionErpDocsBase}/host-based-multi-tenancy-lld.md`,
      },
      {
        title: "docs/tech-plan/multi-tenant-implementation-plan.md",
        path: "docs/tech-plan/multi-tenant-implementation-plan.md",
        type: "Architecture",
        role: "Explains the invalid-subdomain failure mode and the dedicated tenant validation endpoint.",
        href: `${tuitionErpDocsBase}/multi-tenant-implementation-plan.md`,
      },
      {
        title: "docs/tech-plan/360-degree-technical-audit.md",
        path: "docs/tech-plan/360-degree-technical-audit.md",
        type: "Audit",
        role: "Records the full-stack readiness review, including multi-tenant isolation strengths and production risks.",
        href: `${tuitionErpDocsBase}/technical-audit.md`,
      },
      {
        title: "ONLINE_FEE_PAYMENT_DESIGN.md",
        path: "ONLINE_FEE_PAYMENT_DESIGN.md",
        type: "Security",
        role: "Designs Razorpay order creation, signature verification, webhook idempotency, and fee receipt flows.",
        href: `${tuitionErpDocsBase}/online-fee-payment-design.md`,
      },
      {
        title: "docs/DEPLOYMENT-FAQ.md",
        path: "docs/DEPLOYMENT-FAQ.md",
        type: "Release",
        role: "Preserves deployment learnings around the unified Docker image, Caddy, PM2, env propagation, and Supabase connectivity.",
        href: `${tuitionErpDocsBase}/deployment-faq.md`,
      },
      {
        title: "tuition-erp-landing/README.md",
        path: "README.md",
        type: "Product promise",
        role: "Shows the public EduSyn site, trial flow, demo links, landing architecture, and Vercel deployment surface.",
        href: `${tuitionErpDocsBase}/landing-readme.md`,
      },
    ],
    milestones: [
      {
        label: "Scope",
        title: "A coaching center is more than a student table",
        description:
          "The product grew around real institute operations: enquiries, batches, students, fees, attendance, exams, communication, teachers, branches, RBAC, and audit trails.",
      },
      {
        label: "Tenancy",
        title: "The URL became part of the trust model",
        description:
          "Subdomain tenancy made the product feel real, but it also exposed the cost of weak validation when invalid organization URLs could still show a login page.",
      },
      {
        label: "Finance",
        title: "Fees needed ledger discipline",
        description:
          "Payments, discounts, waivers, refunds, online orders, signatures, webhooks, receipts, and outstanding balances demanded more than a simple paid/unpaid flag.",
      },
      {
        label: "Demo",
        title: "A buyer needs to enter the product quickly",
        description:
          "The public site and demo tenant turned the product from a backend project into something evaluators can inspect through admin, teacher, and front-desk roles.",
      },
    ],
    decisions: [
      {
        title: "Use host-based tenancy as the primary identity boundary",
        why: "A coaching institute should feel like its own workspace, and tenant context should be derived from the organization URL rather than trusted from the client body.",
        tradeoff: "Subdomains force careful local development, domain configuration, wildcard routing, tenant validation, and invalid-host handling.",
        outcome: "EduSyn can present tenants as `{tenant_slug}.coaching.edusyn.online` while keeping the backend responsible for resolving tenant context.",
      },
      {
        title: "Stay modular before splitting services",
        why: "The domains are broad, but the product needed fast coordinated evolution across fees, students, attendance, auth, tenant, and communication workflows.",
        tradeoff: "A modular monolith requires discipline in folder boundaries and shared middleware instead of service-level isolation.",
        outcome: "The codebase keeps vertical domain slices while avoiding premature distributed-system overhead.",
      },
      {
        title: "Validate tenants explicitly instead of using health checks",
        why: "A health endpoint only proves the system is alive; it does not prove that `abcd.coaching.edusyn.online` is a valid organization.",
        tradeoff: "The frontend and backend both need a dedicated tenant validation contract and specific invalid-tenant UX.",
        outcome: "The architecture can return clear `TENANT_NOT_FOUND` behavior instead of letting mistyped organizations fall into confusing login errors.",
      },
      {
        title: "Treat payments as auditable financial events",
        why: "Indian coaching centers need UPI/card/netbanking support, reminders, receipts, refunds, and correct outstanding balances.",
        tradeoff: "Razorpay integration adds order state, signature verification, webhook idempotency, and transaction boundaries.",
        outcome: "The fees domain can evolve from manual recording into a trustworthy payment and ledger system.",
      },
    ],
    articleSections: [
      {
        eyebrow: "The gap",
        title: "The first hard problem was not adding modules. It was keeping institutes separate.",
        body:
          "A tuition ERP can look simple from the outside: students, batches, fees, attendance, exams. The real pressure starts when every record belongs to a tenant and often a branch, while users expect their institute URL to behave like a private workspace. That pushed EduSyn toward host-based tenancy instead of treating tenant identity as a loose request parameter.",
        flow: ["edusyn.online", "tenant subdomain", "tenant validation", "RBAC", "domain workflow", "audit trail"],
      },
      {
        eyebrow: "The turning point",
        title: "An invalid subdomain showing a login page changed the architecture conversation.",
        body:
          "The multi-tenant implementation plan records the uncomfortable bug: invalid tenant URLs could still show the login page because the frontend validated against a health endpoint, and the backend continued when a subdomain did not resolve to a tenant. That is the kind of bug that makes a SaaS feel untrustworthy. The fix was to treat tenant validation as its own product contract, not a side effect of server health.",
      },
      {
        eyebrow: "Architecture move",
        title: "Tenant context had to survive the whole request lifecycle.",
        body:
          "The host-based tenancy research went below the feature layer into Express middleware, AsyncLocalStorage behavior, cache lookups, fallback rules, and query scoping. The important lesson was timing: resolve the tenant first, then wrap downstream work so services and repositories can read the same request-scoped context without manually passing tenant IDs everywhere.",
        showDecisions: true,
      },
      {
        eyebrow: "Financial trust",
        title: "Fees cannot be modeled like a checkbox.",
        body:
          "The fee domain pulled the product toward ledger thinking. Real coaching-center finance has charges, discounts, waivers, refunds, partial payments, outstanding balances, reminders, receipts, and online payment confirmation. The Razorpay design added the missing reliability pieces: server-side order creation, signature verification, webhook idempotency, and payment records that can be audited later.",
      },
      {
        eyebrow: "Release proof",
        title: "The demo tenant became part of the product story.",
        body:
          "EduSyn needed more than a README to feel credible. The landing site explains the promise, the demo tenant lets evaluators enter as admin, teacher, or front desk, and the deployment docs capture the operational learning behind the scenes: one Docker image, Caddy routing, PM2 process management, environment propagation, and Supabase connection gotchas.",
        proofs: [
          "The landing page points to `https://edusyn.online` and the demo tenant at `https://demo.coaching.edusyn.online`.",
          "The backend README documents local tenant subdomains such as `demo.coaching.localhost:3001`.",
          "The deployment FAQ preserves fixes for Docker env files, PM2 environment inheritance, and Supabase pooler/runtime connection differences.",
        ],
      },
      {
        eyebrow: "What I learned",
        title: "ERP quality shows up in the boring edges.",
        body:
          "The glamorous part is the product surface: dashboards, modules, demo accounts, trial pages. The real maturity is in the edges users only notice when they fail: wrong subdomains, tenant leakage, fee totals, webhook retries, token storage, deployments, and auditability. EduSyn's journey is really the story of turning those edges into explicit architecture decisions.",
        variant: "lesson",
      },
    ],
    sourceLinks: [
      { label: "Business page", href: "https://edusyn.online" },
      { label: "Demo tenant", href: "https://demo.coaching.edusyn.online" },
      { label: "Evidence docs", href: `${tuitionErpDocsBase}/backend-readme.md` },
    ],
  },
  {
    slug: "operating-a-microservices-school-erp-on-real-infrastructure",
    projectSlug: "school-erp",
    projectTitle: "School ERP",
    title: "Operating a microservices school ERP on real infrastructure",
    seoTitle: "How School ERP evolved from Java services into tenant-safe, observable, deployable education infrastructure",
    subtitle:
      "The story behind School ERP: service boundaries, tenant isolation, security modeling, payment sagas, CI/CD hardening, SLOs, and a single-node deployment that made operations real.",
    summary:
      "School ERP became more than a Spring Boot codebase when deployment, health checks, threat modeling, CI gaps, runbooks, and error budgets started shaping the architecture as much as the domain services did.",
    readTime: "8 min story",
    depth: "Operations architecture deep dive",
    themes: ["Architecture", "Security", "Operations", "Release", "Lessons"],
    icon: GraduationCap,
    sourceDocuments: [
      {
        title: "README.md",
        path: "README.md",
        type: "Product promise",
        role: "Introduces the Java/Spring microservices platform, service map, Keycloak auth, PostgreSQL, Redpanda, Flyway, Docker, and Jib build workflow.",
        href: `${schoolErpDocsBase}/readme.md`,
      },
      {
        title: "API_DOCUMENTATION.md",
        path: "API_DOCUMENTATION.md",
        type: "Architecture",
        role: "Documents gateway, auth, student, fees, health, ports, and frontend integration contracts.",
        href: `${schoolErpDocsBase}/api-documentation.md`,
      },
      {
        title: "THREAT_MODEL.md",
        path: "THREAT_MODEL.md",
        type: "Security",
        role: "Applies STRIDE thinking to student PII, financial data, JWTs, service identity, Kafka messages, and operational controls.",
        href: `${schoolErpDocsBase}/threat-model.md`,
      },
      {
        title: "docs/saga-patterns.md",
        path: "docs/saga-patterns.md",
        type: "Architecture",
        role: "Explains payment saga orchestration, event choreography, compensation, idempotency, and ledger/notification consistency.",
        href: `${schoolErpDocsBase}/saga-patterns.md`,
      },
      {
        title: "docs/cicd-gap-analysis.md",
        path: "docs/cicd-gap-analysis.md",
        type: "Release",
        role: "Records CI/CD gaps around Dockerfile coverage, image tagging, health checks, Trivy scanning, and immutable deployment tags.",
        href: `${schoolErpDocsBase}/cicd-gap-analysis.md`,
      },
      {
        title: "docs/operations/slo-sli-definitions.md",
        path: "docs/operations/slo-sli-definitions.md",
        type: "Operations",
        role: "Defines availability, latency, payment success, database, Kafka, error-rate SLOs, and burn-rate alerting.",
        href: `${schoolErpDocsBase}/slo-sli-definitions.md`,
      },
      {
        title: "infra/deployment/docs/deployment-log-cosmic-node.md",
        path: "infra/deployment/docs/deployment-log-cosmic-node.md",
        type: "Operations",
        role: "Captures the real single-node deployment story: Cloudflare Tunnel, Docker Compose, GHCR, Redpanda, PostgreSQL, Keycloak, and constraints.",
        href: `${schoolErpDocsBase}/deployment-log-cosmic-node.md`,
      },
    ],
    milestones: [
      {
        label: "Split",
        title: "The domain broke out into services",
        description:
          "Gateway, student, fees, attendance, academic year, communication, infrastructure, library, reports, timetable, and transport services made the product shape explicit.",
      },
      {
        label: "Secure",
        title: "Student data forced a threat model",
        description:
          "PII, financial data, JWTs, service identity, Kafka messages, exports, and admin actions demanded security thinking beyond endpoint guards.",
      },
      {
        label: "Coordinate",
        title: "Payments needed sagas, not wishful transactions",
        description:
          "Fee payment crosses invoices, gateway confirmation, ledgers, notifications, and failure compensation, so idempotency and saga state became architecture tools.",
      },
      {
        label: "Operate",
        title: "A single-node deployment made production questions concrete",
        description:
          "Docker Compose, Cloudflare Tunnel, GHCR images, local PostgreSQL, Redpanda, service health checks, and RAM limits turned diagrams into operational tradeoffs.",
      },
    ],
    decisions: [
      {
        title: "Use microservices for domain ownership",
        why: "School operations span many bounded contexts, and student, fees, attendance, academic year, communication, reports, and infrastructure workflows evolve at different speeds.",
        tradeoff: "Service boundaries add deployment, observability, routing, health-check, and data-consistency overhead.",
        outcome: "The repo can model school domains independently while using gateway, shared models, Flyway, and scripts to keep the platform coherent.",
      },
      {
        title: "Treat tenant isolation as a default constraint",
        why: "A school ERP handles sensitive student, parent, staff, attendance, academic, and financial records that must never bleed across institutions.",
        tradeoff: "Every entity, repository, migration, API contract, and test path has to carry tenant awareness deliberately.",
        outcome: "Tenant-safe data access became a core engineering principle instead of a feature added at the edge.",
      },
      {
        title: "Document threats before pretending the system is safe",
        why: "Education systems hold critical PII and financial data, and the real risks include spoofing, tampering, repudiation, disclosure, DoS, and privilege escalation.",
        tradeoff: "A threat model exposes uncomfortable TODOs and makes the backlog harder to ignore.",
        outcome: "Security moved from scattered middleware choices into an explicit risk register and mitigation map.",
      },
      {
        title: "Keep deployment simple enough to actually run",
        why: "A single-node environment needed to prove the stack without paying the complexity and memory cost of Kubernetes too early.",
        tradeoff: "Docker Compose is less elastic than Kubernetes and requires clearer manual runbooks.",
        outcome: "Cloudflare Tunnel, Docker Compose, managed Keycloak, Redpanda, local PostgreSQL, and GHCR created a practical dev deployment path.",
      },
    ],
    articleSections: [
      {
        eyebrow: "The gap",
        title: "A school ERP stops being simple when every domain is sensitive.",
        body:
          "Student records, parent contacts, attendance, fees, academic years, reports, library data, transport, communication, and infrastructure all look like ordinary CRUD until they are placed inside a multi-tenant school system. Then every endpoint becomes a question about authorization, tenant isolation, auditability, and operational trust.",
        flow: ["Gateway", "Auth", "Tenant context", "Domain service", "Database", "Events", "Runbook"],
      },
      {
        eyebrow: "The turning point",
        title: "The architecture had to include operations, not just services.",
        body:
          "The README shows the service map, but the deeper story lives in the deployment and CI/CD docs. Once each service needed Dockerfiles, health endpoints, immutable image tags, GHCR publishing, smoke tests, and a deployable compose stack, the platform stopped being only a Java codebase. It became infrastructure that had to be repeatable.",
      },
      {
        eyebrow: "Architecture move",
        title: "Service boundaries created independence and new failure modes.",
        body:
          "Splitting the system across gateway and domain services made ownership clearer, but it also introduced distributed concerns: request routing, authentication at the edge, tenant filtering in each service, Flyway migration discipline, Kafka/Redpanda events, and service health. The architecture only became credible when those cross-cutting concerns were documented as seriously as the controllers.",
        showDecisions: true,
      },
      {
        eyebrow: "Security model",
        title: "The threat model made the product less naive.",
        body:
          "The STRIDE document is valuable because it names what can go wrong: stolen credentials, rogue services, database tampering, JWT tampering, log repudiation, PII leakage, payment credential exposure, export abuse, and DoS. It does not pretend everything is solved. It separates mitigations already in place from TODOs, which is exactly how serious systems grow safer.",
      },
      {
        eyebrow: "Operational proof",
        title: "The cosmic-node deployment turned tradeoffs into facts.",
        body:
          "The deployment log is the kind of evidence most portfolios hide: sudo problems, locale warnings, Ethernet flapping, GHCR authentication, Cloudflare Tunnel, Docker Compose, Flyway details, managed Keycloak, Redpanda, and services intentionally left out because the machine had limits. That mess is useful. It shows deployment decisions under real constraints instead of clean-room architecture theater.",
        proofs: [
          "Docker Compose was chosen because a single node made Kubernetes unnecessary at that stage.",
          "Cloudflare Tunnel avoided exposed ports while providing public HTTPS access.",
          "Managed Keycloak saved local RAM, while Redpanda provided Kafka-compatible events with a lighter footprint.",
          "SLOs later translated service behavior into availability, latency, payment success, database, Kafka, and error-budget targets.",
        ],
      },
      {
        eyebrow: "What I learned",
        title: "Backend architecture matures when it accepts its operating environment.",
        body:
          "The School ERP story is not only about Spring Boot services. It is about learning that service boundaries, security controls, deployment scripts, image tags, health checks, SLOs, and runbooks are part of the product. A school will not care how elegant the code is if migrations fail, tenant data leaks, payments double-process, or the gateway goes dark without an alert.",
        variant: "lesson",
      },
    ],
    sourceLinks: [
      { label: "Live site", href: "https://school.edusyn.online" },
      { label: "API evidence", href: `${schoolErpDocsBase}/api-documentation.md` },
    ],
  },
  {
    slug: "turning-ui-drift-into-a-react-platform",
    projectSlug: "core-react-design-system",
    projectTitle: "Core React Design System",
    title: "Turning UI drift into a React platform",
    seoTitle: "How Core React evolved from component reuse into token governance, CVA variants, audits, and release discipline",
    subtitle:
      "The story behind Core React: a design-system monorepo shaped by token architecture, reusable primitives, component-gap discovery, audits, and School ERP migration pressure.",
    summary:
      "Core React was not just a component folder. It became a platform response to repeated UI drift: inconsistent cards, duplicated status patterns, hand-built metrics, ad hoc dialogs, and tokens that needed governance before more ERP screens could scale.",
    readTime: "7 min story",
    depth: "Design system architecture",
    themes: ["Architecture", "Operations", "Release", "Lessons"],
    icon: Layers3,
    sourceDocuments: [
      {
        title: "README.md",
        path: "README.md",
        type: "Product promise",
        role: "Introduces the monorepo, packages, Storybook docs app, package exports, build commands, and platform philosophy.",
        href: `${coreReactDocsBase}/readme.md`,
      },
      {
        title: "docs/LIBRARY-ARCHITECTURE-GUIDELINES.md",
        path: "docs/LIBRARY-ARCHITECTURE-GUIDELINES.md",
        type: "Architecture",
        role: "Defines the tiered component model, enhancement-over-extension rule, wrappers, and consumption patterns.",
        href: `${coreReactDocsBase}/library-architecture-guidelines.md`,
      },
      {
        title: "docs/DESIGN-TOKENS-ARCHITECTURE-AUDIT.md",
        path: "docs/DESIGN-TOKENS-ARCHITECTURE-AUDIT.md",
        type: "Audit",
        role: "Documents the DTCG token migration, composite tokens, transform pipeline, dark mode, and type-safe accessors.",
        href: `${coreReactDocsBase}/design-tokens-architecture-audit.md`,
      },
      {
        title: "packages/react-core/README.md",
        path: "packages/react-core/README.md",
        type: "Product promise",
        role: "Shows the component, utility, hook, subpath export, and peer-dependency surface for consumers.",
        href: `${coreReactDocsBase}/react-core-readme.md`,
      },
      {
        title: "packages/design-tokens/README.md",
        path: "packages/design-tokens/README.md",
        type: "Architecture",
        role: "Explains the primitive, semantic, and consumption token layers used by the component library.",
        href: `${coreReactDocsBase}/design-tokens-readme.md`,
      },
      {
        title: "COMPONENT_GAP_REPORT.md",
        path: "COMPONENT_GAP_REPORT.md",
        type: "Audit",
        role: "Captures repeated UI patterns that became shared components such as IconText and StatGrid.",
        href: `${coreReactDocsBase}/component-gap-report.md`,
      },
      {
        title: "docs/RELEASE_READINESS_SUMMARY.md",
        path: "docs/RELEASE_READINESS_SUMMARY.md",
        type: "Release",
        role: "Records shared-component migrations, semver impact, rollback notes, and domain rollout risk.",
        href: `${coreReactDocsBase}/release-readiness-summary.md`,
      },
    ],
    milestones: [
      {
        label: "Drift",
        title: "Repeated UI patterns became visible debt",
        description:
          "Cards, metadata rows, status badges, metric grids, dialogs, and loading states kept reappearing across ERP screens with small inconsistencies.",
      },
      {
        label: "Tokens",
        title: "Design decisions moved into compiled tokens",
        description:
          "The token system grew into primitive, semantic, and consumption layers with DTCG format, composite typography/shadow/border tokens, and typed accessors.",
      },
      {
        label: "Primitives",
        title: "Gaps became reusable components",
        description:
          "IconText, StatGrid, ActionDialog, PageHeader, FilterBadge, and related primitives came from real app pressure, not abstract library wishlists.",
      },
      {
        label: "Release",
        title: "Shared UI changes needed rollback thinking",
        description:
          "Release notes had to explain semver impact, migrations, and rollback risk because a shared component change cascades through domains.",
      },
    ],
    decisions: [
      {
        title: "Enhance the library before cloning components in apps",
        why: "If every app solves the same UI gap locally, the design system becomes decorative instead of authoritative.",
        tradeoff: "Library changes require stronger API design and migration discipline because they affect many screens at once.",
        outcome: "Reusable primitives absorb common patterns while app code stays focused on domain mapping and workflow composition.",
      },
      {
        title: "Make tokens the source of truth",
        why: "Colors, spacing, typography, shadows, borders, motion, and theme behavior need one governed pipeline to avoid visual drift.",
        tradeoff: "Token changes require build steps, schema thinking, and both light/dark semantic mappings.",
        outcome: "The library can support consistent Tailwind, CSS variable, and TypeScript consumption without hardcoded design decisions.",
      },
      {
        title: "Use audits as product input",
        why: "The fastest way to discover useful library work was to inspect repeated pain in School ERP screens.",
        tradeoff: "Audit reports create a visible backlog and expose gaps that are uncomfortable to leave unresolved.",
        outcome: "Component-gap discovery turned recurring UI debt into concrete primitives and migration plans.",
      },
    ],
    articleSections: [
      {
        eyebrow: "The gap",
        title: "A component library only matters when it prevents drift.",
        body:
          "The pressure behind Core React came from ERP screens that kept solving the same interface problems in slightly different ways. Status labels, icon-text rows, metric blocks, card actions, dialogs, and loading buttons were all small on their own, but together they made the product harder to scan, test, and evolve.",
        flow: ["App drift", "Gap report", "Library primitive", "Token contract", "Migration", "Release note"],
      },
      {
        eyebrow: "The turning point",
        title: "The design system had to become a platform boundary.",
        body:
          "The architecture guidelines make the rule explicit: when a reusable capability is missing, enhance the library instead of copying a local component into the app. That single rule changes the culture. It turns the design system from a pile of components into a boundary that protects future screens from repeating old mistakes.",
      },
      {
        eyebrow: "Architecture move",
        title: "Tokens, variants, and tiers gave the system a spine.",
        body:
          "Core React organizes the platform through tiered components, CVA-style variants, Radix composition patterns, subpath exports, shared hooks/utilities, and a token package that compiles source JSON into CSS and TypeScript outputs. The result is not flashy; it is the boring structure that lets UI teams move faster without inventing a new visual language every week.",
        showDecisions: true,
      },
      {
        eyebrow: "Release proof",
        title: "Shared UI migration has a blast radius.",
        body:
          "The release readiness notes are important because they treat component work as platform work. Adding Button loading states, ActionMenu, PageHeader, FilterBadge, Dialog primitives, and DataTable migrations requires semver thinking and rollback notes. A shared UI package is not safe because it is small; it is safe when its impact is documented.",
        proofs: [
          "Component-gap discovery identified repeated patterns before turning them into primitives.",
          "The token audit moved the package toward DTCG format, composite tokens, and typed accessors.",
          "Release summaries document semver impact and rollback risk for shared package changes.",
        ],
      },
      {
        eyebrow: "What I learned",
        title: "Design systems are operational systems too.",
        body:
          "The hidden work in a design system is governance: deciding what belongs in the core, what stays as a domain wrapper, how tokens are allowed to change, and how migrations are rolled out. Core React taught me that consistency is not a style preference. In an ERP, consistency is a productivity feature.",
        variant: "lesson",
      },
    ],
    sourceLinks: [
      { label: "Architecture evidence", href: `${coreReactDocsBase}/library-architecture-guidelines.md` },
      { label: "Token evidence", href: `${coreReactDocsBase}/design-tokens-readme.md` },
    ],
  },
  {
    slug: "making-jira-native-to-the-ai-coding-loop",
    projectSlug: "jira-mcp-server",
    projectTitle: "Jira MCP Server",
    title: "Making Jira native to the AI coding loop",
    seoTitle: "Building a Jira MCP server with 91 tools, OAuth support, secure credentials, and release hardening",
    subtitle:
      "How a context-switching problem became a published MCP package that lets assistants search, update, transition, and reason about Jira work from the editor.",
    summary:
      "Jira MCP grew from a convenience bridge into a broad assistant integration surface: auth, issue CRUD, agile boards, worklogs, filters, dashboards, metadata, setup helpers, verification commands, security policy, and npm release discipline.",
    readTime: "7 min story",
    depth: "AI workflow integration",
    themes: ["AI Tooling", "Architecture", "Security", "Release", "Lessons"],
    icon: BrainCircuit,
    sourceDocuments: [
      {
        title: "README.md",
        path: "README.md",
        type: "Product promise",
        role: "Explains the MCP value proposition, supported clients, auth modes, tool surface, setup helpers, and usage patterns.",
        href: `${jiraMcpDocsBase}/readme.md`,
      },
      {
        title: "SECURITY.md",
        path: "SECURITY.md",
        type: "Security",
        role: "Documents credential handling, OAuth, Keytar, no credential logging, supported versions, and safety changes.",
        href: `${jiraMcpDocsBase}/security.md`,
      },
      {
        title: "docs/PUBLISHING.md",
        path: "docs/PUBLISHING.md",
        type: "Release",
        role: "Captures npm package structure, publish checklist, semantic versioning, and package-page polish.",
        href: `${jiraMcpDocsBase}/publishing.md`,
      },
      {
        title: "CHANGELOG.md",
        path: "CHANGELOG.md",
        type: "Timeline",
        role: "Records the growth from phased tools to 91 tools, CLI setup helpers, verification flags, security patches, and breaking safety removals.",
        href: `${jiraMcpDocsBase}/changelog.md`,
      },
      {
        title: "CONTRIBUTING.md",
        path: "CONTRIBUTING.md",
        type: "Maintainer workflow",
        role: "Shows the maintainer path for setup, code quality, and contribution workflow.",
        href: `${jiraMcpDocsBase}/contributing.md`,
      },
    ],
    milestones: [
      {
        label: "Need",
        title: "Jira context belonged in the coding loop",
        description:
          "The workflow pain was constant context switching: tickets, JQL, issue details, transitions, worklogs, and updates lived outside the assistant's working memory.",
      },
      {
        label: "Expand",
        title: "The tool surface grew with real Jira workflows",
        description:
          "Issue CRUD became agile boards, sprints, backlinks, filters, dashboards, metadata, worklogs, bulk operations, labels, versions, and components.",
      },
      {
        label: "Harden",
        title: "Safety beat maximum capability",
        description:
          "Destructive delete tools were removed, credentials moved to safer handling, and API/dependency security became part of the package story.",
      },
      {
        label: "Release",
        title: "Installability became a feature",
        description:
          "Bun/npm execution, `--help`, `--config`, and `--verify` turned setup from tribal knowledge into a guided package experience.",
      },
    ],
    decisions: [
      {
        title: "Expose Jira as granular MCP tools",
        why: "Assistants need composable actions they can select precisely instead of a single opaque Jira command.",
        tradeoff: "A broad tool surface increases documentation, validation, and naming discipline.",
        outcome: "The server can support natural workflows across issues, boards, sprints, filters, dashboards, worklogs, and metadata.",
      },
      {
        title: "Remove destructive tools for safety",
        why: "Permanent deletion is too risky to expose casually through conversational tooling.",
        tradeoff: "Some Jira operations must remain in the web UI rather than the assistant surface.",
        outcome: "The package favors safe automation over maximum API coverage.",
      },
      {
        title: "Make setup self-diagnosing",
        why: "MCP packages fail adoption when users cannot tell whether config, credentials, or network access is broken.",
        tradeoff: "CLI helpers add maintenance beyond the MCP server itself.",
        outcome: "`--help`, `--config`, `--verify`, verbose logging, and clearer docs reduce setup friction.",
      },
    ],
    articleSections: [
      {
        eyebrow: "The gap",
        title: "The assistant could code, but Jira still lived in another room.",
        body:
          "The problem was not that Jira lacked APIs. The problem was that issue context, status changes, worklogs, agile boards, filters, and dashboards stayed outside the flow where the developer and assistant were already working. Jira MCP turns those actions into assistant-callable tools.",
        flow: ["Ticket context", "MCP tool", "Jira API", "Structured result", "Assistant action", "Project update"],
      },
      {
        eyebrow: "The turning point",
        title: "Tool count was less important than tool safety.",
        body:
          "The changelog shows the project expanding across phases, but the most mature move was subtractive: destructive delete tools were removed. That choice says the package is not just chasing API coverage. It is trying to make conversational automation safe enough for day-to-day project work.",
      },
      {
        eyebrow: "Architecture move",
        title: "A broad integration needs clear contracts and setup paths.",
        body:
          "Jira MCP had to support Basic Auth, OAuth 2.0, secure credential storage, Bun and Node execution, MCP-compatible clients, JQL workflows, and a large tool catalog. The architecture challenge was not one clever endpoint. It was making many small tools predictable enough that an assistant can choose them well.",
        showDecisions: true,
      },
      {
        eyebrow: "Release proof",
        title: "A package is product design too.",
        body:
          "The publishing docs focus on npm page quality, package contents, semantic versioning, changelogs, dry runs, and install tests. That matters because MCP tools often fail at the edge of setup. A good package has to explain itself before the user trusts it with project-management credentials.",
        proofs: [
          "The README documents supported clients, install commands, config helpers, and verification flow.",
          "The security policy explains credential storage, OAuth handling, no credential logging, and vulnerability response timelines.",
          "The changelog records breaking safety changes and setup-helper releases rather than only feature additions.",
        ],
      },
      {
        eyebrow: "What I learned",
        title: "AI tooling needs restraint as much as capability.",
        body:
          "The tempting path is to expose every API operation and call the tool complete. Jira MCP taught a better lesson: a useful assistant integration should reduce context switching, but it should also make dangerous actions harder, setup clearer, and credential handling explicit.",
        variant: "lesson",
      },
    ],
    sourceLinks: [
      { label: "npm package", href: "https://www.npmjs.com/package/mcp-jira-cloud" },
      { label: "Evidence docs", href: `${jiraMcpDocsBase}/readme.md` },
    ],
  },
  {
    slug: "structuring-resumes-for-ats-and-document-generation",
    projectSlug: "resume-ats-builder",
    projectTitle: "Resume ATS Builder",
    title: "Structuring resumes for ATS and document generation",
    seoTitle: "A supporting full-stack resume builder with Spring Boot, React, JWT, PDF/DOCX processing, ATS scoring, and job matching",
    subtitle:
      "A smaller supporting project about turning resume editing into structured data, secured user workflows, document parsing, PDF generation, ATS scoring, and job matching.",
    summary:
      "Resume ATS Builder is not as heavily documented as the flagship projects, but the source inventory shows a meaningful full-stack exploration: Spring Boot backend, React/Vite frontend, JWT auth, resume entities, parsing, PDF generation, ATS optimization, and job matching.",
    readTime: "5 min story",
    depth: "Supporting project note",
    themes: ["Architecture", "Security", "Lessons"],
    icon: PackageCheck,
    sourceDocuments: [
      {
        title: "source-inventory.md",
        path: "source-inventory.md",
        type: "Architecture",
        role: "Summarizes backend/frontend source evidence because the repos have limited project-level markdown.",
        href: `${resumeAtsDocsBase}/source-inventory.md`,
      },
      {
        title: "frontend-readme.md",
        path: "frontend-readme.md",
        type: "Product promise",
        role: "Preserves the Vite/React frontend README evidence, including its current template-origin state.",
        href: `${resumeAtsDocsBase}/frontend-readme.md`,
      },
    ],
    milestones: [
      {
        label: "Model",
        title: "Resume content became structured data",
        description:
          "The backend models users, resumes, contact info, education, work experience, skills, and certifications rather than treating resumes as opaque files.",
      },
      {
        label: "Secure",
        title: "Accounts and resumes needed auth boundaries",
        description:
          "JWT, Spring Security, auth controllers, protected routes, and an auth store created a basic account workflow around personal career data.",
      },
      {
        label: "Documents",
        title: "Resume workflows had to cross file formats",
        description:
          "Apache POI and iText point to the hard edge of resume software: parsing DOCX and generating PDF output from structured content.",
      },
      {
        label: "Score",
        title: "ATS optimization became a service boundary",
        description:
          "ATS scoring, optimization responses, resume parsing, and job matching services make the product more than a form editor.",
      },
    ],
    decisions: [
      {
        title: "Use a Java backend for document-heavy work",
        why: "DOCX parsing, PDF generation, validation, persistence, and authenticated APIs benefit from mature JVM libraries and Spring conventions.",
        tradeoff: "The stack is heavier than a single frontend-only resume builder.",
        outcome: "Document processing and account workflows live server-side where they can be validated and secured.",
      },
      {
        title: "Keep the frontend as a focused app shell",
        why: "The React app needs routing, forms, API clients, auth state, and dashboard surfaces without owning the document-processing logic.",
        tradeoff: "The frontend still needs stronger product docs and richer user-facing flows before it reads as mature.",
        outcome: "The split keeps UI concerns separate from parsing, generation, ATS scoring, and matching services.",
      },
    ],
    articleSections: [
      {
        eyebrow: "The gap",
        title: "Resume builders are not just text editors.",
        body:
          "A useful resume product has to bridge structured personal data, editable sections, authentication, document imports, downloadable outputs, ATS scoring, and job-specific matching. The source shape shows that this project was exploring those boundaries rather than stopping at a static resume template.",
        flow: ["User", "Resume data", "Validation", "Parsing", "ATS score", "PDF output"],
      },
      {
        eyebrow: "The turning point",
        title: "Document formats moved complexity to the backend.",
        body:
          "Once DOCX parsing and PDF generation enter the workflow, a purely client-side app becomes less attractive. The backend dependencies and services show the move toward server-controlled parsing, generation, persistence, validation, and scoring.",
      },
      {
        eyebrow: "Architecture move",
        title: "Structured entities made optimization possible.",
        body:
          "The backend separates resume data into contact info, education, work experience, skills, and certifications, then layers services for parsing, PDF output, ATS scoring, optimization, and job matching. That structure is what makes later analysis possible; an opaque PDF alone cannot support useful guidance.",
        showDecisions: true,
      },
      {
        eyebrow: "Honest scope",
        title: "This project needs stronger documentation before it can carry more weight.",
        body:
          "Unlike the flagship ERP and MCP projects, Resume ATS does not yet have rich architecture notes, release records, or product documentation. The journal keeps it as a supporting story: useful evidence of full-stack thinking, but not positioned as a mature shipped platform.",
        proofs: [
          "The source inventory summarizes backend entities, controllers, services, JWT security, parsing, ATS scoring, and frontend app structure.",
          "The frontend README is still Vite template text, which is a documentation gap rather than something to hide.",
          "The project is best used as supporting evidence until richer docs, screenshots, and product flows are added.",
        ],
      },
      {
        eyebrow: "What I learned",
        title: "A smaller project can still teach where product maturity is missing.",
        body:
          "Resume ATS is valuable because it shows the shape of a real product problem, but it also exposes the gap between code existing and a project being portfolio-ready. The next improvement is not more claims. It is better product documentation, sharper flows, and evidence that the ATS recommendations work.",
        variant: "lesson",
      },
    ],
    sourceLinks: [
      { label: "Evidence inventory", href: `${resumeAtsDocsBase}/source-inventory.md` },
    ],
  },
] as const satisfies readonly JournalEntry[];

export const journalThemes = ["All", "Architecture", "Security", "Operations", "Release", "AI Tooling", "Lessons"] as const;

export function getJournalEntry(slug: string): JournalEntry | undefined {
  return journalEntries.find((entry) => entry.slug === slug);
}

export function getJournalEntriesForProject(projectSlug: string): readonly JournalEntry[] {
  return journalEntries.filter((entry) => entry.projectSlug === projectSlug);
}

export const journalValueCards = [
  {
    title: "Story",
    description: "The real problem, constraints, turning point, and learning behind the project.",
    icon: BookOpenCheck,
  },
  {
    title: "Architecture",
    description: "Decision cards and flows that explain why the system is shaped the way it is.",
    icon: GitBranch,
  },
  {
    title: "Trust",
    description: "Security and release notes surfaced as proof, not buried in repository markdown.",
    icon: LockKeyhole,
  },
  {
    title: "Proof",
    description: "Styled evidence pages, release notes, package links, and source-backed docs for verification.",
    icon: PackageCheck,
  },
] as const;