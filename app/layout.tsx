import type { Metadata } from "next";
import "./globals.css";
import { SiteShell } from "@/components/site-shell";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Kaxxy_naero | Independent Artist", template: "%s | Kaxxy_naero" },
  description: "The official home of Kaxxy_naero, the independent music project of Kazahyet Astro Bitrus.",
  openGraph: { type: "website", locale: "en_US", url: site.url, siteName: "Kaxxy_naero", title: "Kaxxy_naero | Independent Artist", description: "The official home of Kaxxy_naero." },
  twitter: { card: "summary", title: "Kaxxy_naero | Independent Artist", description: "The official home of Kaxxy_naero." },
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteShell>{children}</SiteShell></body></html>;
}
