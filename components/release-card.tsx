import Link from "next/link";
import Image from "next/image";
import type { Release } from "@/lib/releases";

export function ReleaseCard({ release }: { release: Release }) {
  return (
    <article className="release-card">
      <Link href={`/discography/${release.slug}`} className="release-art" aria-label={`View ${release.title}`}>
        {release.artwork ? <Image src={release.artwork.src} alt={release.artwork.alt} fill sizes="(max-width: 760px) 100vw, 33vw" /> : <span>Artwork pending</span>}
      </Link>
      <div className="release-copy">
        <p className="eyebrow">{release.type}{release.releaseDate ? ` · ${release.releaseDate}` : ""}</p>
        <h3><Link href={`/discography/${release.slug}`}>{release.title}</Link></h3>
        {release.description && <p>{release.description}</p>}
      </div>
    </article>
  );
}
