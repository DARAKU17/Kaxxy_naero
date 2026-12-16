export type ReleaseKind = "Single" | "EP" | "Album" | "Upcoming";
export type ReleaseCategory = "solo" | "collaboration";

export type CreditDetails = {
  composition?: string;
  production?: string;
  songwriting?: string;
  collaborators?: string[];
  loopsAndSamples?: string;
  instrumentalLicence?: string;
  distribution?: string;
};

export type ReleaseTrack = {
  title: string;
  durationMs?: number;
  artists: string[];
};

export type ReleaseArtwork = {
  /** Artwork source must resolve to a WebP image. */
  src: `${string}.webp`;
  alt: string;
};

export type UpcomingRelease = {
  slug: string;
  title: string;
  artists: string[];
  type?: Exclude<ReleaseKind, "Upcoming">;
  releaseDate?: string;
  description?: string;
  artwork?: ReleaseArtwork;
  preSaveLink?: string;
};

export type Release = {
  slug: string;
  title: string;
  type: ReleaseKind;
  category: ReleaseCategory;
  artists: string[];
  releaseDate?: string;
  description?: string;
  artwork?: ReleaseArtwork;
  streamingLinks: { label: string; href: string }[];
  tracks: ReleaseTrack[];
  featured?: boolean;
  credits: CreditDetails;
};

const spotify = (albumId: string) => `https://open.spotify.com/album/${albumId}`;
const artwork = (slug: string, title: string): ReleaseArtwork => ({ src: `/releases/${slug}.webp`, alt: `${title} cover artwork` });
const soloArtist = "Kaxxy_naero";

// Verified against Spotify's album and track catalog. Release dates and
// production credits are omitted because the connected catalog did not return them.
export const releases: Release[] = [
  {
    slug: "unholy",
    title: "UNHOLY",
    type: "Single",
    category: "solo",
    artists: [soloArtist],
    artwork: artwork("unholy", "UNHOLY"),
    streamingLinks: [{ label: "Spotify", href: spotify("07tLpjCfcpzZ0bkJE2emhj") }],
    tracks: [{ title: "UNHOLY", durationMs: 158880, artists: [soloArtist] }],
    featured: true,
    credits: {},
  },
  {
    slug: "african-rain",
    title: "AFRICAN RAIN",
    type: "Single",
    category: "solo",
    artists: [soloArtist],
    artwork: artwork("african-rain", "AFRICAN RAIN"),
    streamingLinks: [{ label: "Spotify", href: spotify("2QGDRLBJuydxmbu59JXWs0") }],
    tracks: [{ title: "AFRICAN RAIN", durationMs: 237672, artists: [soloArtist] }],
    featured: true,
    credits: {},
  },
  {
    slug: "steady",
    title: "STEADY",
    type: "Single",
    category: "solo",
    artists: [soloArtist],
    artwork: artwork("steady", "STEADY"),
    streamingLinks: [{ label: "Spotify", href: spotify("0R7WIpDRpGVBMPHSHTs1X8") }],
    tracks: [{ title: "STEADY", durationMs: 258000, artists: [soloArtist, "Jecdeck", "Jedskills"] }],
    credits: {},
  },
  {
    slug: "ghetto-gospel-money-for-my-mind",
    title: "Ghetto Gospel (Money for My Mind)",
    type: "Single",
    category: "solo",
    artists: [soloArtist],
    artwork: artwork("ghetto-gospel-money-for-my-mind", "Ghetto Gospel (Money for My Mind)"),
    streamingLinks: [{ label: "Spotify", href: spotify("03Aqwmv9IX8a2z67hb5OMa") }],
    tracks: [{ title: "Ghetto Gospel (Money for My Mind)", durationMs: 241034, artists: [soloArtist, "Boi_Zico", "Utarum"] }],
    credits: {},
  },
  {
    slug: "love-and-hate",
    title: "LOVE AND HATE",
    type: "Single",
    category: "solo",
    artists: [soloArtist],
    artwork: artwork("love-and-hate", "LOVE AND HATE"),
    streamingLinks: [{ label: "Spotify", href: spotify("0jXjZInMSwa2r3ZqoSZxKg") }],
    tracks: [
      { title: "Lovesick", durationMs: 96000, artists: [soloArtist] },
      { title: "Love - Hate", durationMs: 143800, artists: [soloArtist, "VXMND"] },
      { title: "Heartbroken", durationMs: 185875, artists: [soloArtist] },
    ],
    featured: true,
    credits: {},
  },
  {
    slug: "a-boring-christmas",
    title: "A Boring Christmas",
    type: "Single",
    category: "solo",
    artists: [soloArtist],
    artwork: artwork("a-boring-christmas", "A Boring Christmas"),
    streamingLinks: [{ label: "Spotify", href: spotify("7AOTAuW53vlgO7jt8nIiTw") }],
    tracks: [{ title: "A Boring Christmas", durationMs: 142904, artists: [soloArtist] }],
    credits: {},
  },
  {
    slug: "ep-2-zab7ang-appearance",
    title: "EP #2",
    type: "Single",
    category: "collaboration",
    artists: ["Zab7ang", soloArtist],
    artwork: artwork("ep-2-zab7ang-appearance", "EP #2"),
    streamingLinks: [{ label: "Spotify", href: spotify("5HBPFN0rfZL0ijtdKx0D1a") }],
    tracks: [
      { title: "SGOD", durationMs: 144000, artists: ["Zab7ang", soloArtist] },
      { title: "THEY DON'T KNOW", durationMs: 152727, artists: ["Zab7ang", soloArtist] },
    ],
    credits: {},
  },
];

// Add announced releases here. A pre-save button appears only when a URL is supplied.
export const upcomingReleases: UpcomingRelease[] = [];

export const releaseGroups: { title: ReleaseKind; description: string }[] = [
  { title: "Single", description: "Individual tracks and Spotify single releases." },
  { title: "EP", description: "Short-form releases." },
  { title: "Album", description: "Full-length releases." },
  { title: "Upcoming", description: "Music in preparation." },
];

export const featuredReleases = releases.filter((release) => release.featured);
export const soloReleases = releases.filter((release) => release.category === "solo");
export const collaborations = releases.filter((release) => release.category === "collaboration");

export function getRelease(slug: string) {
  return releases.find((release) => release.slug === slug);
}
