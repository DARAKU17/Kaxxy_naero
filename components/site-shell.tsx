import Link from "next/link";
import { site } from "@/lib/site";

const links = [
  { href: "/discography", label: "Music" },
  { href: "/about", label: "About" },
  { href: "/licensing", label: "Licensing & Credits" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="Kaxxy_naero home">
        Kaxxy_naero<span className="wordmark-mark">.</span>
      </Link>
      <nav className="site-nav" aria-label="Primary navigation">
        {links.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <Link className="wordmark" href="/">Kaxxy_naero<span className="wordmark-mark">.</span></Link>
        <p>Independent artist. A DarakuTech project.</p>
      </div>
      <div className="footer-links">
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <a href={site.artistX} target="_blank" rel="noreferrer">X / @kaxxy_naero</a>
        <a href={site.darakuTechUrl} target="_blank" rel="noreferrer">DarakuTech ↗</a>
      </div>
      <p className="copyright">© {new Date().getFullYear()} Kaxxy_naero. All rights reserved.</p>
    </footer>
  );
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  return <><SiteHeader /><main>{children}</main><SiteFooter /></>;
}
