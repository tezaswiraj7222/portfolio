import {
  Boxes,
  BrainCircuit,
  DatabaseZap,
  GraduationCap,
  Layers3,
  PackageCheck,
  Route,
  ShieldCheck,
  TestTubeDiagonal,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type ProjectCategory =
  | "ERP"
  | "Backend"
  | "Frontend"
  | "Platform"
  | "AI Tools"
  | "Design System"
  | "Automation";

export type ProjectStatus = "Flagship" | "Featured" | "Supporting";

export interface ProjectLink {
  readonly label: string;
  readonly href: string;
}

export interface ProjectMetric {
  readonly label: string;
  readonly value: string;
}

export interface PortfolioProject {
  readonly slug: string;
  readonly title: string;
  readonly eyebrow: string;
  readonly subtitle: string;
  readonly status: ProjectStatus;
  readonly categories: readonly ProjectCategory[];
  readonly stack: readonly string[];
  readonly summary: string;
  readonly problem: string;
  readonly role: string;
  readonly highlights: readonly string[];
  readonly decisions: readonly string[];
  readonly metrics: readonly ProjectMetric[];
  readonly links: readonly ProjectLink[];
  readonly icon: LucideIcon;
  readonly visual: "services" | "tokens" | "mcp" | "tuition" | "resume";
}

export const projects = [
  {
    slug: "school-erp",
    title: "School ERP",
    eyebrow: "Multi-service education platform",
    subtitle: "A production-oriented school management backend with tenant-safe services and deployment automation.",
    status: "Flagship",
    categories: ["ERP", "Backend", "Automation"],
    stack: ["Java 21", "Spring Boot", "Spring Cloud Gateway", "PostgreSQL", "Flyway", "Keycloak", "Redpanda", "Docker", "Jib"],
    summary:
      "School ERP is a microservices platform for student, fees, attendance, academic year, communication, library, timetable, reports, transport, and infrastructure workflows.",
    problem:
      "Schools need operational software that respects tenant boundaries, handles domain complexity, and can be deployed repeatedly without hand-managed infrastructure drift.",
    role:
      "Designed service boundaries, documented API contracts, codified tenant-isolation conventions, and shaped build/deployment automation for a multi-service backend.",
    highlights: [
      "Service split across gateway and domain services for student, fees, attendance, academics, communication, reports, transport, and more.",
      "Tenant-aware data access patterns with PostgreSQL, Flyway migrations, DTO boundaries, and validation discipline.",
      "Docker Compose, GHCR image publishing, Jib builds, release scripts, and smoke-test automation for repeatable deployment.",
    ],
    decisions: [
      "Treat the API contract and database migrations as the source of truth for frontend/backend alignment.",
      "Prefer additive, tenant-safe backend changes because Flyway migrations and cross-service contracts are high-stakes.",
      "Keep infrastructure operations scriptable so releases and rollbacks have a clear path.",
    ],
    metrics: [
      { label: "Services", value: "10+" },
      { label: "Runtime", value: "Java 21" },
      { label: "Auth", value: "Keycloak" },
    ],
    links: [
      { label: "Live site", href: "https://school.edusyn.online" },
    ],
    icon: GraduationCap,
    visual: "services",
  },
  {
    slug: "core-react-design-system",
    title: "Core React Design System",
    eyebrow: "Enterprise UI platform",
    subtitle: "A React component library and token pipeline for consistent ERP frontends.",
    status: "Flagship",
    categories: ["Platform", "Frontend", "Design System"],
    stack: ["React", "TypeScript", "Radix UI", "CVA", "Tailwind CSS v4", "Style Dictionary", "Storybook", "Turborepo", "Vitest"],
    summary:
      "Core React packages reusable components, hooks, utilities, and design tokens for ERP interfaces that need consistency across modules and teams.",
    problem:
      "ERP frontends accumulate inconsistent components quickly unless the design language, variants, accessibility primitives, and exports are governed in one reusable platform.",
    role:
      "Structured the monorepo, component conventions, token workflow, package exports, documentation strategy, and quality checks for long-lived UI reuse.",
    highlights: [
      "CVA-based component variants with Radix primitives and predictable `data-slot` markers.",
      "Style Dictionary token compilation with CSS variables and TypeScript-friendly package boundaries.",
      "Storybook documentation, Changesets release flow, shared TypeScript configs, and tree-shakeable subpath exports.",
    ],
    decisions: [
      "Make tokens the source of truth rather than patching visual issues through one-off CSS.",
      "Export variants and utilities explicitly so product teams can compose without forking patterns.",
      "Keep the package web-first while making non-DOM utilities safe for broader platform use.",
    ],
    metrics: [
      { label: "Packages", value: "3" },
      { label: "Docs", value: "Storybook" },
      { label: "Tests", value: "Vitest" },
    ],
    links: [],
    icon: Layers3,
    visual: "tokens",
  },
  {
    slug: "tuition-erp",
    title: "Tuition ERP",
    eyebrow: "Coaching center SaaS",
    subtitle: "A multi-tenant tuition management platform spanning backend, frontend, demo tenant, and business site.",
    status: "Flagship",
    categories: ["ERP", "Backend", "Frontend"],
    stack: ["Next.js", "TypeScript", "Express", "Prisma", "PostgreSQL", "Zod", "JWT", "RBAC", "Render"],
    summary:
      "Tuition ERP covers course, batch, enquiry, student, fees, attendance, exams, communication, tenant, branch, and role workflows for coaching centers.",
    problem:
      "Tuition businesses need a product that can model daily operations, financial ledgers, admissions, and communications without mixing data across tenants or branches.",
    role:
      "Built the full-stack system shape: modular backend domains, tenant subdomain experience, role-aware frontend workflows, deployment flow, and demo access model.",
    highlights: [
      "Subdomain-based multi-tenancy with demo and production-style tenant URLs.",
      "Ledger-style fees domain with payments, discounts, waivers, refunds, and audit logging.",
      "Next.js frontend connected to a TypeScript/Prisma backend with validation, role-aware access, and seeded demo users.",
    ],
    decisions: [
      "Use a modular monolith backend where domain boundaries matter, but deployment remains simpler than a premature service split.",
      "Keep tenant and branch context explicit in the data model and URL experience.",
      "Make the demo tenant easy to enter so evaluators can inspect workflows quickly.",
    ],
    metrics: [
      { label: "Domains", value: "9" },
      { label: "Tenancy", value: "Subdomain" },
      { label: "Validation", value: "Zod" },
    ],
    links: [
      { label: "Business page", href: "https://edusyn.online" },
      { label: "Demo tenant", href: "https://demo.coaching.edusyn.online" },
    ],
    icon: DatabaseZap,
    visual: "tuition",
  },
  {
    slug: "mcp-postman-runner",
    title: "MCP Postman Runner",
    eyebrow: "Agentic API testing",
    subtitle: "A dependency-light MCP server that runs Postman folders and returns assertion-level results.",
    status: "Featured",
    categories: ["AI Tools", "Automation", "Backend"],
    stack: ["TypeScript", "MCP SDK", "Zod", "Node Fetch", "Vitest", "Postman Collections"],
    summary:
      "MCP Postman Runner gives AI assistants an execution engine for Postman folders, including variables, pre-request scripts, token flows, and `pm.test` assertions.",
    problem:
      "Agents can create or inspect API test cases, but they need deterministic execution results to close the loop from issue context to tested evidence.",
    role:
      "Designed the stateless server, split the pure execution engine from MCP transport, implemented the Postman runtime subset, and documented the security model.",
    highlights: [
      "Runs every request in a folder sequentially so shared variables and auth tokens behave like a collection run.",
      "Evaluates a practical `pm`/`expect` subset and returns structured status, timing, response body, and assertion pass/fail details.",
      "Credential-less by design: callers pass collection and environment JSON for each run.",
    ],
    decisions: [
      "Avoid Newman as a runtime dependency to keep installation small and the trust surface understandable.",
      "Keep engine logic independent from MCP registration so it is unit-testable and transport-agnostic.",
      "Truncate large response bodies for context-friendly agent output.",
    ],
    metrics: [
      { label: "Runtime deps", value: "2" },
      { label: "Tools", value: "3" },
      { label: "Install", value: "npx" },
    ],
    links: [
      { label: "npm package", href: "https://www.npmjs.com/package/mcp-postman-runner" },
      { label: "GitHub", href: "https://github.com/tezaswiraj7222/mcp-postman-runner" },
    ],
    icon: TestTubeDiagonal,
    visual: "mcp",
  },
  {
    slug: "jira-mcp-server",
    title: "Jira MCP Server",
    eyebrow: "AI workflow integration",
    subtitle: "An MCP server that lets AI assistants search, manage, and automate Jira Cloud work from the editor.",
    status: "Featured",
    categories: ["AI Tools", "Automation", "Backend"],
    stack: ["TypeScript", "MCP", "Jira Cloud API", "OAuth 2.0", "Basic Auth", "Keytar", "Bun", "Node.js"],
    summary:
      "Jira MCP Server connects MCP-compatible assistants to Jira Cloud for issue management, JQL, agile workflows, dashboards, filters, worklogs, and bulk operations.",
    problem:
      "Developers lose flow when issue context, ticket updates, and project planning live outside their coding environment.",
    role:
      "Built and packaged a broad MCP integration surface with secure authentication options and natural-language workflows for Jira operations.",
    highlights: [
      "91 tools spanning issue CRUD, workflow transitions, sprint/board operations, JQL, filters, dashboards, worklogs, labels, and metadata.",
      "Supports GitHub Copilot, Claude Desktop, Cursor, Windsurf, and any MCP-compatible client.",
      "Offers OAuth 2.0 with refresh support plus API-token auth and credential storage through Keytar.",
    ],
    decisions: [
      "Expose Jira capabilities as granular tools so assistants can compose workflows without brittle scraping.",
      "Support both Bun and Node.js to lower installation friction.",
      "Document setup thoroughly because MCP tools succeed or fail on trust and configuration clarity.",
    ],
    metrics: [
      { label: "Tools", value: "91" },
      { label: "Clients", value: "MCP" },
      { label: "Auth", value: "OAuth/API" },
    ],
    links: [
      { label: "npm package", href: "https://www.npmjs.com/package/mcp-jira-cloud" },
      { label: "GitHub", href: "https://github.com/tezaswiraj7222/jira-mcp" },
    ],
    icon: BrainCircuit,
    visual: "mcp",
  },
  {
    slug: "resume-ats-builder",
    title: "Resume ATS Builder",
    eyebrow: "Document automation product",
    subtitle: "A resume builder stack with Java backend services for auth, persistence, PDF/DOCX handling, and ATS-oriented workflows.",
    status: "Supporting",
    categories: ["Backend", "Frontend"],
    stack: ["Java 21", "Spring Boot", "Spring Security", "JPA", "PostgreSQL", "JWT", "Apache POI", "iText", "React", "Vite"],
    summary:
      "Resume ATS Builder explores structured resume workflows with document parsing/generation, authentication, persistence, and a React frontend surface.",
    problem:
      "Resume tooling has to bridge structured user data, downloadable document formats, and secure account workflows without making editing painful.",
    role:
      "Built the application stack around Java/Spring backend capabilities and a React frontend, with document libraries for DOCX/PDF processing.",
    highlights: [
      "Spring Boot backend using security, validation, JPA/JDBC, JWT, PostgreSQL, and actuator support.",
      "Apache POI and iText dependencies indicate DOCX parsing and PDF generation capabilities.",
      "React/Vite frontend provides a fast UI foundation for resume-building workflows.",
    ],
    decisions: [
      "Use Java 21 and Spring Boot for a document-heavy backend with mature libraries.",
      "Keep document generation server-side where file processing and validation can be controlled.",
      "Treat this as supporting evidence until richer product metrics and screenshots are available.",
    ],
    metrics: [
      { label: "Runtime", value: "Java 21" },
      { label: "Docs", value: "PDF/DOCX" },
      { label: "Frontend", value: "React" },
    ],
    links: [],
    icon: PackageCheck,
    visual: "resume",
  },
] as const satisfies readonly PortfolioProject[];

export const featuredProjects = projects.filter(
  (project) => project.status === "Flagship" || project.status === "Featured",
);

export const flagshipProjects = projects.filter(
  (project) => project.status === "Flagship",
);

export function getProject(slug: string): PortfolioProject | undefined {
  return projects.find((project) => project.slug === slug);
}

export const capabilityGroups = [
  {
    title: "Enterprise ERP systems",
    description:
      "Domain-heavy products for education operations, fees, admissions, attendance, academic planning, and tenant-aware administration.",
    icon: Boxes,
  },
  {
    title: "Tenant-safe backend architecture",
    description:
      "Service and repository patterns built around validation, auditability, tenant isolation, migrations, and typed contracts.",
    icon: ShieldCheck,
  },
  {
    title: "React platform engineering",
    description:
      "Reusable components, hooks, design tokens, package exports, and Storybook documentation for repeatable frontend delivery.",
    icon: Layers3,
  },
  {
    title: "AI developer tooling",
    description:
      "MCP servers that bring Jira context and API test execution directly into assistant-driven engineering workflows.",
    icon: BrainCircuit,
  },
  {
    title: "API quality loops",
    description:
      "OpenAPI documentation, Postman execution, assertion-level reporting, smoke tests, and deployment verification.",
    icon: Route,
  },
  {
    title: "Release automation",
    description:
      "Docker, Jib, GHCR, Render, release scripts, and health checks designed to make shipping observable and repeatable.",
    icon: Workflow,
  },
] as const;

export const principles = [
  "Make tenant boundaries impossible to forget.",
  "Prefer typed contracts over tribal knowledge.",
  "Build UI systems that product teams can reuse without negotiation.",
  "Automate the boring path until the feedback loop is short.",
  "Treat accessibility, performance, and deployment as product quality.",
] as const;

export const resumeHref = "/resume/tezaswi-raj-resume.pdf";