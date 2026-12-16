import { getCloudflareContext } from "@opennextjs/cloudflare";
import { upcomingReleases, type ReleaseArtwork, type UpcomingRelease } from "@/lib/releases";

export const runtime = "edge";
export const dynamic = "force-dynamic";

type ReleaseRow = {
  slug: string;
  title: string;
  artists_json: string;
  release_type: "Single" | "EP" | "Album";
  release_date: string | null;
  description: string | null;
  artwork_src: string | null;
  artwork_alt: string | null;
  pre_save_link: string | null;
};

interface ReleaseStatement {
  bind(...values: unknown[]): ReleaseStatement;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<{ success: boolean }>;
}

interface ReleaseDatabase {
  prepare(query: string): ReleaseStatement;
}

type ReleaseRuntimeEnv = {
  RELEASES_DB?: ReleaseDatabase;
  UPCOMING_ARTWORKS?: ArtworkBucket;
  RELEASE_ADMIN_TOKEN?: string;
  UPLOADING_ORIGIN?: string;
};

interface ArtworkBucket {
  put(key: string, value: ArrayBuffer, options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }): Promise<unknown>;
  delete(key: string): Promise<void>;
}

function corsHeaders(request: Request, allowedOrigin?: string) {
  const headers = new Headers({ "Cache-Control": "no-store", Vary: "Origin" });
  if (allowedOrigin && request.headers.get("origin") === allowedOrigin) {
    headers.set("Access-Control-Allow-Origin", allowedOrigin);
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
    headers.set("Access-Control-Max-Age", "86400");
  }
  return headers;
}

function json(request: Request, data: unknown, status = 200, allowedOrigin?: string) {
  return Response.json(data, {
    status,
    headers: corsHeaders(request, allowedOrigin),
  });
}

