# Engineering Journal Strategy: MCP Postman Runner

Date: 2026-06-23
Project explored first: `mcp-postman-runner`

## 1. Purpose

The portfolio should not become a dump of repository markdown files. It should become an engineering journal: a curated, narrative, searchable, and visually engaging layer that shows how each project moved from problem, to constraints, to design decisions, to tradeoffs, to release, to lessons learned.

The source repos remain canonical. The portfolio publishes interpretation, story, and selected sanitized excerpts.

This document defines the best model for one project first, using `mcp-postman-runner` as the pilot. Once the pattern is strong, repeat it project by project.

## 2. First Project Exploration: `mcp-postman-runner`

### 2.1 Markdown inventory

| Order | File | Role in the project story | Publish treatment |
| --- | --- | --- | --- |
| 1 | `README.md` | Public product pitch: what it does, why it exists, quick start, tools, result shape, security note. | Summarize and link to GitHub/npm. Pull key problem statement into the journal page. |
| 2 | `ARCHITECTURE.md` | Core technical explanation: stateless design, engine/transport split, request lifecycle, `pm` sandbox, design decisions, build/release shape. | Convert into the main narrative article. This is the strongest story artifact. |
| 3 | `SECURITY.md` | Trust model: credential-less design, in-memory secrets, no request/response logging, arbitrary script execution warning. | Publish as a trust-and-threat-model sidebar, not a full raw page. |
| 4 | `CONTRIBUTING.md` | Maintainer workflow: bug reports, tight feature scope, tests, strict TypeScript, project layout, tool addition rules, conventional commits. | Use as evidence of package maturity and maintainability. |
| 5 | `docs/PUBLISHING.md` | Release system: semantic-release, published files, npm provenance, CI secrets, manual fallback, first-publish checklist. | Convert into a short “release hardening” chapter. Avoid exposing sensitive operational detail beyond public workflow. |
| 6 | `CHANGELOG.md` | Public evolution: initial release, publish workflow, refactor removing project-specific references for generic public use. | Use as timeline material and proof of public cleanup before release. |

### 2.2 Commit/story signals

Recent history reveals a compact but useful journey:

1. `Complete postman runner mcp -- first iteration`
   - The working product existed first: folder execution, MCP server, runtime subset.
2. `feat: configure repository URLs and setup publish workflow with GITHUB_TOKEN`
   - The project moved from local utility to publishable package.
3. `chore(release): 1.0.0`
   - First public release.
4. `refactor: remove all maxxton references and make examples/tests generic`
   - Important narrative moment: the tool was generalized and sanitized from original context.
5. `chore(release): 1.0.1`
   - Public cleanup release.

That makes the story stronger than the docs alone. The journey is not just “I built an MCP server.” It is:

> I hit a gap in an agentic QA workflow, built the missing execution engine, then hardened it into a generic public package with a clear security model and automated release path.

## 3. External Research Findings

### 3.1 Diataxis: organize by reader need

Diataxis separates documentation into tutorials, how-to guides, reference, and explanation. For the portfolio, this matters because visitors are not all looking for the same thing.

Applied model:

| Reader need | Portfolio format | Example for MCP Postman Runner |
| --- | --- | --- |
| Learn the story | Narrative article | “From Jira ticket to executable API evidence” |
| Understand the architecture | Explanation | Engine/transport split, request lifecycle, sandbox model |
| Reuse or install | How-to / source link | npm quick start, MCP config, run folder |
| Verify maturity | Reference/evidence | security model, contributing rules, changelog, release docs |

The portfolio should not force one doc format to do all jobs.

### 3.2 Progressive disclosure: reveal depth intentionally

Information-rich pages become tiring when every detail appears at once. Progressive disclosure suggests showing the core insight first, then letting technical readers drill into details.

Applied model:

- First view: problem, one-line solution, outcome, stack, links.
- Second layer: “The journey” timeline.
- Third layer: architecture diagram and decision cards.
- Fourth layer: source docs, excerpts, tradeoff notes, references.

This prevents the docs from feeling like homework.

### 3.3 Information scent: make every card promise a clear payoff

Users decide what to read based on whether a title, excerpt, image, and label seem worth the effort. Research on information foraging reinforces that readers optimize for value over time.

Applied model:

- Avoid generic cards like “Architecture.md.”
- Use titles with a payoff:
  - Bad: “Architecture”
  - Better: “Why I split the Postman runner engine from the MCP transport”
  - Better: “How the runner preserves auth tokens across a folder without storing credentials”
- Add reading-time and depth labels: `3 min story`, `7 min architecture`, `source doc`.

### 3.4 Technical writing fundamentals

