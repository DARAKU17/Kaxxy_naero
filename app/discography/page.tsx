import type { Metadata } from "next";
import { ReleaseCard } from "@/components/release-card";
import { releaseGroups, releases } from "@/lib/releases";

export const metadata: Metadata = { title: "Discography", description: "Music releases from Kaxxy_naero." };

export default function DiscographyPage() {
  return <section className="page"><div className="page-intro"><p className="eyebrow">Discography</p><h1>The catalogue.</h1><p>Every release from Kaxxy_naero will live here with its official artwork, details, and listening links.</p></div><div className="catalogue">{releaseGroups.map((group) => { const items = releases.filter((release) => release.type === group.title); return <section className="catalogue-group" key={group.title}><div className="group-heading"><h2>{group.title}s</h2><p>{group.description}</p></div>{items.length ? <div className="release-grid">{items.map((release) => <ReleaseCard key={release.slug} release={release} />)}</div> : <div className="catalogue-empty">No confirmed {group.title.toLowerCase()} releases are listed yet.</div>}</section>; })}</div></section>;
}
