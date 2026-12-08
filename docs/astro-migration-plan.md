# Plan: migrate `fe/` from Angular to Astro

## Goal

Replace the client-rendered Angular app with a server-rendered Astro site that looks and behaves the same.

Why: pages arrive with their content and link-preview tags already in the HTML, `fe/middleware.ts` and its duplicated code go away, much less JavaScript is shipped, and the stack matches `bike-one-shop/website`.

## Decisions

- **Server rendering with CDN cache** (`output: 'server'`, `@astrojs/vercel`). A new route shows up after the cache expires, with no rebuild or webhook.
- **The app stays in `fe/`**, so the Vercel project's root directory does not change.
- **pnpm stays.** Pin exact versions of `astro` (7.x) and `@astrojs/vercel`. Set `engines.node` so Vercel uses a supported Node version.
- **No UI framework.** Plain `.astro` components and small `<script>` blocks.
- **No Appwrite browser SDK.** The server calls the public REST API with `fetch`, as `middleware.ts` does today. No API key.
- Branch: `feature/astro-migration`, stacked on `feature/design-system`.

## Behaviour that must not change

| Area | Requirement |
| --- | --- |
| URLs | `/routes` and `/routes/<shortId>` stay as they are. Printed QR codes point to `https://bike-one-routes.vercel.app/routes/<id>`. `/` and unknown paths redirect to `/routes`. |
| List | Active routes only, ordered by `shortId`, limit 100. Thumbnail or `route-placeholder.svg`, title, distance, elevation, time, updated date, Strava, Komoot and GPX actions, empty state. |
| Detail | Looked up by `shortId` (not filtered by `active`, as today). Leaflet map with the GPX track, direction arrows, start and end markers, tooltips, no scroll-wheel zoom, re-measure on resize, the three map error messages. Copy-link button. Disabled Strava and Komoot buttons when there is no URL. |
| Not found | A non-numeric or unknown id shows "Route nicht gefunden" with HTTP status 404. |
| Errors | If Appwrite fails, show "Fehler beim Laden" with a retry link, HTTP status 503, not cached. |
| Link previews | Same `title`, `description`, `og:*` and `twitter:*` tags as `middleware.ts` produces for a route, and the baseline tags from `index.html` elsewhere. Exactly one set per page. |
| Caching | Successful pages: `public, s-maxage=300, stale-while-revalidate=86400`. 404 and 503: `no-store`. |
| Design | The tokens, fonts and styles from `feature/design-system`, including light and dark following the browser setting and the `theme-color` and `color-scheme` meta tags. |
| Changelog | Version button on every page opens the changelog from `/CHANGELOG.md`. Use a native `<dialog>`. |
| Analytics | Vercel Web Analytics stays. |

## Steps

1. **Scaffold** Astro in `fe/`: `astro.config.mjs`, `tsconfig.json` (strict), `package.json` scripts (`dev`/`start`, `build`, `preview`, `test`, `design`, `design:sync`, `changelog`). Remove Angular, RxJS, Karma, Jasmine, the Appwrite SDK, `@vercel` packages that are no longer used, `angular.json`, `tsconfig.app.json`, `tsconfig.spec.json`, `src/main.ts`, `src/index.html`, `src/app/`, `src/environments/`, and `src/types/` if unused.
2. **Library**: `src/lib/appwrite.ts` (one config object, `getActiveRoutes`, `getRouteByShortId`, image and GPX URLs) and `src/lib/route-format.ts`. `formatDate` must pass `timeZone: 'Europe/Berlin'`, because the server runs in UTC.
3. **Layout and pages**: a base layout (head, meta tags, global styles, changelog dialog, analytics), `/routes`, `/routes/[id]`, the `/` redirect and a catch-all redirect. Route titles are untrusted data: rely on Astro's escaping and do not use `set:html` with them.
4. **Map**: move `renderMap` and `parseGpxTrack` into a client script. Load Leaflet only on the detail page. `leaflet-polylinedecorator` needs `window.L` before it is imported. Map colours keep coming from `tokens.mjs`.
5. **Delete** `middleware.ts`. Update `vercel.json`: Astro framework, no SPA rewrite, no custom output directory, long cache only for hashed build assets (not for `public/` files with stable names).
6. **Tooling**: `check-design.mjs` also scans `.astro` files. `sync-design.mjs` keeps working unchanged. `tools/route-admin` still imports `fe/src/styles/design-system/tokens.mjs`; update its comment that refers to the Angular component.
7. **Tests**: `node --test` for the formatters, the GPX file name and the route id parsing. This replaces `app.spec.ts`.
8. **Docs and version**: update `README.md` and `.gitignore`. Version 1.3.0.

## Verification

- `pnpm test`, `pnpm design`, `pnpm build` and `astro check` pass.
- `tools/route-admin` still type-checks.
- Against the running dev server: status codes and cache headers for `/`, `/routes`, `/routes/1`, `/routes/999999`, `/routes/abc`; meta tags in the raw HTML of a route.
- Screenshots of list, detail and changelog dialog, light and dark, desktop and phone width, with no horizontal scroll and no console errors.
- After pushing: check the Vercel preview deployment (build, Node version, cache headers, link preview, analytics). This cannot be verified locally.

## Rollback

The change is on its own branch. After a merge, reverting the merge commit or promoting the previous Vercel deployment restores the Angular app.

## Out of scope

New features, design changes, regenerating thumbnails, changes to Appwrite data or to `bike-one-shop`.