Google’s technical writing guidance emphasizes audience, scope, clear sections, active voice, short paragraphs, front-loaded key points, helpful lists, and consistent terminology.

Applied model:

- Every journal page starts with: “What problem this solved.”
- Every section answers one question.
- Every paragraph focuses on one idea.
- Use active voice: “I split the engine from the MCP layer” instead of “The engine was split.”
- Avoid unexplained acronyms. Define MCP, `pm.test`, and semantic-release at first use.

### 3.5 Peak-end rule: create memorable moments and endings

People remember the strongest moments and the ending. For engineering journal pages, this means each story should include:

- A clear struggle or turning point.
- A decisive design move.
- A strong ending: what changed, what I learned, what I would improve next.

For this project, the likely peak is the realization that Postman APIs can create/hold collections but the agent still needs an execution engine with assertions. The ending is the public release and cleanup into a generic package.

## 4. Recommended Publishing Architecture

### 4.1 Canonical source vs portfolio layer

Use a three-tier model.

#### Tier 1: Source docs in project repos

The original docs remain in their repos. They are the canonical implementation documentation.

Examples:

- `mcp-postman-runner/README.md`
- `mcp-postman-runner/ARCHITECTURE.md`
- `mcp-postman-runner/SECURITY.md`

#### Tier 2: Portfolio manifest

The portfolio stores metadata about source docs, not blind copies.

Suggested future file:

```ts
export interface ResearchSourceDoc {
  readonly id: string;
  readonly projectSlug: string;
  readonly title: string;
  readonly sourcePath: string;
  readonly publicUrl?: string;
  readonly docType: "story" | "architecture" | "security" | "release" | "reference";
  readonly sensitivity: "public" | "sanitize" | "private";
  readonly narrativeRole: "problem" | "decision" | "tradeoff" | "evidence" | "release" | "lesson";
}
```

#### Tier 3: Curated portfolio articles

The portfolio publishes original narrative pages based on the source docs.

Suggested future structure:

```txt
portfolio/
  content/
    journal/
      mcp-postman-runner/
        from-jira-ticket-to-api-evidence.mdx
        engine-transport-split.mdx
        trust-model.mdx
  src/
    data/
      research-sources.ts
      journal.ts
    app/
      journal/
        page.tsx
      journal/[slug]/
        page.tsx
```

### 4.2 Copy or link?

Use this rule:

| Source type | Action |
| --- | --- |
| Public repo README/architecture docs | Link to source and summarize in portfolio. |
| Public docs with strong story value | Quote tiny excerpts if useful, but write a fresh narrative. |
| Private/sensitive docs | Do not link raw. Write sanitized summaries. |
| Operational/security docs | Extract principles and threat model, avoid exposing secrets, infra internals, or attack paths. |
| Stable evergreen lessons | Copy as rewritten MDX essays, not raw repo docs. |

For `mcp-postman-runner`, source docs are public, so the portfolio should link to GitHub and npm. The portfolio article should not duplicate all docs; it should make them easier to understand.

## 5. Narrative Framework

Each project’s engineering journal should follow a repeatable story arc.

### 5.1 The “Problem to Proof” arc

1. **Scene**
   - What work context created the need?
   - Who had the problem?
   - What was painful or slow?

2. **Constraint**
   - What made the problem non-trivial?
   - Security, APIs, runtime limits, compatibility, tenant safety, release risk, package size.

3. **Failed or rejected paths**
   - What obvious solution was not enough?
   - For MCP Postman Runner: relying on Postman connector/API was not enough because it could not run folders and evaluate assertions.

4. **Design move**
   - What architecture decision unlocked the solution?
   - For MCP Postman Runner: pure execution engine decoupled from MCP transport.

5. **Tradeoffs**
   - What was intentionally not built?
   - For MCP Postman Runner: not a full Newman clone, only the common runtime subset.

6. **Proof**
   - Tests, release, npm, docs, security model, changelog.

7. **Learning**
   - What would I reuse next time?
   - What remains as future work?

### 5.2 The emotional layer

The story should include real struggle, but avoid melodrama.

Good struggle prompts:

- “The annoying gap was…”
- “The first solution was tempting, but…”
- “The risk I had to design around was…”
- “The constraint that shaped everything was…”
- “The small decision that made the rest testable was…”
- “The cleanup before public release mattered because…”

For `mcp-postman-runner`, the strongest real struggle is:

> Agents could derive API test cases, but without a deterministic runner they still could not close the loop. The missing piece was not another request creator; it was a small execution engine that could preserve variables, run auth scripts, and return assertion-level evidence.

## 6. UI/UX Direction

