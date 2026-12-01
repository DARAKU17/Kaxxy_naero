import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Licensing & Credits", description: "Licensing, ownership, and credits for Kaxxy_naero releases." };

const items = ["Composition ownership", "Production ownership", "Songwriting credits", "Third-party loops and samples", "Beat or instrumental licences", "Collaborators", "Distribution and release information"];

export default function LicensingPage() {
  return <section className="page prose"><p className="eyebrow">Licensing & credits</p><h1>Clear notes for every release.</h1><p className="lead">I am an independent artist and handle my own music production. Each confirmed release will carry its own accurate credit and licensing record.</p><div className="credit-list">{items.map((item, index) => <div key={item}><span>0{index + 1}</span><p>{item}</p></div>)}</div><p>Some productions may be created entirely from scratch; others may use third-party loops, samples, or licensed instrumentals. Where they apply, those details will be listed openly on the relevant release page.</p><p>No release-specific ownership or licence claims are published until the information is confirmed. For licensing enquiries, <Link href="/contact">get in touch</Link>.</p></section>;
}
