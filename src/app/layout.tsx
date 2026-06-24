import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://tezaswiraj7222.github.io"),
  title: {
    default: "Tezaswi Raj | Full-Stack Engineer",
    template: "%s | Tezaswi Raj",
  },
  description:
    "Portfolio of Tezaswi Raj, a full-stack engineer building ERP platforms, design systems, and AI developer tooling.",
  authors: [{ name: "Tezaswi Raj" }],
  openGraph: {
    title: "Tezaswi Raj | Full-Stack Engineer",
    description:
      "Enterprise ERP platforms, React design systems, and MCP-powered developer automation.",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" data-scroll-behavior="smooth" className={`${inter.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Script id="theme-bootstrap" strategy="beforeInteractive">
          {`(() => { try { const key = "tezaswi-portfolio-theme"; const stored = localStorage.getItem(key); const theme = stored === "dark" || stored === "light" ? stored : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); document.documentElement.dataset.theme = theme; } catch (_) {} })();`}
        </Script>
        {children}
      </body>
    </html>
  );
}