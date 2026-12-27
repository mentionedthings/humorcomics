# HumSurf — Cloudflare deployment (important)

## Why the dashboard uploader rejects this project

HumSurf is a **SvelteKit application**, not a folder of ready-to-serve static files. It has a build step and a `wrangler.toml` Worker configuration. Cloudflare's **Upload and deploy / Upload your static files** screen is for static assets and cannot build or deploy this project. This is expected; it is not a source-code error.

Deploy it as a **Cloudflare Worker using Wrangler** (or connect the Git repository to Workers Builds). Do not upload the `src/` folder or the ZIP through the static uploader.

## Image hosting (no R2 required)

This version does not use Cloudflare R2. Upload preview images to your existing WordPress Media Library (for example ComicsConnoisseurs.com), copy the direct public HTTPS image URL, and paste it into the Facebook or Pinterest image URL field in HumSurf. The image URL is stored in D1. Make sure the image is publicly accessible without login.

## Requirements

- Node.js 20 or newer
- npm
- A Cloudflare account with Workers and D1 enabled

## Windows PowerShell / Command Prompt

Extract the ZIP, open a terminal in the folder that contains `package.json` and `wrangler.toml`, then run:

```powershell
npm install
npx wrangler login
npx wrangler d1 create humsurf-db
```

Copy the `database_id` printed by the D1 command. Open `wrangler.toml` and replace the placeholder value `00000000-0000-0000-0000-000000000001` with that real ID. Keep `database_name = "humsurf-db"` and `binding = "DB"` unchanged.

Initialize the remote database:

```powershell
npx wrangler d1 execute humsurf-db --remote --file=./migrations/0001_initial.sql
npx wrangler secret put LINK_GEN_PASSWORD
```

When prompted for the secret, enter a strong admin password. Then build and deploy:

```powershell
npm run deploy
```

The `deploy` script already runs `npm run build` followed by `wrangler deploy`. You can also run those commands separately:

```powershell
npm run build
npx wrangler deploy
```

## macOS / Linux

Use the same commands in a terminal from the project root.

## After deployment

- Wrangler prints the deployed `workers.dev` URL.
- Open that URL and test the admin login, link creation, preview image URLs and redirect.
- Keep `LINK_GEN_PASSWORD` secret. Do not put it in `wrangler.toml`, source files, or a public repository.
- If you change the D1 schema later, apply the new migration with Wrangler.

## Alternative: deploy from Git

Connect the GitHub repository to Cloudflare Workers Builds. Set the build command to `npm run build` and the deploy command to `npx wrangler deploy`. The repository must include the Wrangler configuration and the correct D1 database ID. Configure `LINK_GEN_PASSWORD` as a Worker secret in Cloudflare.

## Important distinction

- **Static upload:** suitable for plain HTML/CSS/JS assets only; not the HumSurf SvelteKit source project.
- **Workers + Wrangler:** correct deployment target for this project because it runs server routes, uses D1 binding and needs a build step.
