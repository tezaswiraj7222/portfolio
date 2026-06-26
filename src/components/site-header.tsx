import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, Code2, FileDown } from "lucide-react";
import { contactLinks } from "@/data/contact";
import { resumeHref } from "@/data/projects";
import { ThemeToggle } from "./theme-toggle";

const navItems = [
  { label: "Work", href: "/#work" },
  { label: "Systems", href: "/#systems" },
  { label: "Journal", href: "/#journal" },
  { label: "Principles", href: "/#principles" },
  { label: "Contact", href: "/#contact" },
] as const;

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="Tezaswi Raj home">
        <span className="brand-mark">TR</span>
        <span>Tezaswi Raj</span>
      </Link>

      <nav className="site-nav" aria-label="Primary navigation">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="header-actions">
        <ThemeToggle />
        <a className="icon-link" href="https://github.com/tezaswiraj7222" target="_blank" rel="noreferrer" aria-label="Open GitHub profile">
          <Code2 aria-hidden="true" size={18} />
        </a>
        <a className="icon-link" href={contactLinks.linkedin} target="_blank" rel="noreferrer" aria-label="Open LinkedIn profile">
          <BriefcaseBusiness aria-hidden="true" size={18} />
        </a>
        <a className="button button-compact button-muted" href={resumeHref} target="_blank" rel="noreferrer">
          <FileDown aria-hidden="true" size={16} />
          Resume
        </a>
        <Link className="button button-compact button-primary" href="/#contact">
          Contact
          <ArrowUpRight aria-hidden="true" size={16} />
        </Link>
      </div>
    </header>
  );
}