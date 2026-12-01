import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: "Contact Kaxxy_naero for music and licensing enquiries." };

export default function ContactPage() {
  return <section className="page contact-page"><p className="eyebrow">Contact</p><h1>Let&apos;s talk about the work.</h1><p className="lead">For licensing, credits, creative enquiries, or direct contact, reach Kaxxy_naero here.</p><a className="contact-link" href={`mailto:${site.email}`}>{site.email}</a><a className="contact-link" href={site.artistX} target="_blank" rel="noreferrer">X / @kaxxy_naero ↗</a></section>;
}
