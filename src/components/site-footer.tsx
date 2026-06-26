import Link from "next/link";
import { BookOpen, BriefcaseBusiness, Code2, Mail, Package, Phone, School, SquareArrowOutUpRight } from "lucide-react";
import { contactDetails, contactLinks } from "@/data/contact";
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
        <div className="footer-contact-actions" aria-label="Direct contact options">
          <a className="button button-primary" href={contactLinks.email}>
            <Mail aria-hidden="true" size={17} />
            Email Tezaswi
          </a>
          <a className="button button-muted footer-button-muted" href={contactLinks.linkedin} target="_blank" rel="noreferrer">
            <BriefcaseBusiness aria-hidden="true" size={17} />
            LinkedIn
          </a>
        </div>
      </div>

      <div className="footer-link-groups">
        <div className="contact-group">
          <p className="contact-group-title">Reach me</p>
          <div className="contact-grid" aria-label="Direct contact links">
            <a href={contactLinks.email}>
              <Mail aria-hidden="true" />
              <span>
                <strong>Email</strong>
                <small>{contactDetails.email}</small>
              </span>
              <SquareArrowOutUpRight aria-hidden="true" />
            </a>
            <a href={contactLinks.phone}>
              <Phone aria-hidden="true" />
              <span>
                <strong>Phone</strong>
                <small>{contactDetails.phoneDisplay}</small>
              </span>
              <SquareArrowOutUpRight aria-hidden="true" />
            </a>
            <a href={contactLinks.linkedin} target="_blank" rel="noreferrer">
              <BriefcaseBusiness aria-hidden="true" />
              <span>
                <strong>LinkedIn</strong>
                <small>tezaswi-raj-profile</small>
              </span>
              <SquareArrowOutUpRight aria-hidden="true" />
            </a>
            <a href={contactLinks.github} target="_blank" rel="noreferrer">
              <Code2 aria-hidden="true" />
              <span>
                <strong>GitHub</strong>
                <small>tezaswiraj7222</small>
              </span>
              <SquareArrowOutUpRight aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="contact-group">
          <p className="contact-group-title">Proof</p>
          <div className="contact-grid" aria-label="Project and proof links">
            <Link href="/journal">
              <BookOpen aria-hidden="true" />
              <span>
                <strong>Engineering Journal</strong>
                <small>Build stories and decisions</small>
              </span>
              <SquareArrowOutUpRight aria-hidden="true" />
            </Link>
            <a href="https://www.npmjs.com/package/mcp-postman-runner" target="_blank" rel="noreferrer">
              <Package aria-hidden="true" />
              <span>
                <strong>MCP Postman Runner</strong>
                <small>npm package</small>
              </span>
              <SquareArrowOutUpRight aria-hidden="true" />
            </a>
            <a href="https://www.npmjs.com/package/mcp-jira-cloud" target="_blank" rel="noreferrer">
              <Package aria-hidden="true" />
              <span>
                <strong>Jira MCP Server</strong>
                <small>npm package</small>
              </span>
              <SquareArrowOutUpRight aria-hidden="true" />
            </a>
            <a href="https://school.edusyn.online" target="_blank" rel="noreferrer">
              <School aria-hidden="true" />
              <span>
                <strong>School ERP</strong>
                <small>Live product</small>
              </span>
              <SquareArrowOutUpRight aria-hidden="true" />
            </a>
            <a href={resumeHref} target="_blank" rel="noreferrer">
              <Mail aria-hidden="true" />
              <span>
                <strong>Resume</strong>
                <small>PDF profile</small>
              </span>
              <SquareArrowOutUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}