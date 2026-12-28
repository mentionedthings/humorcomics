# Cloudflare Pages deployment (separate from Workers)

This branch is prepared for a separate Cloudflare Pages project. It does not change the existing `main` branch or the existing `humorcomics` Worker deployment.

## Pages project settings

Create a NEW Pages project from this GitHub repository:

- Repository: `mentionedthings/humorcomics`
- Production branch: `pages-deploy`
- Framework preset: `SvelteKit`
- Build command: `npm run build`
- Build output directory: `.svelte-kit/cloudflare`
- Root directory: `/`

The existing SvelteKit app uses `@sveltejs/adapter-cloudflare`, which generates the Pages-compatible output in `.svelte-kit/cloudflare`.

## Required Pages bindings and secrets

In the new Pages project, open Settings > Functions > Bindings.

Add a D1 database binding:

- Variable name: `DB`
- Database: select the EXISTING D1 database used by the current app (the database shown in the Cloudflare dashboard as `humor-comics`).
- Do not create a new database and do not change or delete the existing Worker binding.

In Settings > Variables and Secrets, add this secret for Production (and Preview if you want preview deployments to work):

- `LINK_GEN_PASSWORD`: use the same admin password as the current Worker.

The app reads `platform.env.DB` and `platform.env.LINK_GEN_PASSWORD`, so the binding names must match exactly.

## Deploy and verify

After saving settings, trigger a deployment. Verify all of the following on the new `*.pages.dev` hostname before sharing it:

1. Dashboard login works.
2. Existing D1 links appear (the new Pages project must use the same D1 database).
3. Create Facebook-only and Pinterest-only links.
4. Open both share URLs and verify the preview metadata and five-second redirect.
5. Confirm click events are recorded.

## Important safety notes

- Keep the current Workers project and its `workers.dev` hostname active until every test above passes.
- Do not delete, rename, or alter the existing D1 database.
- The `wrangler.toml` file is retained for the existing Workers deployment. Use the Pages dashboard build settings above for this separate Pages project.
- If the Pages build fails, inspect its build log before changing adapter or Wrangler configuration. Do not change the existing `main` branch to troubleshoot the Pages deployment.
- Cloudflare Pages generates the `pages.dev` subdomain from the Pages project name. Choose `humorcomics` when creating the Pages project, if that name is available.