### 6.1 Information architecture

Add a top-level `Engineering Journal` section to the portfolio.

Pages:

- `/journal`
  - High-level index grouped by project and theme.
  - Filters: `Architecture`, `Security`, `Release`, `AI Tooling`, `ERP`, `Design System`, `Lessons`.
- `/journal/[slug]`
  - Narrative article page.
  - Links to source docs.
  - Related project and related notes.
- Project detail pages
  - Add a “Research & docs” section with 3 to 5 curated entries.

### 6.2 Reading modes

To avoid boring reads, each article should support three reading depths.

| Mode | UI treatment | Reader payoff |
| --- | --- | --- |
| Skim | Hero summary, timeline, decision cards, metrics | Understand the story in 60 seconds. |
| Read | Full narrative sections | Understand the journey and tradeoffs. |
| Inspect | Source links, diagrams, code/doc excerpts | Verify the details in original docs. |

### 6.3 Visual components

Build reusable components:

- `JourneyTimeline`
  - Commit/release/problem milestones.
- `DecisionCard`
  - Decision, why, tradeoff, outcome.
- `SourceDocCard`
  - Original file, role, sensitivity, public link.
- `ArchitectureFlow`
  - Simple visual flow: Jira ticket -> Postman folder -> run_folder -> assertions -> comment.
- `StruggleSolutionPanel`
  - “The issue” and “The move” side by side.
- `LessonCallout`
  - Short final lesson with a memorable ending.

### 6.4 Typography

Keep the current portfolio tone: technical editorial, not marketing gloss.

Recommendations:

- Use large, tight headings for story title and section titles.
- Use readable body line length: 66 to 78 characters.
- Add strong lead paragraphs.
- Use monospace only for exact commands, file paths, tool names, and API terms.
- Avoid long uninterrupted markdown blocks.

### 6.5 Animation

Animations should support comprehension, not decoration.

Recommended:

- Timeline steps reveal gently as they enter viewport.
- Architecture flow highlights the current step on hover/focus.
- Source document cards expand to show “why this matters.”
- Respect `prefers-reduced-motion`.

Avoid:

- Scroll-jacking.
- Long parallax.
- Decorative motion that competes with reading.
- Animated code blocks that delay access to content.

### 6.6 Navigation and search

Eventually add:

- Sticky article table of contents.
- Project/theme filters.
- “Read next” recommendations.
- Source document links with clear labels.
- Reading time and depth labels.

Search can come later; the first version can use curated filters and strong headings.

## 7. Pilot Content Plan For MCP Postman Runner

### 7.1 Journal index card

Title:

> From Jira ticket to executable API evidence

Subtitle:

> How I turned a gap in agentic API testing into a published MCP runner for Postman folders.

Tags:

- AI Tooling
- API Testing
- MCP
- Architecture
- Release

Reading labels:

- `6 min story`
- `architecture deep dive`
- `public source docs`

### 7.2 Article outline

1. **The gap**
   - Agents could help create API tests, but could not run a folder and return assertion evidence.

2. **The workflow I wanted**
   - Jira ticket -> derive test cases -> create Postman folder -> run folder -> assess responses -> comment results.

3. **Why existing options were not enough**
   - Postman connector/API can create/fetch collections but not provide the focused execution engine needed inside MCP.
   - Newman is powerful, but bringing the whole runtime would increase dependency and trust surface.

4. **The architecture move**
   - Split pure engine from MCP transport.
   - Keep server stateless and credential-less.

5. **The hardest constraint: trusted scripts**
   - Running `pm.test` and pre-request scripts is useful and risky.
   - The security model has to explain this honestly.

6. **The minimal runtime**
   - Variables, pre-request auth, request execution, assertions, result summarization.

7. **Release hardening**
   - Tests, build pipeline, semantic-release, npm package, changelog.

8. **Public cleanup**
   - Remove project-specific references and make examples generic.

9. **What I learned**
   - Small tools become trustworthy when they clearly define what they do not do.

### 7.3 Source document attachments

| Source doc | How it appears in article |
| --- | --- |
| `README.md` | “Product promise” card and npm/source links. |
| `ARCHITECTURE.md` | Main architecture diagram and decision cards. |
| `SECURITY.md` | Trust model callout. |
| `CONTRIBUTING.md` | Maintainer quality signal. |
| `docs/PUBLISHING.md` | Release hardening note. |
| `CHANGELOG.md` | Timeline endpoint. |

## 8. Content Governance

### 8.1 Sensitivity checklist before publishing any doc-derived page

