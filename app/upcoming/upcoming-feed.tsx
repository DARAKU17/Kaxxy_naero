"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { UpcomingRelease } from "@/lib/releases";

export function UpcomingFeed({ initialReleases }: { initialReleases: UpcomingRelease[] }) {
  const [releases, setReleases] = useState(initialReleases);
  const [syncMessage, setSyncMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/upcoming", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          const result = await response.json().catch(() => ({})) as { error?: string };
          if (result.error === "release_storage_not_configured") {
            throw new Error("Live release storage needs to be configured for this site.");
          }
          throw new Error("The live release list could not sync.");
        }
        return response.json() as Promise<{ releases?: UpcomingRelease[] }>;
      })
      .then((data) => {
        if (!active || !Array.isArray(data.releases)) return;
        setReleases(data.releases);
        setSyncMessage("");
      })
      .catch((error: unknown) => {
        if (active) setSyncMessage(error instanceof Error ? error.message : "The live release list is temporarily unavailable.");
      });

    return () => { active = false; };
  }, []);

  return (
    <>
      {syncMessage && <p className="upcoming-sync-message" role="status">{syncMessage}</p>}
      {releases.length > 0 ? (
        <div className="upcoming-list">
          {releases.map((release) => (
            <article className="upcoming-release" key={release.slug}>
              <div className="upcoming-art">
                {release.artwork ? (
                  <Image src={release.artwork.src} alt={release.artwork.alt} fill sizes="(max-width: 760px) 100vw, 40vw" unoptimized />
                ) : (
                  <span>Artwork to come</span>
                )}
              </div>
              <div className="upcoming-copy">
                <p className="eyebrow">{release.type ?? "Upcoming release"}{release.releaseDate ? ` · ${release.releaseDate}` : ""}</p>
                <h2>{release.title}</h2>
                <p className="upcoming-artists">{release.artists.join(" · ")}</p>
                {release.description && <p className="upcoming-description">{release.description}</p>}
                {release.preSaveLink ? (
                  <a className="button button-primary upcoming-presave" href={release.preSaveLink} target="_blank" rel="noopener noreferrer">
                    Pre-save now <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <p className="upcoming-link-pending">Pre-save link to follow</p>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="upcoming-empty">
          <span className="upcoming-empty-mark" aria-hidden="true">✳</span>
          <div>
            <p className="eyebrow">No announcement yet</p>
            <h2>The next release is taking shape.</h2>
            <p>When a release is announced, its details and direct pre-save link will appear here.</p>
          </div>
          <Link className="text-link" href="/discography">Explore the catalogue →</Link>
        </div>
      )}
    </>
  );
}
