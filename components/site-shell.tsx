import Link from "next/link";
import { site } from "@/lib/site";

const links = [
  { href: "/discography", label: "Music", icon: "music" },
  { href: "/upcoming", label: "Upcoming", icon: "upcoming" },
  { href: "/about", label: "About", icon: "about" },
  { href: "/licensing", label: "Licensing & Credits", icon: "licensing" },
  { href: "/contact", label: "Contact", icon: "contact" },
];

function SidebarIcon({ name }: { name: (typeof links)[number]["icon"] }) {
  const shared = { fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeWidth: 1.7 };

  switch (name) {
    case "music":
      return <svg viewBox="0 0 24 24" aria-hidden="true" {...shared}><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>;
    case "upcoming":
      return <svg viewBox="0 0 24 24" aria-hidden="true" {...shared}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4M17 3v4M3 10h18M8 15h3M14 15h2" /></svg>;
    case "about":
      return <svg viewBox="0 0 24 24" aria-hidden="true" {...shared}><circle cx="12" cy="8" r="3.25" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /><circle cx="12" cy="12" r="10" /></svg>;
    case "licensing":
      return <svg viewBox="0 0 24 24" aria-hidden="true" {...shared}><path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></svg>;
    case "contact":
      return <svg viewBox="0 0 24 24" aria-hidden="true" {...shared}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>;
  }
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wordmark header-brand">
        Kaxxy_naero<span className="wordmark-mark">.</span>
      </div>
      <Link className="home-button" href="/" aria-label="Go to the home page">Home <span aria-hidden="true">↗</span></Link>
    </header>
  );
}

export function SiteSidebar() {
  return (
    <aside className="site-sidebar">
      <nav className="sidebar-nav" aria-label="Site navigation">
        {links.map((link) => <Link key={link.href} href={link.href} title={link.label}>
          <span className="sidebar-mark"><SidebarIcon name={link.icon} /></span>
          <span className="sidebar-label">{link.label}</span>
        </Link>)}
      </nav>
    </aside>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <Link className="wordmark" href="/">Kaxxy_naero<span className="wordmark-mark">.</span></Link>
        <p>Independent artist and producer.</p>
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
  return <><SiteHeader /><SiteSidebar /><main>{children}</main><SiteFooter /></>;
}