- Does it expose secrets, tokens, private URLs, or internal infrastructure paths?
- Does it name a client/company/context that should remain private?
- Does it expose security weaknesses without mitigation?
- Does it include credentials or exact production config?
- Does it copy too much raw content from a repo instead of summarizing?
- Is the source repo public? If not, should links be removed?

### 8.2 Freshness model

Avoid stale duplication by storing:

- `sourceRepo`
- `sourcePath`
- `sourceCommit` or `lastReviewedAt`
- `publicUrl`
- `reviewStatus`

Example:

```ts
{
  id: "mcp-postman-runner-architecture",
  sourceRepo: "mcp-postman-runner",
  sourcePath: "ARCHITECTURE.md",
  sourceCommit: "9da91fd",
  lastReviewedAt: "2026-06-23",
  reviewStatus: "curated"
}
```

## 9. Self-Critique And Refinement Loop

### 9.1 First-pass weaknesses

1. **Risk: It could become too much content.**
   - Fix: Use progressive disclosure and limit each project page to 3 to 5 curated docs.

2. **Risk: The journal could feel self-indulgent.**
   - Fix: Every story must teach something reusable: a tradeoff, a pattern, a constraint, or a failure avoided.

3. **Risk: Duplicating docs creates maintenance burden.**
   - Fix: Keep repo docs canonical; portfolio articles are curated interpretations with source links and review dates.

4. **Risk: Publishing internal docs may leak sensitive information.**
   - Fix: Apply the sensitivity checklist. Public packages get source links; ERP/internal projects get sanitized summaries.

5. **Risk: Too much animation can hurt reading.**
   - Fix: Use motion only for comprehension. Provide reduced-motion support.

6. **Risk: The story might invent drama that was not real.**
   - Fix: Only use struggle points present in docs, commits, TODOs, issue notes, or code decisions. Mark uncertain details as “likely” until confirmed.

### 9.2 Improved plan after critique

The strongest model is not a generic blog. It is a **case-study evidence system**:

- Project pages remain the main portfolio surface.
- Journal pages become deep evidence attached to projects.
- Source docs remain canonical and linked.
- Each journal page follows the Problem to Proof arc.
- UI gives three depths: skim, read, inspect.
- Every article ends with lessons and next improvements.

### 9.3 Quality rubric for each future journal page

Score each page from 1 to 5 before publishing:

| Dimension | Question |
| --- | --- |
| Clarity | Can a hiring manager understand the problem in 30 seconds? |
| Technical depth | Can a senior engineer see real architecture and tradeoffs? |
| Honesty | Does it include constraints and rejected paths, not only success? |
| Evidence | Does it link to docs, npm, source, commits, screenshots, or releases? |
| Safety | Is sensitive information removed or generalized? |
| UX | Can readers skim, read deeply, and inspect sources without getting lost? |
| Memorability | Is there a strong turning point and a strong ending? |

Do not publish a page scoring below 4 in clarity, safety, or evidence.

## 10. Multi-Angle Assessment

This section stress-tests the plan from the main dimensions that could make or break the experience.

### 10.1 Content strategy

What works:

- The journal is grounded in real docs and commit history.
- It avoids raw markdown dumping.
- It makes each source doc play a role in the story.

Gaps:

- The real “struggle” may be under-documented in project docs. Some struggle may live in chat history, local reasoning, or memory rather than markdown.
- Public docs often describe the final state, not the messy middle.

Enhancement:

- Add a short “builder notes” interview pass for each project after doc exploration:
   - What was the most annoying bug?
   - What did you almost build but avoid?
   - What decision made the project simpler?
   - What did you sanitize before release?
   - What would you redesign now?

### 10.2 Technical architecture

What works:

- A typed manifest keeps source docs discoverable without copying everything.
- MDX or typed content files allow custom visual components inside long-form stories.
- Project pages can embed related journal entries.

Gaps:

- Source links can rot if branches or repo names change.
- Private repos may not have public URLs.
- A manual manifest can become stale.

Enhancement:

- Add `lastReviewedAt`, `sourceCommit`, and `visibility` fields.
- Add a future script that scans workspace markdown and reports new/changed docs, but does not auto-publish them.
- Treat publishing as editorial approval, not sync automation.

### 10.3 UX and navigation

What works:

- Progressive disclosure supports both skimmers and deep technical readers.
- Cards with strong information scent reduce “why should I read this?” friction.
- Project-attached journal entries prevent a disconnected blog feeling.

Gaps:

- Too many filters can become noise.
- Long articles may still feel heavy on mobile.

Enhancement:

- Start with simple filters: `All`, `Architecture`, `Release`, `Security`, `Lessons`.
- Add sticky mini-TOC only on desktop.
- On mobile, use a compact “On this page” disclosure near the top.
- Add “Key takeaway” boxes after each major section.

