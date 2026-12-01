import Link from "next/link";
import Image from "next/image";
import type { Release } from "@/lib/releases";

export function ReleaseCard({ release }: { release: Release }) {
  return (
    <article className="release-card">
      <Link href={`/discography/${release.slug}`} className="release-art" aria-label={`View ${release.title}`}>
        {release.artwork ? <Image src={release.artwork.src} alt={release.artwork.alt} fill sizes="(max-width: 760px) 100vw, 33vw" unoptimized /> : <span>Artwork pending</span>}
      </Link>
      <div className="release-copy">
        <p className="eyebrow">{release.type}{release.releaseDate ? ` · ${release.releaseDate}` : ""}</p>
        <h3><Link href={`/discography/${release.slug}`}>{release.title}</Link></h3>
        <p className="release-artists">{release.artists.join(" · ")}</p>
        {release.description && <p>{release.description}</p>}
        {release.streamingLinks[0] && <a className="release-listen" href={release.streamingLinks[0].href} target="_blank" rel="noreferrer">Listen on {release.streamingLinks[0].label} ↗</a>}
      </div>
    </article>
  );
}