function equalSecret(expected: string, actual: string) {
  if (expected.length !== actual.length) return false;
  let difference = 0;
  for (let index = 0; index < expected.length; index += 1) {
    difference |= expected.charCodeAt(index) ^ actual.charCodeAt(index);
  }
  return difference === 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalWebUrl(value: unknown) {
  if (value === undefined || value === null || value === "") return true;
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function rowToRelease(row: ReleaseRow): UpcomingRelease {
  return {
    slug: row.slug,
    title: row.title,
    artists: JSON.parse(row.artists_json) as string[],
    type: row.release_type,
    ...(row.release_date ? { releaseDate: row.release_date } : {}),
    ...(row.description ? { description: row.description } : {}),
    ...(row.artwork_src ? {
      artwork: {
        src: row.artwork_src as ReleaseArtwork["src"],
        alt: row.artwork_alt || `${row.title} cover artwork`,
      },
    } : {}),
    ...(row.pre_save_link ? { preSaveLink: row.pre_save_link } : {}),
  };
}

async function getRuntimeEnv() {
  const context = await getCloudflareContext({ async: true });
  return context.env as unknown as ReleaseRuntimeEnv;
}

export async function OPTIONS(request: Request) {
  try {
    const env = await getRuntimeEnv();
    return new Response(null, { status: 204, headers: corsHeaders(request, env.UPLOADING_ORIGIN) });
  } catch {
    return new Response(null, { status: 204, headers: corsHeaders(request) });
  }
}

export async function GET(request: Request) {
  let allowedOrigin = "";
  try {
    const env = await getRuntimeEnv();
    allowedOrigin = env.UPLOADING_ORIGIN ?? "";
    if (!env.RELEASES_DB) {
      return json(request, { error: "release_storage_not_configured" }, 503, allowedOrigin);
    }

    const { results } = await env.RELEASES_DB
      .prepare("SELECT * FROM upcoming_releases ORDER BY created_at DESC")
      .all<ReleaseRow>();

    const merged = new Map(upcomingReleases.map((release) => [release.slug, release]));
    for (const row of results) merged.set(row.slug, rowToRelease(row));
    return json(request, { releases: [...merged.values()] }, 200, allowedOrigin);
  } catch {
    return json(request, { error: "release_storage_unavailable" }, 503, allowedOrigin);
  }
}

export async function POST(request: Request) {
  let allowedOrigin = "";
  try {
    const env = await getRuntimeEnv();
    allowedOrigin = env.UPLOADING_ORIGIN ?? "";
    if (!env.RELEASES_DB) {
      return json(request, { error: "release_storage_not_configured" }, 503, allowedOrigin);
    }
    if (!env.RELEASE_ADMIN_TOKEN) {
      return json(request, { error: "release_admin_not_configured" }, 503, allowedOrigin);
    }

    const authorization = request.headers.get("authorization") ?? "";
    const suppliedToken = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!equalSecret(env.RELEASE_ADMIN_TOKEN, suppliedToken)) {
      return json(request, { error: "unauthorized" }, 401, allowedOrigin);
    }

    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > 6_500_000) return json(request, { error: "request_too_large" }, 413, allowedOrigin);

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return json(request, { error: "invalid_form" }, 400, allowedOrigin);
    }
    const releaseJson = form.get("release");
    if (typeof releaseJson !== "string" || releaseJson.length > 16_384) {
      return json(request, { error: "invalid_release" }, 400, allowedOrigin);
    }
    let body: unknown;
    try {
      body = JSON.parse(releaseJson);
    } catch {
      return json(request, { error: "invalid_json" }, 400, allowedOrigin);
    }
    if (!isRecord(body)) return json(request, { error: "invalid_release" }, 400, allowedOrigin);

    const slug = typeof body.slug === "string" ? body.slug.trim() : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const artists = Array.isArray(body.artists)
      ? body.artists.filter((artist): artist is string => typeof artist === "string").map((artist) => artist.trim()).filter(Boolean)
      : [];
    const type = body.type;
    const releaseDate = typeof body.releaseDate === "string" ? body.releaseDate : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const artworkAlt = typeof body.artworkAlt === "string" ? body.artworkAlt.trim() : "";
    const artworkValue = form.get("artwork");
    const artworkFile = artworkValue instanceof File ? artworkValue : null;
    const preSaveLink = typeof body.preSaveLink === "string" ? body.preSaveLink.trim() : "";

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) {
      return json(request, { error: "invalid_slug" }, 400, allowedOrigin);
    }
    if (!title || title.length > 160 || !artists.length || artists.length > 12 || artists.some((artist) => artist.length > 100)) {
      return json(request, { error: "invalid_release_details" }, 400, allowedOrigin);
    }
    if (type !== "Single" && type !== "EP" && type !== "Album") {
      return json(request, { error: "invalid_release_type" }, 400, allowedOrigin);
    }
    if (releaseDate && !/^\d{4}-\d{2}-\d{2}$/.test(releaseDate)) {
      return json(request, { error: "invalid_release_date" }, 400, allowedOrigin);
    }
    if (description.length > 1200 || !optionalWebUrl(preSaveLink)) {
      return json(request, { error: "invalid_optional_details" }, 400, allowedOrigin);
    }
    if (artworkAlt.length > 240) return json(request, { error: "invalid_artwork_alt" }, 400, allowedOrigin);
    if (artworkValue && !artworkFile) return json(request, { error: "invalid_artwork_file" }, 400, allowedOrigin);
    if (artworkFile && (artworkFile.size > 5_000_000 || artworkFile.type !== "image/webp")) {
      return json(request, { error: "artwork_must_be_webp" }, 400, allowedOrigin);
    }
    if (artworkFile && !env.UPCOMING_ARTWORKS) {
      return json(request, { error: "artwork_storage_not_configured" }, 503, allowedOrigin);
    }

    const artworkKey = artworkFile ? `upcoming/${slug}/${crypto.randomUUID()}.webp` : "";
    const artworkSrc = artworkKey ? `/api/artwork/${artworkKey}` as ReleaseArtwork["src"] : "";
    let artworkBytes: ArrayBuffer | undefined;
    if (artworkFile && env.UPCOMING_ARTWORKS) {
      artworkBytes = await artworkFile.arrayBuffer();
      const signature = new Uint8Array(artworkBytes, 0, 12);
      const isWebp =
        String.fromCharCode(...signature.slice(0, 4)) === "RIFF" &&
        String.fromCharCode(...signature.slice(8, 12)) === "WEBP";
      if (!isWebp) return json(request, { error: "artwork_must_be_webp" }, 400, allowedOrigin);

      await env.UPCOMING_ARTWORKS.put(artworkKey, artworkBytes, {
        httpMetadata: { contentType: "image/webp", cacheControl: "public, max-age=31536000, immutable" },
      });
    }

    let result: { success: boolean };
    try {
      result = await env.RELEASES_DB.prepare(
        `INSERT INTO upcoming_releases
          (slug, title, artists_json, release_type, release_date, description, artwork_src, artwork_alt, pre_save_link)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).bind(
        slug,
        title,
        JSON.stringify(artists),
        type,
        releaseDate || null,
        description || null,
        artworkSrc || null,
        artworkSrc ? artworkAlt || `${title} cover artwork` : null,
        preSaveLink || null,
      ).run();
    } catch (error) {
      if (artworkKey && env.UPCOMING_ARTWORKS) await env.UPCOMING_ARTWORKS.delete(artworkKey);
      throw error;
    }

    if (!result.success) {
      if (artworkKey && env.UPCOMING_ARTWORKS) await env.UPCOMING_ARTWORKS.delete(artworkKey);
      return json(request, { error: "release_not_saved" }, 500, allowedOrigin);
    }

    const release: UpcomingRelease = {
      slug,
      title,
      artists,
      type,
      ...(releaseDate ? { releaseDate } : {}),
      ...(description ? { description } : {}),
      ...(artworkSrc ? { artwork: { src: artworkSrc, alt: artworkAlt || `${title} cover artwork` } } : {}),
      ...(preSaveLink ? { preSaveLink } : {}),
    };

    return json(request, { release }, 201, allowedOrigin);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.toLowerCase().includes("unique constraint")) {
      return json(request, { error: "slug_already_exists" }, 409, allowedOrigin);
    }
    return json(request, { error: "release_storage_unavailable" }, 503, allowedOrigin);
  }
}
