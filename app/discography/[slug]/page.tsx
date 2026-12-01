import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getRelease, releases } from "@/lib/releases";

function formatDuration(durationMs: number) {
  const totalSeconds = Math.floor(durationMs / 1000);
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

export function generateStaticParams() { return releases.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const release = getRelease((await params).slug);
  return release ? { title: release.title, description: release.description ?? `${release.title} by ${release.artists.join(", ")}.` } : {};
}

export default async function ReleasePage({ params }: { params: Promise<{ slug: string }> }) {
  const release = getRelease((await params).slug);
  if (!release) notFound();
  return (
    <section className="page release-detail">
      <div className="release-detail-art">
        {release.artwork ? <Image src={release.artwork.src} alt={release.artwork.alt} fill sizes="(max-width: 760px) 100vw, 45vw" unoptimized /> : "Artwork pending"}
      </div>
      <div className="release-detail-copy">
        <p className="eyebrow">{release.type}{release.releaseDate ? ` · ${release.releaseDate}` : ""}</p>
        <h1>{release.title}</h1>
        <p className="lead release-artists">{release.artists.join(" · ")}</p>
        {release.description && <p className="lead">{release.description}</p>}
        <div className="streaming-links">
          {release.streamingLinks.map((link) => <a className="button button-primary" key={link.href} href={link.href} target="_blank" rel="noreferrer">Listen on {link.label}</a>)}
        </div>
      </div>
      {release.tracks.length > 0 && <section className="release-tracklist" aria-labelledby="tracklist-heading">
        <p className="eyebrow">Tracklist</p>
        <h2 id="tracklist-heading">On this release.</h2>
        <ol>
          {release.tracks.map((track, index) => <li key={`${track.title}-${index}`}>
            <span className="track-number">{String(index + 1).padStart(2, "0")}</span>
            <div><strong>{track.title}</strong><span className="track-artists">{track.artists.join(" · ")}</span></div>
            {track.durationMs !== undefined && <time>{formatDuration(track.durationMs)}</time>}
          </li>)}
        </ol>
      </section>}
    </section>
  );
}
