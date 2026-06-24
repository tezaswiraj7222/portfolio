import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JournalCard } from "@/components/journal-card";
import { SectionHeading } from "@/components/section-heading";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { journalEntries, journalThemes, journalValueCards } from "@/data/journal";

export const metadata: Metadata = {
  title: "Engineering Journal",
  description: "Research notes, architecture decisions, tradeoffs, release lessons, and build stories behind Tezaswi Raj's projects.",
};

export default function JournalPage() {
  const featuredEntry = journalEntries[0];

  return (
    <>
      <SiteHeader />
      <main>
        <section className="journal-hero section-shell">
          <div>
            <p className="eyebrow">Engineering Journal</p>
            <h1>Research, decisions, and lessons behind the projects.</h1>
            <p>
              This is the deeper layer of the portfolio: the struggles, constraints, architecture choices, release hardening, and source-backed notes that shaped the work.
            </p>
          </div>
          <div className="journal-filter-row" aria-label="Journal themes">
            {journalThemes.map((theme) => (
              <span key={theme}>{theme}</span>
            ))}
          </div>
        </section>

        <section className="section-shell section-block">
          <SectionHeading
            eyebrow="Featured story"
            title="Start with the first public tooling story."
            description="The journal starts with one project at a time. MCP Postman Runner is the pilot because the docs, npm package, architecture, security model, and release path are public and verifiable."
          />
          <div className="journal-feature-layout">
            <JournalCard entry={featuredEntry} featured />
            <div className="journal-value-grid">
              {journalValueCards.map((card) => {
                const Icon = card.icon;
                return (
                  <article key={card.title} className="journal-value-card">
                    <Icon aria-hidden="true" size={20} />
                    <h3>{card.title}</h3>
                    <p>{card.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section-shell section-block">
          <SectionHeading
            eyebrow="By project"
            title="A curated map, not a raw docs folder."
            description="Every future project will get a small set of source-backed entries: story, architecture, security or operations, release notes, and lessons."
          />
          <div className="journal-project-row">
            <div>
              <h3>MCP Postman Runner</h3>
              <p>Agentic API testing, Postman folder execution, assertion evidence, MCP transport, npm release.</p>
            </div>
            <Link className="text-link" href={`/journal/${featuredEntry.slug}`}>
              Read the pilot story
              <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}