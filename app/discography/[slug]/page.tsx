import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getRelease, releases } from "@/lib/releases";

export function generateStaticParams() { return releases.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const release = getRelease((await params).slug);
  return release ? { title: release.title, description: release.description ?? `${release.title} by Kaxxy_naero.` } : {};
}

export default async function ReleasePage({ params }: { params: Promise<{ slug: string }> }) {
  const release = getRelease((await params).slug);
  if (!release) notFound();
  return <section className="page release-detail"><div className="release-detail-art">{release.artwork ? <Image src={release.artwork.src} alt={release.artwork.alt} fill sizes="(max-width: 760px) 100vw, 45vw" /> : "Artwork pending"}</div><div><p className="eyebrow">{release.type}{release.releaseDate ? ` · ${release.releaseDate}` : ""}</p><h1>{release.title}</h1>{release.description && <p className="lead">{release.description}</p>}{release.streamingLinks?.length ? <div className="streaming-links">{release.streamingLinks.map((link) => <a className="button button-primary" key={link.href} href={link.href} target="_blank" rel="noreferrer">Listen on {link.label}</a>)}</div> : <p className="muted">Official listening links will be added when available.</p>}</div></section>;
}
