import type { MetadataRoute } from "next";
import { releases } from "@/lib/releases";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap { return ["", "/discography", "/upcoming", "/about", "/licensing", "/contact", ...releases.map((release) => `/discography/${release.slug}`)].map((path) => ({ url: `${site.url}${path}`, changeFrequency: "monthly", priority: path === "" ? 1 : 0.7 })); }
