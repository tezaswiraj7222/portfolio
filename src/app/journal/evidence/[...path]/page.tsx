import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MarkdownDocument } from "@/components/markdown-document";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { journalEntries } from "@/data/journal";

interface EvidencePageProps {
  readonly params: Promise<{
    readonly path: readonly string[];
  }>;
}

const evidenceRoutePrefix = "/journal/evidence/";
const docsRoot = path.join(/*turbopackIgnore: true*/ process.cwd(), "docs");
const allowedEvidencePaths = new Set(
  journalEntries.flatMap((entry) =>
    entry.sourceDocuments.map((source) => decodeURIComponent(source.href.replace(evidenceRoutePrefix, ""))),
  ),
);

export const dynamicParams = false;

function getEvidenceFilePath(segments: readonly string[]): string | undefined {
  const relativePath = segments.join("/");

  if (!allowedEvidencePaths.has(relativePath)) {
    return undefined;
  }

  if (segments.some((segment) => segment.includes("..") || segment.includes("\\") || segment.includes("/"))) {
    return undefined;
  }

  const filePath = path.normalize(path.join(docsRoot, ...segments));

  if (!filePath.startsWith(docsRoot) || !filePath.endsWith(".md")) {
    return undefined;
  }

  return filePath;
}

function titleFromMarkdown(content: string, fallback: string): string {
  const firstHeading = content.split("\n").find((line) => line.startsWith("# "));
  return firstHeading?.replace(/^#\s+/, "").trim() || fallback;
}

function labelFromSegments(segments: readonly string[]): string {
  const fileName = segments.at(-1)?.replace(/\.md$/, "") ?? "evidence";
  return fileName
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function generateStaticParams() {
  return Array.from(allowedEvidencePaths).map((evidencePath) => ({ path: evidencePath.split("/") }));
}

export async function generateMetadata({ params }: EvidencePageProps): Promise<Metadata> {
  const { path: pathSegments } = await params;
  const filePath = getEvidenceFilePath(pathSegments);

  if (!filePath || !existsSync(filePath)) {
    return { title: "Evidence document not found" };
  }

  const content = await readFile(filePath, "utf8");
  const title = titleFromMarkdown(content, labelFromSegments(pathSegments));

  return {
    title: `${title} | Evidence Document`,
    description: `Portfolio evidence document: ${title}`,
  };
}

export default async function EvidencePage({ params }: EvidencePageProps) {
  const { path: pathSegments } = await params;
  const filePath = getEvidenceFilePath(pathSegments);

  if (!filePath || !existsSync(filePath)) {
    notFound();
  }

  const content = await readFile(filePath, "utf8");
  const title = titleFromMarkdown(content, labelFromSegments(pathSegments));

  return (
    <>
      <SiteHeader />
      <main>
        <section className="evidence-hero section-shell">
          <Link className="back-link" href="/journal">
            <ArrowLeft aria-hidden="true" size={16} />
            Back to journal
          </Link>
          <p className="eyebrow">Evidence Document</p>
          <h1>{title}</h1>
          <p>
            A portfolio-local source document rendered in the same reading experience as the engineering journal.
          </p>
        </section>

        <section className="section-shell evidence-reading-shell">
          <MarkdownDocument content={content} />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
