import Link from "next/link";
import { ArrowRight, CheckCircle2, ExternalLink, Sparkles } from "lucide-react";
import { JournalCard } from "@/components/journal-card";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { journalEntries } from "@/data/journal";
import { capabilityGroups, featuredProjects, flagshipProjects, principles, projects, resumeHref } from "@/data/projects";

const credibility = ["Java 21", "Spring Boot", "React", "Next.js", "TypeScript", "PostgreSQL", "MCP", "Docker", "Keycloak"] as const;

export default function Home() {
  const featuredJournalEntry = journalEntries[0];

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero section-shell">
          <div className="hero-content">
            <p className="eyebrow">Full-stack engineer</p>
            <h1>Building ERP platforms, design systems, and AI developer tools.</h1>
            <p className="hero-copy">
              I am Tezaswi Raj. I design and ship production-oriented systems across tenant-safe backend architecture, React platform foundations, and MCP automation that makes engineering workflows sharper.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#work">
                View work
                <ArrowRight aria-hidden="true" size={18} />
              </a>
              <a className="button button-muted" href={resumeHref} target="_blank" rel="noreferrer">
                Download resume
                <ExternalLink aria-hidden="true" size={17} />
              </a>
            </div>
            <div className="credibility-strip" aria-label="Core technologies">
              {credibility.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>

          <aside className="hero-panel" aria-label="Portfolio highlights">
            <div className="panel-status">
              <span className="status-dot" aria-hidden="true" />
              Portfolio evidence from live products and published packages
            </div>
            <div className="signal-grid">
              <div>
                <strong>10+</strong>
                <span>School ERP services</span>
              </div>
              <div>
                <strong>91</strong>
                <span>Jira MCP tools</span>
              </div>
              <div>
                <strong>3</strong>
                <span>Platform packages</span>
              </div>
              <div>
                <strong>2</strong>
                <span>npm MCP packages</span>
              </div>
            </div>
            <div className="architecture-map" aria-hidden="true">
              <span>Tenant</span>
              <span>Gateway</span>
              <span>Services</span>
              <span>Contracts</span>
              <span>Design Tokens</span>
              <span>MCP Tools</span>
            </div>
          </aside>
        </section>

        <section id="work" className="section-shell section-block">
          <SectionHeading
            eyebrow="Featured work"
            title="Case studies with real architecture behind them."
            description="The strongest projects in this portfolio are not isolated screens. They are systems: services, packages, contracts, release workflows, and product domains."
          />
          <div className="featured-grid">
            {flagshipProjects.map((project) => (
              <ProjectCard key={project.slug} project={project} featured />
            ))}
          </div>
        </section>

        <section id="systems" className="section-shell section-block">
          <SectionHeading
            eyebrow="Systems built"
            title="The throughline is operational software."
            description="From school administration to coaching-center SaaS and assistant-powered QA, the work centers on workflows people repeat every day."
          />
          <div className="capability-grid">
            {capabilityGroups.map((capability) => {
              const Icon = capability.icon;
              return (
                <article key={capability.title} className="capability-card">
                  <Icon aria-hidden="true" size={22} />
                  <h3>{capability.title}</h3>
                  <p>{capability.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section id="journal" className="section-shell section-block journal-home-section">
          <SectionHeading
            eyebrow="Engineering journal"
            title="The build stories behind the polished case studies."
            description="A curated layer for the real research, constraints, architecture decisions, release hardening, and lessons behind selected projects."
          />
          <div className="journal-home-layout">
            <JournalCard entry={featuredJournalEntry} featured />
            <div className="journal-home-copy">
              <p className="eyebrow">Source-backed stories</p>
              <h3>The journal connects polished projects to real engineering pressure.</h3>
              <p>
                Instead of listing repository markdown, the journal turns docs into guided stories: what broke the workflow, what decisions mattered, and where visitors can verify the source evidence.
              </p>
              <Link className="text-link" href="/journal">
                Browse journal
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </div>
          </div>
        </section>

        <section className="section-shell section-block">
          <SectionHeading
            eyebrow="Project index"
            title="A broader map of the workspace."
            description="The portfolio includes flagship systems, open-source MCP packages, frontend platforms, and supporting product experiments."
          />
          <div className="project-index-grid">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
            {projects
              .filter((project) => project.status === "Supporting")
              .map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
          </div>
        </section>

        <section id="principles" className="section-shell section-block principles-section">
          <div>
            <p className="eyebrow">Engineering principles</p>
            <h2>How I choose tradeoffs when the code has to live for years.</h2>
            <p>
              My strongest work sits where product workflow, system boundaries, and developer experience meet. These are the practices I keep carrying across projects.
            </p>
          </div>
          <ul className="principles-list">
            {principles.map((principle) => (
              <li key={principle}>
                <CheckCircle2 aria-hidden="true" size={18} />
                {principle}
              </li>
            ))}
          </ul>
        </section>

        <section className="section-shell section-block about-section">
          <div className="about-card">
            <Sparkles aria-hidden="true" size={22} />
            <p className="eyebrow">About</p>
            <h2>I like building the infrastructure behind calm software.</h2>
            <p>
              The projects here span education ERP, design-system governance, AI assistant integrations, API testing loops, and document automation. The common thread is reducing operational drag: fewer manual handoffs, clearer contracts, safer data boundaries, and interfaces that help users move through repeated work without friction.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}