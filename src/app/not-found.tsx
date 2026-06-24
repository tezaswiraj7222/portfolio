import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <p className="eyebrow">404</p>
      <h1>That project is not in the portfolio.</h1>
      <p>The work index has the current case studies and supporting projects.</p>
      <Link className="button button-primary" href="/">
        <ArrowLeft aria-hidden="true" size={17} />
        Back home
      </Link>
    </main>
  );
}