# HumSurf Social Link Manager

SvelteKit application for creating Facebook and Pinterest sharing links, rendering server-side Open Graph metadata, and tracking outbound clicks. It uses Cloudflare Workers and D1 only; **Cloudflare R2 is not required**.

## Requirements

- Node.js 20+
- Cloudflare account with Workers and D1 access

## Image hosting (no R2)

Upload preview images to your existing WordPress Media Library (for example ComicsConnoisseurs.com). Copy the direct, public HTTPS image URL and paste it into the Facebook or Pinterest image URL field. The URL is saved in D1. Images must be publicly accessible without login or hotlink restrictions.

## Local setup

1. Install dependencies: `npm install`.
2. Copy `.dev.vars.example` to `.dev.vars` and set a strong `LINK_GEN_PASSWORD`.
3. Create the local D1 schema: `npx wrangler d1 execute humsurf-db --local --file=./migrations/0001_initial.sql`.
4. Run `npm run dev`.

## Cloudflare deployment

1. Create D1: `npx wrangler d1 create humsurf-db`.
2. Replace the placeholder `database_id` in `wrangler.toml` with the returned ID.
3. Apply the schema remotely: `npx wrangler d1 execute humsurf-db --remote --file=./migrations/0001_initial.sql`.
4. Set the admin password: `npx wrangler secret put LINK_GEN_PASSWORD`.
5. Build and deploy: `npm run deploy`.

For Git-connected Workers Builds, use build command `npm run build` and deploy command `npx wrangler deploy`. The repository must contain the real D1 database ID in `wrangler.toml`.

## Features

- Password-protected admin dashboard.
- Separate Facebook and Pinterest titles, descriptions and public image URLs.
- D1-backed saved links and click event history.
- Outbound click analytics by source, device, country and referrer host.
- Server-rendered Open Graph / Twitter metadata for social crawlers.
- Human-readable interstitial page and measured outbound redirect at `/go/:slug`.
- No R2 bucket, R2 subscription, or R2 billing required.

## Analytics notes

Clicks are recorded only when a visitor follows the explicit Continue button. Recognized social preview crawlers are excluded. Browser source attribution uses referrer and optional `utm_source`; country is read from Cloudflare's `CF-IPCountry` header. This is aggregate operational analytics, not person-level tracking.

## Deployment warning

Do not use Cloudflare Dashboard's **Upload and deploy / Upload your static files** flow. This is a SvelteKit Worker and needs a build. Deploy with Wrangler or connect the Git repository to Workers Builds.

## Platform-specific link creation

The admin form supports Facebook-only, Pinterest-only, or both-platform links. Only selected platform fields are enabled and validated. The server stores the selected channels and returns only the corresponding share URL; unselected share endpoints return 404. Existing links remain enabled on both platforms by default.

After updating the application, apply the additive migration to the same D1 database bound as `DB`:

```bash
npx wrangler d1 migrations apply humsurf-db --remote
```

Use the database name configured in `wrangler.toml` if it differs. See [PLATFORM-SELECTION-UPDATE.md](./PLATFORM-SELECTION-UPDATE.md) for details.
