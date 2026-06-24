import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { SourceDocCard } from "@/components/source-doc-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getJournalEntry, journalEntries } from "@/data/journal";

interface JournalArticleProps {
  readonly params: Promise<{
    readonly slug: string;
  }>;
}

export function generateStaticParams() {
  return journalEntries.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: JournalArticleProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getJournalEntry(slug);

  if (!entry) {
    return { title: "Journal entry not found" };
  }

  return {
    title: entry.title,
    description: entry.seoTitle,
    openGraph: {
      title: `${entry.title} | Engineering Journal`,
      description: entry.subtitle,
    },
  };
}

export default async function JournalArticlePage({ params }: JournalArticleProps) {
  const { slug } = await params;
  const entry = getJournalEntry(slug);

  if (!entry) {
    notFound();
  }

  const Icon = entry.icon;

  return (
    <>
      <SiteHeader />
      <main>
        <section className="journal-article-hero section-shell">
          <div>
            <Link className="back-link" href="/journal">
              <ArrowLeft aria-hidden="true" size={16} />
              Back to journal
            </Link>
            <p className="eyebrow">{entry.projectTitle}</p>
            <h1>{entry.title}</h1>
            <p>{entry.subtitle}</p>
            <div className="journal-meta-row" aria-label="Article metadata">
              <span>{entry.readTime}</span>
              <span>{entry.depth}</span>
              {entry.themes.slice(0, 3).map((theme) => (
                <span key={theme}>{theme}</span>
              ))}
            </div>
          </div>
          <aside className="journal-evidence-card" aria-label="Evidence links">
            <span className="project-icon project-icon-large" aria-hidden="true">
              <Icon size={22} />
            </span>
            <h2>Evidence rail</h2>
            <p>Read the story first, then verify it through the public package, repository, and source docs.</p>
            <div className="journal-link-list">
              {entry.sourceLinks.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                  {link.label}
                  <ArrowUpRight aria-hidden="true" size={15} />
                </a>
              ))}
            </div>
          </aside>
        </section>

        <section className="section-shell journal-reading-layout">
          <article className="journal-article">
            <div className="article-section">
              <p className="eyebrow">The gap</p>
              <h2>Agents could plan API tests, but they still needed proof.</h2>
              <p>
                The useful workflow was clear: start from a Jira ticket, derive test cases, create a Postman folder, run the folder, inspect assertion results, and bring the evidence back to the ticket. The missing piece was not another way to create requests. It was a deterministic execution engine that an assistant could call and understand.
              </p>
              <div className="story-flow" aria-label="Desired workflow">
                <span>Jira ticket</span>
                <span>Test cases</span>
                <span>Postman folder</span>
                <span>run_folder</span>
                <span>Assertions</span>
                <span>Comment</span>
              </div>
            </div>

            <div className="article-section">
              <p className="eyebrow">The turning point</p>
              <h2>The Postman API was not the runner.</h2>
              <p>
                The Postman connector could manage collection data, but the assistant still needed to execute the folder and receive structured results. Newman was powerful, but pulling in the full runtime would make this small MCP tool heavier than the problem demanded. The better move was to implement the narrow runtime slice the workflow actually needed.
              </p>
            </div>

            <div className="article-section">
              <p className="eyebrow">Architecture move</p>
              <h2>A pure engine made the tool testable.</h2>
              <p>
                The core decision was to split the execution engine from the MCP transport. The engine resolves variables, runs pre-request scripts, performs requests, evaluates `pm.test` assertions, and returns a summary. The MCP layer only registers tools and shapes inputs and outputs.
              </p>
              <div className="decision-grid">
                {entry.decisions.map((decision) => (
                  <article key={decision.title} className="decision-card">
                    <h3>{decision.title}</h3>
                    <dl>
                      <dt>Why</dt>
                      <dd>{decision.why}</dd>
                      <dt>Tradeoff</dt>
                      <dd>{decision.tradeoff}</dd>
                      <dt>Outcome</dt>
                      <dd>{decision.outcome}</dd>
                    </dl>
                  </article>
                ))}
              </div>
            </div>

            <div className="article-section">
              <p className="eyebrow">Trust model</p>
              <h2>Credential-less does not mean risk-free.</h2>
              <p>
                The runner does not persist Postman, Jira, or target-API secrets. Collection and environment JSON arrive with each call, variables stay in memory for a single run, and response bodies are truncated before they return to the caller. But Postman scripts still execute in the server process, so the security model has to say the uncomfortable part clearly: only run collections you trust.
              </p>
            </div>

            <div className="article-section">
              <p className="eyebrow">Release proof</p>
              <h2>The public package needed more than working code.</h2>
              <p>
                The release path added repository metadata, semantic-release, published-file boundaries, a changelog, npm packaging, and a cleanup pass that removed project-specific references. That cleanup matters because a tool only becomes reusable when the examples and tests are no longer tied to the original context that created it.
              </p>
              <ul className="check-list journal-proof-list">
                <li>
                  <CheckCircle2 aria-hidden="true" size={18} />
                  Tests exercise real tool handlers with mocked `fetch`.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" size={18} />
                  `semantic-release` versions the package from Conventional Commits.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" size={18} />
                  The package ships bundled output and public docs, not raw source internals.
                </li>
              </ul>
            </div>

            <div className="article-section lesson-callout">
              <p className="eyebrow">What I learned</p>
              <h2>Small tools become trustworthy when their boundaries are explicit.</h2>
              <p>
                The strongest part of this project is not that it runs a Postman folder. It is that the tool says what it does, what it intentionally refuses to become, where secrets live, where scripts run, and what proof comes back to the assistant. That clarity is what turns a local utility into reusable engineering infrastructure.
              </p>
            </div>
          </article>

          <aside className="journal-side-rail">
            <div className="side-panel">
              <h2>Journey</h2>
              <ol className="journey-timeline">
                {entry.milestones.map((milestone) => (
                  <li key={milestone.label}>
                    <span>{milestone.label}</span>
                    <strong>{milestone.title}</strong>
                    <p>{milestone.description}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="side-panel">
              <h2>Source docs</h2>
              <div className="source-doc-list">
                {entry.sourceDocuments.map((source) => (
                  <SourceDocCard key={source.path} source={source} />
                ))}
              </div>
            </div>
          </aside>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}