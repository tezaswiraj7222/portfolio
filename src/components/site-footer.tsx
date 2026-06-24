import Link from "next/link";
import { BookOpen, Code2, Mail, Package, School, SquareArrowOutUpRight } from "lucide-react";
import { resumeHref } from "@/data/projects";

export function SiteFooter() {
  return (
    <footer id="contact" className="site-footer">
      <div>
        <p className="eyebrow">Contact</p>
        <h2>Let us build something operationally useful.</h2>
        <p>
          I am open to full-stack engineering, backend architecture, design-system, and AI tooling work around serious product systems.
        </p>
      </div>

      <div className="contact-grid" aria-label="Contact and project links">
        <Link href="/journal">
          <BookOpen aria-hidden="true" />
          Engineering Journal
          <SquareArrowOutUpRight aria-hidden="true" />
        </Link>
        <a href="https://github.com/tezaswiraj7222" target="_blank" rel="noreferrer">
          <Code2 aria-hidden="true" />
          GitHub
          <SquareArrowOutUpRight aria-hidden="true" />
        </a>
        <a href="https://www.npmjs.com/package/mcp-postman-runner" target="_blank" rel="noreferrer">
          <Package aria-hidden="true" />
          MCP Postman Runner
          <SquareArrowOutUpRight aria-hidden="true" />
        </a>
        <a href="https://www.npmjs.com/package/mcp-jira-cloud" target="_blank" rel="noreferrer">
          <Package aria-hidden="true" />
          Jira MCP Server
          <SquareArrowOutUpRight aria-hidden="true" />
        </a>
        <a href="https://school.edusyn.online" target="_blank" rel="noreferrer">
          <School aria-hidden="true" />
          School ERP
          <SquareArrowOutUpRight aria-hidden="true" />
        </a>
        <a href={resumeHref} target="_blank" rel="noreferrer">
          <Mail aria-hidden="true" />
          Resume
          <SquareArrowOutUpRight aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}