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
            <p>Read the story first, then verify it through polished local evidence docs and public product links.</p>
            <div className="journal-link-list">
              {entry.sourceLinks.map((link) => {
                const isExternal = link.href.startsWith("http");

                return (
                  <a key={link.href} href={link.href} target={isExternal ? "_blank" : undefined} rel={isExternal ? "noreferrer" : undefined}>
                    {link.label}
                    <ArrowUpRight aria-hidden="true" size={15} />
                  </a>
                );
              })}
            </div>
          </aside>
        </section>

        <section className="section-shell journal-reading-layout">
          <article className="journal-article">
            {entry.articleSections.map((section) => (
              <div
                key={section.title}
                className={section.variant === "lesson" ? "article-section lesson-callout" : "article-section"}
              >
                <p className="eyebrow">{section.eyebrow}</p>
                <h2>{section.title}</h2>
                <p>{section.body}</p>

                {section.flow ? (
                  <div className="story-flow" aria-label={`${section.title} flow`}>
                    {section.flow.map((step) => (
                      <span key={step}>{step}</span>
                    ))}
                  </div>
                ) : null}

                {section.showDecisions ? (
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
                ) : null}

                {section.proofs ? (
                  <ul className="check-list journal-proof-list">
                    {section.proofs.map((proof) => (
                      <li key={proof}>
                        <CheckCircle2 aria-hidden="true" size={18} />
                        {proof}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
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
                  <SourceDocCard key={source.href} source={source} />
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