### 10.4 Visual design

What works:

- Technical editorial style fits the existing portfolio.
- Architecture flows, timelines, and decision cards can make docs more vivid.

Gaps:

- Too much decorative styling could weaken credibility.
- Code-like visuals can become repetitive across projects.

Enhancement:

- Give each project a visual motif based on its domain:
   - MCP tools: pipeline/agent flow.
   - ERP: service map and tenant boundary grid.
   - Design system: token stack and component anatomy.
   - Deployment: release train and health checks.
- Keep the article reading column calm and let visuals live as purposeful evidence blocks.

### 10.5 Typography and readability

What works:

- Current portfolio fonts support technical/editorial tone.
- Large headings and short paragraphs can keep long reads approachable.

Gaps:

- Dense technical text may intimidate non-engineering readers.

Enhancement:

- Add an opening “For non-engineers” summary on deep articles.
- Keep body text around 66 to 78 characters per line.
- Use section summaries and diagrams before dense implementation notes.

### 10.6 Motion and interaction

What works:

- Small reveals can clarify sequence and cause/effect.
- Hover/focus states can show relationships between docs, decisions, and outcomes.

Gaps:

- Motion can distract from reading or harm accessibility.

Enhancement:

- Use CSS transitions first.
- Animate only sequence-oriented components like timelines and architecture steps.
- Respect `prefers-reduced-motion` everywhere.

### 10.7 Accessibility

What works:

- The plan supports semantic article structure, headings, lists, and source links.

Gaps:

- Visual architecture diagrams may become inaccessible if not paired with text.

Enhancement:

- Every diagram gets a text explanation.
- Every icon-only control gets an accessible label.
- All expandable content must be keyboard operable.
- Avoid color-only meaning for doc types and risk levels.

### 10.8 SEO and discoverability

What works:

- Journal pages can rank for specific technical phrases like MCP Postman runner, agentic API testing, tenant-safe ERP architecture, design token governance.

Gaps:

- If titles are too poetic, they lose search clarity.

Enhancement:

- Use paired titles:
   - Human title: “From Jira ticket to executable API evidence”
   - SEO subtitle: “Building an MCP server that runs Postman folders and reports assertion results”
- Add per-article metadata, Open Graph descriptions, and canonical source links.

### 10.9 Credibility and authenticity

What works:

- Source docs, npm links, release notes, and commit references make claims verifiable.

Gaps:

- If every story ends perfectly, it will feel artificial.

Enhancement:

- Include “What I would improve next” in every article.
- Include rejected paths and constraints.
- Separate proven facts from inferred story beats.

## 11. Implementation Roadmap

### Phase 1: Data foundation

- Create `src/data/research-sources.ts`.
- Add source-doc metadata for `mcp-postman-runner` only.
- Add fields for title, project, source path, public URL, type, sensitivity, narrative role, review date, and commit.

### Phase 2: Journal index UI

- Add `/journal` route.
- Render journal cards grouped by project.
- Add simple filters: `All`, `Architecture`, `Security`, `Release`, `Lessons`.
- Link back to related project pages.

### Phase 3: First narrative article

- Add `/journal/from-jira-ticket-to-api-evidence`.
- Write the MCP Postman Runner story using the Problem to Proof arc.
- Add source document cards and external links to npm/GitHub.

### Phase 4: Project integration

- Add “Research & docs” section to `/projects/mcp-postman-runner`.
- Show the flagship article plus source docs.
- Add a small “canonical docs live in the source repo” note.

### Phase 5: UX enhancements

- Add timeline, decision cards, source doc cards, and architecture flow components.
- Add desktop table of contents and mobile disclosure.
- Add reduced-motion-safe transitions.

### Phase 6: Review and publish gate

- Run typecheck, lint, build.
- Browser-check `/journal`, article route, and project route.
- Score the article using the quality rubric.
- Only then repeat the process for the next project.

## 12. Final Recommended Direction

Build the portfolio documentation layer as **Engineering Journal**, not “Docs.”

For each project, perform this sequence:

1. Inventory every `.md` file.
2. Extract headings and natural reading order.
3. Read docs in that order.
4. Review commit history for journey signals.
5. Classify docs by Diataxis type and narrative role.
6. Decide public link vs sanitized summary.
7. Write one flagship journal article per project.
8. Attach 3 to 5 source document cards.
9. Add project page links into the portfolio.
10. Score the article with the quality rubric before implementation.

For `mcp-postman-runner`, the first flagship journal article should be:

> From Jira ticket to executable API evidence

This should become the template for the rest of the portfolio journal system.
