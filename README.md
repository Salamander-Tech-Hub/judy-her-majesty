# Judy, Her Majesty

Hackathon adjudication on Cloudflare Workers. Organizers create a Judy, invite judges by email, and read averaged rankings. Sign-in is Cloudflare Access one-time PIN. Data lives in D1.

## Local development

```bash
npm install
cp .dev.vars.example .dev.vars
npx wrangler d1 migrations apply judy --local
npm run dev
```

Open http://localhost:3000. The bar at the top switches the local email so you can act as the creator and then as an invited judge. `.dev.vars` is ignored outside local dev.

## Deploy

`wrangler.jsonc` binds D1 as `DB` and serves `judy.salamandertechhub.com` with `workers_dev` disabled. Production reads `Cf-Access-Jwt-Assertion` and checks it against `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD`.

```bash
npx wrangler d1 migrations apply judy --remote
npm run deploy
npx wrangler secret put CF_ACCESS_TEAM_DOMAIN
npx wrangler secret put CF_ACCESS_AUD
```

Production is a self-hosted Access application on `judy.salamandertechhub.com`. The team domain is `salamandertechhub.cloudflareaccess.com`, sign-in is a one-time PIN, and `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD` are already set on the Worker. Use the secret commands above only to rotate them. App rules still limit each campaign to its creator and invited adjudicators.
