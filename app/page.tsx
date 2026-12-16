import Link from "next/link";
import Image from "next/image";
import { ReleaseCard } from "@/components/release-card";
import { featuredReleases } from "@/lib/releases";

const explore = [
  ["Discography", "Selected music, organized by release.", "/discography"],
  ["About", "The person and intent behind Kaxxy_naero.", "/about"],
  ["Licensing & Credits", "Clear ownership and production notes.", "/licensing"],
  ["Contact", "For licensing, creative work, and direct enquiries.", "/contact"],
] as const;

export default function Home() {
  const heroRelease = featuredReleases[0];
  const secondaryRelease = featuredReleases[1];

  return (
    <>
      <section className="hero">
        <div className="hero-layout">
          <div className="hero-copy">
            <p className="eyebrow">Independent artist and producer <span>·</span> DarakuShitaKami</p>
            <h1>Music made<br />from the<br /><em>inside out.</em></h1>
            <p className="hero-intro"> A private space for sound, feeling, and personal expression.</p>
            <div className="hero-actions"><Link className="button button-primary" href="/discography">Explore music <span aria-hidden="true">↗</span></Link><Link className="button" href="/about">About the artist</Link></div>
            <p className="hero-note"><span className="hero-note-mark" aria-hidden="true">✳</span> No neat category. Just feeling.</p>
          </div>

          {heroRelease && <aside className="hero-artwork" aria-label={`Featured release: ${heroRelease.title}`}>
            <span className="hero-art-index"><b>01</b><span>/</span> FEATURED SINGLE</span>
            <div className="hero-art-stack">
              {secondaryRelease?.artwork && <div className="hero-art-back" aria-hidden="true"><Image src={secondaryRelease.artwork.src} alt="" fill sizes="(max-width: 760px) 55vw, 28vw" unoptimized /></div>}
              <Link className="hero-art-front" href={`/discography/${heroRelease.slug}`}>
                {heroRelease.artwork && <Image src={heroRelease.artwork.src} alt={heroRelease.artwork.alt} fill priority sizes="(max-width: 760px) 80vw, 34vw" unoptimized />}
                <span className="hero-art-label"><span>{heroRelease.artists.join(" · ")}</span><strong>{heroRelease.title}</strong></span>
              </Link>
              <span className="hero-art-stamp" aria-hidden="true">K<br /><i>/</i>N</span>
            </div>
            <p className="hero-art-caption"><span>PERSONAL SOUND / PUBLIC FREQUENCY</span><span>EST. IN FEELING</span></p>
          </aside>}
        </div>
      </section>

      <section className="section featured-section">
        <div className="section-heading"><div><p className="eyebrow">Featured music</p><h2>Selected releases.</h2></div><div className="release-section-links"><Link className="text-link" href="/upcoming">Upcoming releases →</Link><Link className="text-link" href="/discography">View all releases →</Link></div></div>
        <div className="release-grid">{featuredReleases.map((release) => <ReleaseCard key={release.slug} release={release} />)}</div>
      </section>

      <section className="section about-preview">
        <p className="eyebrow">A little about me</p>
        <h2>I&apos;m still exploring, still experimenting, still finding my way through sound.</h2>
        <p>I make music from whatever catches my mind. I don&apos;t follow a formula; I create what feels right.</p>
        <Link className="text-link" href="/about">Read more about Kaxxy_naero →</Link>
      </section>

      <section className="section explore-section"><p className="eyebrow">Explore</p><div className="explore-grid">{explore.map(([title, description, href], index) => <Link href={href} className="explore-card" key={href}><span>0{index + 1}</span><h3>{title}</h3><p>{description}</p><b>→</b></Link>)}</div></section>
    </>
  );
}
