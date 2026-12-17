import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

interface ArtworkBucket {
  get(key: string, type: "arrayBuffer"): Promise<ArrayBuffer | null>;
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
    const artwork = await env.UPCOMING_ARTWORKS?.get(key, "arrayBuffer");
    if (!artwork) return new Response("Not found", { status: 404 });

    return new Response(artwork, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Artwork unavailable", { status: 503 });
  }
}
