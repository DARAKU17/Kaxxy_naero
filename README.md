# Kaxxy_naero

The standalone official music site for **Kaxxy_naero**, deployed separately from the DarakuTech portfolio to `kaxxynaero.darakutech.name.ng`.

## Local development

```bash
npm install
npm run dev
```

Run `npm run lint`, `npm run typecheck`, and `npm run build` before release. `npm run build:cf` creates the OpenNext Cloudflare Worker output in `.open-next`. Use `npm run preview:cf` to test the Worker locally.

## Release content

Add only confirmed release information to `lib/releases.ts`. The structure supports artwork, dates, descriptions, official streaming links, ownership, production, songwriting, collaborators, sample/loop disclosures, instrumental licences, and distribution details. Empty states are intentional until this information is supplied.

## Cloudflare deployment

This is a separate Worker named `kaxxy-naero`; it must not replace the existing `darakutech` Worker. The name matches the Worker target configured in Cloudflare Builds.

1. Set the Cloudflare build command to `npm run build:cf` and the deploy command to `npx wrangler deploy`. The build command must run OpenNext so it creates `.open-next/worker.js` and `.open-next/assets` before Wrangler deploys. Keep Cloudflare's build command separate from `npm run build`, since OpenNext invokes the latter internally. This statically generated site does not use ISR, so it does not need the `WORKER_SELF_REFERENCE` service binding that blocked the initial deployment.
2. From this directory, authenticate with `npx wrangler login` if needed, then run `npm run deploy:cf` to build and publish the Worker.
3. In Cloudflare Dashboard, open **Workers & Pages → kaxxy-naero → Settings → Domains & Routes**, then add the custom domain `kaxxynaero.darakutech.name.ng`.
4. If the `darakutech.name.ng` zone is active in the same Cloudflare account, Cloudflare creates/manages the proxied DNS record. If it is not, add the DNS record Cloudflare provides at the authoritative DNS host and complete the verification flow.
5. Confirm `https://kaxxynaero.darakutech.name.ng` resolves to `kaxxy-naero`, while `darakutech.name.ng` continues to resolve to the existing `darakutech` Worker.

The main DarakuTech application links to the music site with the production subdomain. This link works after the custom domain is attached; until then, it will not resolve publicly.
