import type { Metadata } from "next";

export const metadata: Metadata = { title: "About", description: "About Kaxxy_naero, the music project of Kazahyet Astro Bitrus." };

export default function AboutPage() {
  return <section className="page prose"><p className="eyebrow">About Kaxxy_naero</p><h1>I make room for what doesn&apos;t fit anywhere else.</h1><p className="lead">I&apos;m Kazahyet Astro Bitrus, and Kaxxy_naero is my independent music identity.</p><p>Music gives me a direct way to explore ideas, moods, and parts of myself that are difficult to explain in other forms. It is personal work, made on my own terms and allowed to change as I do.</p><p>DarakuTech is where I engineer. Kaxxy_naero is where I create. The two share the same person behind them, but they have different purposes: one is for building outward; the other is for listening inward.</p><p>I handle my own music production and keep this space focused on the work itself. When a release is ready, its details, credits, and official links will be documented here.</p></section>;
}
