# Upcoming release publishing

The public artist site and the release uploader are separate Next.js apps:

- Public artist site: the repository root, `https://kaxxynaero.darakutech.name.ng`.
- Private uploader: [`uploading/`](uploading), intended for `https://uploading.kaxxynaero.darakutech.name.ng`.

The uploader sends submissions to the artist site's protected API. D1 stores release details, and Workers KV stores uploaded artwork as WebP, so both appear on the public `/upcoming` page. Artwork is converted in the uploader when selected, then checked for the WebP file signature by the API before storage. Current Spotify cover artwork is also stored locally as WebP under `public/releases/`. The uploader is not linked from the public site.

Both sites are deployed. The D1 database (`kaxxy-upcoming-releases`) and KV namespace (`kaxxy-upcoming-artwork`) are provisioned and bound in the root `wrangler.jsonc`; the D1 migration has been applied. The uploader has its own Worker config at `uploading/wrangler.jsonc`.

## 1. Create and bind D1 on the artist site

The existing database is already created. To recreate it in another Cloudflare account, run this from the repository root:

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

The Workers KV namespace for uploaded cover artwork is configured in the root `wrangler.jsonc` under `kv_namespaces`.

The artist Worker serves stored images from its `/api/artwork/...` route.

## 2. Set the protected publishing key

The current token is stored in Cloudflare as a secret on the **artist site Worker** and in the ignored local file `.release-admin-token`. Read the local value when using the uploader; do not commit or share it. To rotate it, generate a new long random token and save it as a secret on the artist Worker:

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

Set `NEXT_PUBLIC_RELEASE_API_URL` to `https://kaxxynaero.darakutech.name.ng/api/upcoming` if the artist site uses that URL. Next.js reads this variable during the uploader build. The current default already points to that URL. The uploader converts selected images to WebP before sending them to the artist Worker, which stores the WebP file in Workers KV.

The Workers were deployed with Wrangler after authenticating with `npx wrangler login --device`. The command uses a short-lived verification code in the browser and avoids the local OAuth callback flow. Deploy from the repository root for the artist Worker, or from `uploading/` for the uploader Worker.
