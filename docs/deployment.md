# Deployment

The [deployment guide](https://www.ownyourwebsite.app/docs/deploy?project=agency)
leads you through hosting step by step. This page explains how the site behaves
during and after a deploy.

## License key

The site needs exactly one environment variable: `LICENSE_KEY`. It arrives by
email right after the purchase. The same key opens the admin panel at `/admin`.

The site checks the key with our license server about once an hour. If the
server cannot be reached, the site keeps working. Without a valid key visitors
see the page "License Required" instead of the site.

A license covers one domain: the first real one you connect in Vercel. Test
addresses such as `localhost` and `*.vercel.app` do not count. Write to
support@ownyourwebsite.app to move the license to another domain.

## What a build does

The template does not use a database, Prisma, migrations, or seed scripts. Its
source of truth is the versioned `content/config.json` and `content/work.json`
files in this repository.

The production `build` command validates both files against the schemas in
`content/schema/` before running `next build`. Invalid JSON, unsupported fields,
invalid themes/icons, and duplicate portfolio IDs fail the deployment with an
exact content path. Run `npm run content:validate` locally before pushing CMS or
manual JSON changes.

Browser CMS validation uses checked-in Ajv standalone validators, so schemas
are not compiled with `eval` at runtime. After changing a schema, regenerate
them with `npm run content:generate`; `npm run content:check` and the build
validation fail if the generated file is stale.

## Protect the admin sign-in

Configure an external hosting/WAF rate-limit rule for `POST /api/admin/login`
before publishing the admin route. A practical starting threshold is five
attempts per IP in 15 minutes; test both allowed and blocked requests after
deployment. Ensure requests cannot bypass the rule through an unprotected
hosting origin. The template has no limit of its own, because it has no database
or Redis where it could count the attempts.

Security headers, including a Content Security Policy, are configured in
`next.config.ts`. Re-test the public site and the admin panel before tightening
the policy or adding third-party scripts.

## Hosting plans

Vercel Hobby is appropriate for personal, non-commercial demos and previews.
Use Vercel Pro or another commercially permitted host for a production business
site. Hosting, domains, GitHub, and other external providers may have their own
plans, limits, and fees.

## Supported versions

Use Node.js 22 (the exact tested release is recorded in `.nvmrc`) and npm 10.
Install the committed dependency graph with `npm ci`; keep `package-lock.json`
with the purchased source. The included Template CI workflow validates JSON
content, runs tests, TypeScript and lint, and performs a production build without
a database or provider setup.

## Run it on your computer

You need Node.js 22 and a license key.

```sh
cp .env.example .env     # paste your key as LICENSE_KEY
npm ci
npm run dev              # http://localhost:3000
```
