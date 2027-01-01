import Navigation from "./nav";

import Link from "next/link";
import "./globals.css";
import "./theme.css";
import { WebsiteStructuredData } from "./seo-schema";
import { siteUrl } from "../lib/metadata";

const githubBase = "https://github.com/SamoTech/RepoSource-Registry/blob/main/";
const githubRepo = "https://github.com/SamoTech/RepoSource-Registry";
const sponsorUrl = "https://github.com/sponsors/SamoTech";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "RepoSource Registry — Open GitHub Repository Discovery Data",
    template: "%s · RepoSource Registry",
  },
  description:
    "Open, machine-readable GitHub repository discovery data with documented provenance, schema, and reproducible snapshots.",
  openGraph: {
    type: "website",
    siteName: "RepoSource Registry",
    title: "RepoSource Registry — Open GitHub Repository Discovery Data",
    description:
      "Open, machine-readable GitHub repository discovery dataset covering 1,000+ repositories with provenance, daily editions, and momentum rankings.",
    images: [
      {
        url: "https://ossama-hashim.cv/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "RepoSource Registry by Ossama Hashim (SamoTech)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RepoSource Registry — Open GitHub Repository Discovery Data",
    description:
      "Open, machine-readable GitHub repository discovery dataset with daily editions and provenance.",
    images: ["https://ossama-hashim.cv/og-image.jpg"],
  },
  verification: {
    google: "X1nxK0xQYEDawvMKfYbIV2WzUE-1vajOWhLT_SnAtGg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><script dangerouslySetInnerHTML={{__html:`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;if(!window.__ohConsentDefault){window.__ohConsentDefault=1;gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',true);try{if(localStorage.getItem('oh.hub.analytics.v1')==='yes')gtag('consent','update',{analytics_storage:'granted'});}catch(e){}}gtag('js',new Date());gtag('config','G-6B6XWGTTLT',{allow_google_signals:false,allow_ad_personalization_signals:false});`}} /><script async src="https://www.googletagmanager.com/gtag/js?id=G-6B6XWGTTLT"></script>
        <WebsiteStructuredData />
        <header className="site-header">
          <div className="shell nav">
            <Link
              href="/"
              className="brand"
              aria-label="RepoSource Registry home"
            >
              <svg
                width="34"
                height="34"
                viewBox="0 0 36 36"
                aria-hidden="true"
              >
                <rect width="36" height="36" rx="10" fill="#142e49" />
                <path
                  d="M11 10v16m0-7c0-5 13 0 13-9"
                  stroke="#69e6ce"
                  strokeWidth="2.5"
                  fill="none"
                />
                {[
                  [11, 10],
                  [11, 26],
                  [24, 10],
                ].map(([cx, cy]) => (
                  <circle
                    key={cx + ":" + cy}
                    cx={cx}
                    cy={cy}
                    r="3.1"
                    fill="#fff"
                  />
                ))}
              </svg>
              <span>RepoSource</span> Registry
            </Link>
            <Navigation />
            <a className="git-link" href={githubRepo}>
              GitHub ↗
            </a>
          </div>
        </header>
        <main>{children}</main>
        <footer className="footer">
          <div className="shell footer-grid">
            <div>
              <strong>RepoSource Registry</strong>
              <p>
                Open repository discovery data. GitHub remains the primary
                source for current repository facts.
              </p>
              <p style={{ marginTop: "0.75rem", fontSize: "0.85rem" }}>
                <strong>Free AI Companion:</strong>{" "}
                <a href="https://ossama-hashim.cv/books/claude-skills-for-small-business/">
                  Claude Skills for Small Business (60 Ready-to-Install SKILL.md Packages) →
                </a>
              </p>
              <span className="footer-status">
                <i /> PUBLIC DATASET · MIT LICENSE
              </span>
            </div>
            <div className="footer-links">
              <Link href="/search">Discover</Link>
              <Link href="/daily">Daily</Link>
              <Link href="/data">Data hub</Link>
              <a href="/llms.txt">llms.txt</a>
              <a href="/llms-full.txt">llms-full.txt</a>
              <Link href="/research">Research</Link>
              <Link href="/quality">Quality</Link>
              <a href="https://ossama-hashim.cv/books/claude-skills-for-small-business/">
                60 Free Claude Skills
              </a>
              <a href="https://ossama-hashim.cv/tools/policyforge/">
                PolicyForge
              </a>
              <a href={`${githubBase}docs/quickstart.md`} rel="noreferrer">
                Quickstart
              </a>
              <a href={`${githubBase}docs/methodology.md`} rel="noreferrer">
                Methodology
              </a>
              <a href={`${githubBase}docs/data-dictionary.md`} rel="noreferrer">
                Schema / dictionary
              </a>
              <a href={`${githubBase}docs/showcase.md`} rel="noreferrer">
                Showcase
              </a>
              <a href={`${githubBase}docs/sponsoring.md`} rel="noreferrer">
                Sponsoring
              </a>
              <a href={sponsorUrl} rel="noreferrer">
                GitHub Sponsors ↗
              </a>
              <a href={`${githubBase}docs/services.md`} rel="noreferrer">
                Services
              </a>
              <a href={`${githubBase}CONTRIBUTING.md`} rel="noreferrer">
                Contributing
              </a>
              <a href={`${githubBase}SECURITY.md`} rel="noreferrer">
                Security
              </a>
              <a href={`${githubBase}CITATION.cff`} rel="noreferrer">
                Citation
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
