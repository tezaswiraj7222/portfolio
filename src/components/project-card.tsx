import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { PortfolioProject } from "@/data/projects";
import { ProjectVisual } from "./project-visual";

interface ProjectCardProps {
  readonly project: PortfolioProject;
  readonly featured?: boolean;
}

export function ProjectCard({ project, featured = false }: ProjectCardProps) {
  const Icon = project.icon;

  return (
    <article className={featured ? "project-card project-card-featured" : "project-card"}>
      <ProjectVisual project={project} compact={!featured} />

      <div className="project-card-body">
        <div className="project-card-kicker">
          <span className="project-icon" aria-hidden="true">
            <Icon size={18} />
          </span>
          <span>{project.eyebrow}</span>
        </div>

        <div>
          <h3>{project.title}</h3>
          <p>{project.subtitle}</p>
        </div>

        <ul className="highlight-list">
          {project.highlights.slice(0, featured ? 3 : 2).map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>

        <div className="project-card-footer">
          <Link className="text-link" href={`/projects/${project.slug}`}>
            Case study
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
          {project.links[0] ? (
            <a className="text-link text-link-muted" href={project.links[0].href} target="_blank" rel="noreferrer">
              {project.links[0].label}
              <ExternalLink aria-hidden="true" size={15} />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}