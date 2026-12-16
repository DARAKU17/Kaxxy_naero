import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Release Upload | Kaxxy_naero", template: "%s | Kaxxy_naero Upload" },
  description: "Private release publishing tool for Kaxxy_naero.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
