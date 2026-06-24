import { BookOpenCheck, GitBranch, LockKeyhole, PackageCheck, Route, type LucideIcon } from "lucide-react";

export type JournalTheme = "AI Tooling" | "Architecture" | "Security" | "Release" | "Lessons";
export type SourceDocType = "Product promise" | "Architecture" | "Security" | "Maintainer workflow" | "Release" | "Timeline";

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
  readonly sourceLinks: readonly {
    readonly label: string;
    readonly href: string;
  }[];
}

const repoBase = "https://github.com/tezaswiraj7222/mcp-postman-runner/blob/master";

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
        href: `${repoBase}/README.md`,
      },
      {
        title: "ARCHITECTURE.md",
        path: "ARCHITECTURE.md",
        type: "Architecture",
        role: "Documents the stateless engine, request lifecycle, sandbox subset, and design decisions.",
        href: `${repoBase}/ARCHITECTURE.md`,
      },
      {
        title: "SECURITY.md",
        path: "SECURITY.md",
        type: "Security",
        role: "Defines the credential-less trust boundary and the risk of executing collection scripts.",
        href: `${repoBase}/SECURITY.md`,
      },
      {
        title: "CONTRIBUTING.md",
        path: "CONTRIBUTING.md",
        type: "Maintainer workflow",
        role: "Shows the test, TypeScript, tool-registration, and conventional-commit workflow.",
        href: `${repoBase}/CONTRIBUTING.md`,
      },
      {
        title: "docs/PUBLISHING.md",
        path: "docs/PUBLISHING.md",
        type: "Release",
        role: "Captures npm publishing, semantic-release, tarball contents, and fallback release steps.",
        href: `${repoBase}/docs/PUBLISHING.md`,
      },
      {
        title: "CHANGELOG.md",
        path: "CHANGELOG.md",
        type: "Timeline",
        role: "Records the first release and the cleanup that made the examples generic for public use.",
        href: `${repoBase}/CHANGELOG.md`,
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
    sourceLinks: [
      { label: "npm package", href: "https://www.npmjs.com/package/mcp-postman-runner" },
      { label: "GitHub repo", href: "https://github.com/tezaswiraj7222/mcp-postman-runner" },
    ],
  },
] as const satisfies readonly JournalEntry[];

export const journalThemes = ["All", "Architecture", "Security", "Release", "AI Tooling", "Lessons"] as const;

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
    description: "Links to npm, GitHub, changelogs, and canonical source docs for verification.",
    icon: PackageCheck,
  },
] as const;