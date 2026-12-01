import type { Metadata } from "next";
import { ReleaseCard } from "@/components/release-card";
import { collaborations, releaseGroups, soloReleases } from "@/lib/releases";

export const metadata: Metadata = { title: "Discography", description: "Music releases from Kaxxy_naero." };

export default function DiscographyPage() {
  return (
    <section className="page">
      <div className="page-intro">
        <p className="eyebrow">Discography</p>
        <h1>The catalogue.</h1>
        <p>Official releases, with Spotify credits, artwork, and verified track details.</p>
      </div>
      <div className="catalogue">
        {releaseGroups.map((group) => {
          const items = soloReleases.filter((release) => release.type === group.title);
          if (items.length === 0) return null;
          return <section className="catalogue-group" key={group.title}>
            <div className="group-heading"><h2>{group.title}s</h2><p>{group.description}</p></div>
            <div className="release-grid">{items.map((release) => <ReleaseCard key={release.slug} release={release} />)}</div>
          </section>;
        })}
        {collaborations.length > 0 && <section className="catalogue-group">
          <div className="group-heading"><h2>Collaborations &amp; appearances</h2><p>Releases credited to Kaxxy_naero alongside other artists.</p></div>
          <div className="release-grid">{collaborations.map((release) => <ReleaseCard key={release.slug} release={release} />)}</div>
        </section>}
      </div>
    </section>
  );
}
