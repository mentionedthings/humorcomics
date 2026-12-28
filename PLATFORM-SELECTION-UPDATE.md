# Platform-specific sharing link update

The create form now lets the admin select Facebook, Pinterest, or both platforms.
Only the selected platform fields are active and validated. The server stores the
selected platforms, returns only the selected share URLs, and rejects requests to
an unselected share route with 404.

## Apply the D1 migration

Run this against the same D1 database bound to the Worker as `DB`:

```bash
npx wrangler d1 migrations apply humsurf-db --remote
```

Use the exact database name from `wrangler.toml` if it differs. This migration
adds a `platforms` column with a default of `facebook,pinterest`, so existing
links continue to work on both platforms.

If migrations were previously applied manually rather than through Wrangler,
Wrangler may report the initial schema migration as pending. The initial schema
uses `CREATE TABLE IF NOT EXISTS` and is safe to apply before this additive
migration; review the output and ensure migration 0002 is applied.

## Form behaviour

- Facebook only: Facebook title is required; Pinterest fields are disabled.
- Pinterest only: Pinterest title is required; Facebook fields are disabled.
- Both: Facebook title is required; Pinterest title can reuse the Facebook title.
- No platform selected: the form cannot submit.
