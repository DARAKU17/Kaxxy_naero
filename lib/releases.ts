export type ReleaseKind = "Single" | "EP" | "Album" | "Upcoming";

export type CreditDetails = {
  composition?: string;
  production?: string;
  songwriting?: string;
  collaborators?: string[];
  loopsAndSamples?: string;
  instrumentalLicence?: string;
  distribution?: string;
};

export type Release = {
  slug: string;
  title: string;
  type: ReleaseKind;
  releaseDate?: string;
  description?: string;
  artwork?: { src: string; alt: string };
  streamingLinks?: { label: string; href: string }[];
  credits: CreditDetails;
};

// Add confirmed releases here only after their title, artwork, and links are ready.
export const releases: Release[] = [];

export const releaseGroups: { title: ReleaseKind; description: string }[] = [
  { title: "Single", description: "Individual tracks." },
  { title: "EP", description: "Short-form releases." },
  { title: "Album", description: "Full-length releases." },
  { title: "Upcoming", description: "Music in preparation." },
];

export function getRelease(slug: string) {
  return releases.find((release) => release.slug === slug);
}
