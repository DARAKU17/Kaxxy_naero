import type { Metadata } from "next";

export const metadata: Metadata = { title: "About", description: "About Kaxxy_naero, an independent artist finding a way through sound." };

const startingPoints = ["Emotions", "Experiences", "Thoughts", "Melodies", "Moments"];

export default function AboutPage() {
  return (
    <section className="page about-page">
      <header className="about-heading">
        <p className="eyebrow">About Kaxxy_naero <span>—</span> Artist notes 001</p>
        <h1>My own way<br />through <em>sound.</em></h1>
        <p className="lead">I&apos;m Kaxxy_naero, an independent artist finding my own way through sound.</p>
      </header>

      <div className="about-story">
        <div className="about-copy">
          <p>I make music from whatever catches my mind: emotions, experiences, random thoughts, melodies, and moments that stay with me. I don&apos;t set out to fit into a particular genre or follow a formula. I just create what feels right.</p>
          <p>My process is personal. Sometimes a song starts with a few words, sometimes a melody, sometimes a beat that sparks an idea. Whether I&apos;m building something from scratch or working with other creatives, I want every release to have its own identity.</p>
          <p>I see music as a way to express things that aren&apos;t always easy to put into words. Every project captures a different part of that journey.</p>
          <p>I&apos;m still exploring, still experimenting, and still figuring out what my sound can become.</p>
          <p className="about-signoff"><strong>This is my world.<br />Welcome to it.</strong></p>
        </div>

        <aside className="about-imprint" aria-label="Things that inspire the process">
          <p className="eyebrow">Where it starts</p>
          <span className="about-monogram" aria-hidden="true">K<span>/</span>N</span>
          <ul>{startingPoints.map((item, index) => <li key={item}><span>0{index + 1}</span>{item}</li>)}</ul>
          <p className="about-imprint-note">No formula.<br />Just follow what stays.</p>
        </aside>
      </div>
    </section>
  );
}
