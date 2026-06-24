import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { JournalEntry } from "@/data/journal";

interface JournalCardProps {
  readonly entry: JournalEntry;
  readonly featured?: boolean;
}

export function JournalCard({ entry, featured = false }: JournalCardProps) {
  const Icon = entry.icon;

  return (
    <article className={featured ? "journal-card journal-card-featured" : "journal-card"}>
      <div className="journal-card-topline">
        <span className="project-icon" aria-hidden="true">
          <Icon size={18} />
        </span>
        <span>{entry.projectTitle}</span>
      </div>
      <div>
        <h3>{entry.title}</h3>
        <p>{entry.subtitle}</p>
      </div>
      <div className="journal-meta-row" aria-label="Journal metadata">
        <span>{entry.readTime}</span>
        <span>{entry.depth}</span>
        <span>source-backed</span>
      </div>
      <Link className="text-link" href={`/journal/${entry.slug}`}>
        Read journal
        <ArrowRight aria-hidden="true" size={16} />
      </Link>
    </article>
  );
}