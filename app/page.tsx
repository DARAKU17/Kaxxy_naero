import Link from "next/link";
import { ReleaseCard } from "@/components/release-card";
import { releases } from "@/lib/releases";

const explore = [
  ["Discography", "Selected music, organized by release.", "/discography"],
  ["About", "The person and intent behind Kaxxy_naero.", "/about"],
  ["Licensing & Credits", "Clear ownership and production notes.", "/licensing"],
  ["Contact", "For licensing, creative work, and direct enquiries.", "/contact"],
] as const;

export default function Home() {
  const featured = releases.slice(0, 3);
  return (
    <>
      <section className="hero">
        <p className="eyebrow">Independent artist · DarakuTech</p>
        <h1>Music made from the<br /><em>inside out.</em></h1>
        <p className="hero-intro">Kaxxy_naero is the music project of Kazahyet Astro Bitrus — a private space for sound, feeling, and personal expression.</p>
        <div className="hero-actions"><Link className="button button-primary" href="/discography">Explore music</Link><Link className="button" href="/about">About the artist</Link></div>
      </section>

      <section className="section featured-section">
        <div className="section-heading"><div><p className="eyebrow">Featured music</p><h2>Releases, when they&apos;re ready.</h2></div><Link className="text-link" href="/discography">View discography →</Link></div>
        {featured.length ? <div className="release-grid">{featured.map((release) => <ReleaseCard key={release.slug} release={release} />)}</div> : <div className="release-empty"><span className="placeholder-art">Artwork<br />pending</span><div><p className="eyebrow">Featured release</p><h3>Release information to be announced</h3><p>Artwork, release details, and official listening links will appear here after they are confirmed.</p></div></div>}
      </section>

      <section className="section about-preview">
        <p className="eyebrow">Kaxxy_naero / about</p>
        <h2>I make music as a way to hold onto what I&apos;m feeling.</h2>
        <p>I&apos;m Kazahyet Astro Bitrus. Kaxxy_naero is where I make room for personal expression beyond the work I do at DarakuTech.</p>
        <Link className="text-link" href="/about">Read more about Kaxxy_naero →</Link>
      </section>

      <section className="section explore-section"><p className="eyebrow">Explore</p><div className="explore-grid">{explore.map(([title, description, href], index) => <Link href={href} className="explore-card" key={href}><span>0{index + 1}</span><h3>{title}</h3><p>{description}</p><b>→</b></Link>)}</div></section>
    </>
  );
}
