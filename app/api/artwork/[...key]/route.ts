import { getCloudflareContext } from "@opennextjs/cloudflare";

export const runtime = "edge";
export const dynamic = "force-dynamic";

interface ArtworkObject {
  body?: ReadableStream<Uint8Array>;
  httpEtag: string;
  httpMetadata?: { contentType?: string; cacheControl?: string };
}

interface ArtworkBucket {
  get(key: string): Promise<ArtworkObject | null>;
}

type ArtworkEnv = { UPCOMING_ARTWORKS?: ArtworkBucket };

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string[] }> },
) {
  const { key: segments } = await params;
  const key = segments.join("/");
  if (!/^upcoming\/[a-z0-9-]+\/[a-f0-9-]+\.webp$/.test(key)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const context = await getCloudflareContext({ async: true });
    const env = context.env as unknown as ArtworkEnv;
    const artwork = await env.UPCOMING_ARTWORKS?.get(key);
    if (!artwork?.body) return new Response("Not found", { status: 404 });

    return new Response(artwork.body, {
      headers: {
        "Content-Type": artwork.httpMetadata?.contentType ?? "image/webp",
        "Cache-Control": artwork.httpMetadata?.cacheControl ?? "public, max-age=31536000, immutable",
        ETag: artwork.httpEtag,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Artwork unavailable", { status: 503 });
  }
}
