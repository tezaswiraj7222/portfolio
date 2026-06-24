# Portfolio Research And Implementation Plan

Date: 2026-06-23

## Goal

Build a polished, credible personal portfolio for Tezaswi Raj that presents him as a product-minded full-stack engineer with depth in ERP systems, design systems, backend architecture, AI-assisted developer tooling, and deployment automation.

The portfolio should feel like a real product surface, not a decorative resume page. It should help a hiring manager, founder, client, or technical lead quickly answer:

- What does Tezaswi build?
- What proof exists in the workspace?
- Which projects show senior engineering judgment?
- How can someone contact or evaluate him quickly?

## Workspace Exploration Summary

The current `portfolio` repository is empty apart from a license, gitignore, and resume PDF. The surrounding workspace contains enough project material to build a strong case-study portfolio.

### Primary Projects To Feature

| Project | Evidence found | Portfolio angle |
| --- | --- | --- |
| School ERP | `schoolerp` docs describe a Java 21 Spring Boot microservices ERP with gateway, PostgreSQL, Flyway, Redpanda/Kafka, Keycloak, Docker/Jib, GHCR, smoke tests, OpenAPI, and many domain services. | Flagship backend architecture case study: multi-tenant ERP, service boundaries, deployment automation, auth, tenant safety, API contracts. |
| Core React | `core-react` docs describe an enterprise React component library, design tokens, Storybook docs, Style Dictionary, Turborepo, CVA, Radix primitives, Tailwind v4, Vitest, Changesets. | Design-system/platform engineering case study: scalable UI foundation, token governance, reusable hooks/utilities, package exports. |
| Tuition ERP Backend | `tuition-erp` docs describe a modular monolith for tuition centers with Node.js, Express, TypeScript, Prisma, PostgreSQL, JWT/RBAC, Zod, audit logging, ledger-style fees, and multi-tenancy. | Product backend case study: business-domain modeling, multi-tenant branch isolation, ledger-based financial logic. |
| Tuition ERP Frontend | `tuition-erpx` docs describe a Next.js frontend consuming the backend, tenant subdomain flow, role-based demo access, Render/GitHub Actions deployment. | Full-stack SaaS case study: tenant-aware user experience, ERP workflows, frontend/backend integration. |
| Jira MCP Server | `jira-mcp` docs describe an MCP server for Jira Cloud with natural-language issue management, OAuth/basic auth, secure credential storage, agile tools, JQL, bulk operations, dashboards, and 91 tools. | AI developer tooling/open-source case study: productivity integration, MCP ecosystem, package distribution, secure auth. |
| MCP Postman Runner | `mcp-postman-runner` docs describe a dependency-light MCP server that executes Postman folders, resolves variables, runs pre-request scripts, evaluates `pm.test`, and returns structured assertion results. | Agentic QA tooling case study: Jira to Postman to assessment workflow, deterministic test execution, pure engine split from MCP transport. |
| Resume ATS Builder | `resumeats-java` and `resumeats-react` appear to be an ATS/resume builder stack. Java backend uses Spring Boot 3.5, Java 21, security, JPA/JDBC, DOCX/PDF parsing, JWT, PostgreSQL. React app currently has a default Vite README. | Supporting project: document processing, auth, resume parsing/generation. Needs more content review before hero placement. |

## External Research Findings

### Portfolio UX and content

Sources reviewed:

- Smashing Magazine, "10 Steps To The Perfect Web Design Portfolio"
- Open-source portfolio repositories including `craftzdog/craftzdog-homepage`
- Public portfolio patterns from mature developer sites via GitHub exploration

Takeaways:

- The first screen needs a clear identity and tagline. Visitors should understand the person, role, and strongest value proposition without scrolling.
- Project presentation should be proof-heavy: screenshots or product visuals, live/source links when available, stack, role, problem, technical decisions, and result.
- Good portfolios separate a fast-scanning homepage from deeper project/case-study pages.
- Contact should be obvious and repeated near the hero and footer. It should not be buried.
- Language should be personal and precise. The strongest portfolios sound human, but they cut vague claims.
- Open-source examples commonly use a compact nav, project grids, individual work pages, badges for year/platform/stack, and structured project metadata.

### Accessibility and usability

Sources reviewed:

- MDN, "What is accessibility?"
- web.dev Learn Accessibility

Takeaways:

- Accessibility should be planned from the beginning, not retrofitted.
- Semantic HTML improves accessibility, SEO, and performance.
- The portfolio must support keyboard navigation, visible focus states, text alternatives for images, meaningful links, and sufficient contrast.
- Motion should respect `prefers-reduced-motion`.
- The case-study content should avoid visual-only meaning. Important architecture diagrams need text summaries.

### Performance and technical quality

Sources reviewed:

- web.dev Learn Performance

Takeaways:

- A portfolio is judged partly by how it performs. The implementation should optimize the critical path, image loading, font loading, and JavaScript size.
- Use responsive images, lazy loading below the fold, and static generation where possible.
- Avoid heavy animation libraries unless the interaction has a clear purpose.
- Keep the first screen fast and stable. Avoid layout shift from dynamic media.

## Portfolio Positioning

Recommended positioning:

> Full-stack engineer building enterprise ERP platforms, design systems, and AI developer tooling.

Supporting message:

> I design and ship production-oriented systems across backend architecture, multi-tenant SaaS, React platform engineering, and MCP-powered automation.

Tone:

- Confident and technical.
- Product-minded, not only framework-focused.
- Warm and direct.
- Avoid inflated claims unless backed by a project artifact.

## Proposed Information Architecture

### Homepage

