import type { Metadata } from "next";
import { upcomingReleases } from "@/lib/releases";
import { UpcomingFeed } from "./upcoming-feed";

export const metadata: Metadata = {
  title: "Upcoming Releases",
  description: "Announcements and pre-save links for upcoming Kaxxy_naero releases.",
};

export default function UpcomingPage() {
  return (
    <section className="page upcoming-page">
      <div className="page-intro">
        <p className="eyebrow">Next in the sound</p>
        <h1>On the way<span className="upcoming-period">.</span></h1>
        <p>New music, release notes, and pre-save links will land here as they are announced.</p>
      </div>
      <UpcomingFeed initialReleases={upcomingReleases} />
    </section>
  );
}
