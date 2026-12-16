# Upcoming release publishing

The public artist site and the release uploader are separate Next.js apps:

- Public artist site: the repository root, `https://kaxxynaero.darakutech.name.ng`.
- Private uploader: [`uploading/`](uploading), intended for `https://uploading.kaxxynaero.darakutech.name.ng`.

The uploader sends submissions to the artist site's protected API. D1 stores release details, and R2 stores uploaded artwork as WebP, so both appear on the public `/upcoming` page. Artwork is converted in the uploader when selected, then checked for the WebP file signature by the API before storage. Current Spotify cover artwork is also stored locally as WebP under `public/releases/`. The uploader is not linked from the public site.

## 1. Create and bind D1 on the artist site

Run this once from the repository root:

```sh
npx wrangler d1 create kaxxy-upcoming-releases
```

Copy the returned database ID into the root `wrangler.jsonc` under `d1_databases`:

```jsonc
"d1_databases": [
  {
    "binding": "RELEASES_DB",
    "database_name": "kaxxy-upcoming-releases",
    "database_id": "PASTE_THE_ID_FROM_WRANGLER_HERE",
    "migrations_dir": "migrations"
  }
]
```

Apply the migration:

```sh
npx wrangler d1 migrations apply kaxxy-upcoming-releases --remote
```

For local development, use the same migration with `--local`.

Create the R2 bucket used for uploaded cover artwork:

```sh
npx wrangler r2 bucket create kaxxy-upcoming-artwork
```

The root `wrangler.jsonc` already declares the `UPCOMING_ARTWORKS` binding to this bucket. The artist Worker serves stored images from its `/api/artwork/...` route rather than exposing the bucket directly.

## 2. Set the protected publishing key

Generate a long random token and save it as a secret on the **artist site Worker**:

```sh
openssl rand -hex 32
npx wrangler secret put RELEASE_ADMIN_TOKEN
```

The uploader prompts for this token when publishing. It is sent only with the submission and cleared after a successful save. For local development, set it in the ignored root `.dev.vars` file.

The root `wrangler.jsonc` allows `https://uploading.kaxxynaero.darakutech.name.ng`. If you choose a different host, update `UPLOADING_ORIGIN` there to match the exact uploader origin.

## 3. Deploy the uploader as a separate site

Create a second Cloudflare Workers Builds project from this repository with:

- Root directory: `uploading`
- Build command: `npx opennextjs-cloudflare build`
- Deploy command: `npx opennextjs-cloudflare deploy`
- Custom domain: `uploading.kaxxynaero.darakutech.name.ng` (or the host you select)

Set `NEXT_PUBLIC_RELEASE_API_URL` to `https://kaxxynaero.darakutech.name.ng/api/upcoming` if the artist site uses that URL. Next.js reads this variable during the uploader build. The current default already points to that URL. The uploader converts selected images to WebP before sending them to the artist Worker, which stores the WebP file in R2.

The `wrangler` CLI in this workspace is not authenticated, so the D1 database and second Cloudflare project/domain still need account access to provision. Cloudflare D1 requires a database ID in the Worker binding configuration.