1. Hero
   - Name: Tezaswi Raj
   - Role line: Full-stack engineer for ERP platforms, design systems, and AI developer tooling
   - Short proof paragraph with project categories
   - Primary CTA: View Work
   - Secondary CTA: Download Resume / Contact
   - Small credibility strip: Java, Spring Boot, React, Next.js, TypeScript, PostgreSQL, MCP, Docker, Kafka/Redpanda

2. Featured Work
   - 3 hero case-study cards:
     - School ERP
     - Core React Design System
     - MCP Postman Runner or Jira MCP Server
   - Each card includes problem, role, stack, highlights, and link to details.

3. Systems Built
   - Dense but readable capability grid:
     - Multi-tenant ERP architecture
     - Design systems and component libraries
     - AI/MCP developer tools
     - Deployment and infrastructure automation
     - Financial/ledger workflows
     - API contracts and testing

4. Case Studies Preview
   - Cards for Tuition ERP, Tuition ERP Frontend, Resume ATS Builder, Jira MCP, MCP Postman Runner.
   - Filter chips by category: Backend, Frontend, Platform, AI Tools, ERP.

5. Engineering Principles
   - Short statements grounded in existing projects:
     - Tenant safety and clear service boundaries
     - Design token governance
     - Typed contracts and validation
     - Automation that shortens feedback loops
     - Accessibility and performance as product quality

6. About
   - Human paragraph with the throughline: building tools and systems that reduce operational friction.
   - Optional timeline of major project areas.

7. Contact
   - Email / GitHub / LinkedIn placeholders to confirm.
   - Resume PDF link.

### Project Detail Pages

Each project page should follow a consistent case-study model:

1. Summary
2. Problem
3. Role and ownership
4. Architecture / stack
5. Key decisions
6. Impact or outcome
7. Screenshots / diagrams / code references where appropriate
8. Links to source, docs, package, or live demo

## Visual Direction

Recommended aesthetic:

- Sophisticated technical editorial, not a marketing landing page.
- Light-first interface with strong typography, crisp cards, meaningful accent colors, and restrained motion.
- Use real project visuals where available: architecture diagrams, UI screenshots, package/tool previews, API snippets, terminal output-style cards.
- Avoid one-color theme dominance. Use a neutral base with measured accents for project categories.
- Keep cards at small radii and avoid nesting card-heavy sections.

Potential motifs:

- System maps, API routes, package graph, terminal panels, deployment pipeline strips.
- Project cards that feel like technical dossiers rather than generic thumbnails.

## Technical Implementation Recommendation

Because the portfolio repo is empty, use a modern static-first frontend stack:

- Next.js App Router with TypeScript, static generation, and metadata API.
- Tailwind CSS for layout speed, with a local design-token style scale defined conservatively.
- MDX or structured TypeScript data for project content.
- `lucide-react` for icons.
- Optional `framer-motion` only for subtle section reveals, disabled/reduced for `prefers-reduced-motion`.
- `next/image` for optimized visuals.
- ESLint and TypeScript strict mode.

If the goal is maximum simplicity and static hosting portability, Vite + React can also work. Next.js is preferred for richer metadata, project detail routing, and image handling.

## Data Model Draft

Use structured project content rather than hardcoding each card directly in JSX.

```ts
export type ProjectCategory = "backend" | "frontend" | "platform" | "ai-tools" | "erp";

export interface PortfolioProject {
  readonly slug: string;
  readonly title: string;
  readonly subtitle: string;
  readonly category: readonly ProjectCategory[];
  readonly status: "flagship" | "featured" | "supporting";
  readonly stack: readonly string[];
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly links: readonly {
    readonly label: string;
    readonly href: string;
  }[];
}
```

## Implementation Phases

### Phase 1: Foundation

- Scaffold the portfolio app.
- Add TypeScript, linting, formatting, and base app structure.
- Set metadata, resume asset link, favicon, and app shell.
- Create structured project data from workspace findings.

### Phase 2: Homepage

- Build hero, navigation, featured project section, capability grid, about section, and contact footer.
- Add responsive layout for mobile and desktop.
- Add accessible focus states and reduced-motion handling.

### Phase 3: Case Studies

- Add dynamic project detail pages.
- Write detailed case studies for School ERP, Core React, Tuition ERP, Jira MCP, and MCP Postman Runner.
- Add architecture visuals or lightweight diagram components.

### Phase 4: Enrichment

- Add screenshots or generated visual summaries for each project.
- Add downloadable resume CTA.
- Add SEO/Open Graph metadata.
- Add structured data if useful.

### Phase 5: Verification

- Run lint/typecheck/build.
- Run Lighthouse or Playwright smoke checks if browser tooling is available.
- Verify keyboard navigation, responsive layout, text overflow, and image loading.

## Content Gaps To Confirm

Before implementation, confirm or provide:

- Preferred display name: Tezaswi Raj, Tezaswi R, or another exact spelling.
- Current title: Full-stack Engineer, Software Engineer, Backend Engineer, Frontend Architect, or another positioning.
- Email, GitHub, LinkedIn, X/Twitter, npm profile, personal domain if any.
- Which projects are public and safe to link.
- Whether to include live demos for tuition/school ERP or keep them as private case studies.
- Whether the resume PDF filename should be renamed to a clean public asset name.
- Any personal photo/avatar preference.
- Any measurable outcomes: npm downloads, GitHub stars, deployment URLs, user counts, client outcomes, performance numbers.

## Immediate Next Step

Review this plan, fill the content gaps, then proceed with Phase 1. If no changes are requested, implement the portfolio as a Next.js static-first site inside the `portfolio` repository.
