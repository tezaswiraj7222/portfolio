import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { ProjectVisual } from "@/components/project-visual";
import { SourceDocCard } from "@/components/source-doc-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getJournalEntriesForProject } from "@/data/journal";
import { getProject, projects } from "@/data/projects";

interface ProjectPageProps {
  readonly params: Promise<{
    readonly slug: string;
  }>;
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    return { title: "Project not found" };
  }

  return {
    title: project.title,
    description: project.subtitle,
    openGraph: {
      title: `${project.title} | Tezaswi Raj`,
      description: project.subtitle,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    notFound();
  }

  const Icon = project.icon;
  const projectJournalEntries = getJournalEntriesForProject(project.slug);

  return (
    <>
      <SiteHeader />
      <main>
        <section className="project-hero section-shell">
          <div className="project-hero-copy">
            <Link className="back-link" href="/">
              <ArrowLeft aria-hidden="true" size={16} />
              Back to home
            </Link>
            <p className="eyebrow">{project.eyebrow}</p>
            <h1>{project.title}</h1>
            <p>{project.subtitle}</p>
            <div className="project-meta-row">
              {project.categories.map((category) => (
                <span key={category}>{category}</span>
              ))}
            </div>
            <div className="project-links-row">
              {project.links.map((link) => (
                <a key={link.href} className="button button-muted" href={link.href} target="_blank" rel="noreferrer">
                  {link.label}
                  <ArrowUpRight aria-hidden="true" size={16} />
                </a>
              ))}
            </div>
          </div>
          <ProjectVisual project={project} />
        </section>

        <section className="section-shell case-study-grid">
          <article className="case-study-main">
            <div className="case-study-section">
              <span className="project-icon project-icon-large" aria-hidden="true">
                <Icon size={22} />
              </span>
              <h2>Summary</h2>
              <p>{project.summary}</p>
            </div>

            <div className="case-study-section">
              <h2>Problem</h2>
              <p>{project.problem}</p>
            </div>

            <div className="case-study-section">
              <h2>Role</h2>
              <p>{project.role}</p>
            </div>

            <div className="case-study-section">
              <h2>Key decisions</h2>
              <ul className="check-list">
                {project.decisions.map((decision) => (
                  <li key={decision}>
                    <CheckCircle2 aria-hidden="true" size={18} />
                    {decision}
                  </li>
                ))}
              </ul>
            </div>

            {projectJournalEntries.length > 0 ? (
              <div className="case-study-section research-docs-section">
                <p className="eyebrow">Research & Docs</p>
                <h2>Deeper build notes</h2>
                <p>
                  This project has a curated journal layer that turns the source docs into a readable engineering story, then links back to the public evidence.
                </p>
                <div className="research-docs-grid">
                  {projectJournalEntries.map((entry) => (
                    <article key={entry.slug} className="research-story-card">
                      <h3>{entry.title}</h3>
                      <p>{entry.summary}</p>
                      <Link className="text-link" href={`/journal/${entry.slug}`}>
                        Read journal
                        <ArrowUpRight aria-hidden="true" size={16} />
                      </Link>
                    </article>
                  ))}
                  {projectJournalEntries[0]?.sourceDocuments.slice(0, 3).map((source) => (
                    <SourceDocCard key={source.path} source={source} />
                  ))}
                </div>
              </div>
            ) : null}
          </article>

          <aside className="case-study-side">
            <div className="side-panel">
              <h2>Stack</h2>
              <div className="tag-cloud">
                {project.stack.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>

            <div className="side-panel">
              <h2>Signals</h2>
              <div className="metric-list">
                {project.metrics.map((metric) => (
                  <div key={metric.label}>
                    <strong>{metric.value}</strong>
                    <span>{metric.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="side-panel">
              <h2>Highlights</h2>
              <ul className="compact-list">
                {project.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </div>
          </aside>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}