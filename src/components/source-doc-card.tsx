import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import type { SourceDocument } from "@/data/journal";

interface SourceDocCardProps {
  readonly source: SourceDocument;
}

export function SourceDocCard({ source }: SourceDocCardProps) {
  return (
    <Link className="source-doc-card" href={source.href}>
      <span className="source-doc-icon" aria-hidden="true">
        <FileText size={18} />
      </span>
      <span>
        <strong>{source.title}</strong>
        <small>{source.type}</small>
        <span>{source.role}</span>
      </span>
      <ArrowUpRight aria-hidden="true" size={16} />
    </Link>
  );
}