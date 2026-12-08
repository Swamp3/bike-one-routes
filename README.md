# Bike One Routes

A modern web application for managing and displaying cycling routes for "Bike One Feierabendrunden" (after-work bike rides). The application helps cycling groups organize their routes, with random route selection to keep rides exciting and varied.

## Repository layout

| Directory | Purpose |
| --------- | ------- |
| [`fe/`](fe/) | **Frontend**: Astro site, server-rendered on Vercel. Reads the public Appwrite REST API. Run all UI commands from here. |
| [`be/`](be/) | **Backend / ops**: Self-hosted Appwrite `docker-compose.yml` + `.env` running on the server. |
| [`tools/route-admin/`](tools/route-admin/) | **Ops scripts**: Regenerates a route's map thumbnail from its GPX track, and recomputes its distance/elevation/estimated time. Appwrite **server** SDK. |

## Features

- **Route Gallery**: Display cycling routes with thumbnails, distances, and elevation data
- **Random Selection**: Routes are randomly selected on-site to add excitement
- **Strava / Komoot**: Direct links for detailed navigation
- **Responsive Design**: Works on desktop and mobile
- **Design system**: Bike One tokens and fonts (Space Grotesk, Inter), light and dark following the browser setting

## Tech stack

- **Frontend** (`fe/`): Astro 7 (server output, `@astrojs/vercel`), TypeScript, SCSS, Leaflet on the route page. No UI framework
- **Data**: Appwrite (database + storage); instance is **self-hosted** (see [`be/`](be/))
- **Package manager**: pnpm

## Getting started

### Prerequisites

- Node.js 24
- pnpm
- Self-hosted Appwrite instance and its IDs in `fe/src/lib/appwrite.ts`

### Frontend

```bash
cd fe
pnpm install
pnpm start
```

Open `http://localhost:4321/`.

The Appwrite **endpoint**, **project ID**, database, table and bucket IDs are one `config` object in [`fe/src/lib/appwrite.ts`](fe/src/lib/appwrite.ts). The routes table and the files are publicly readable, so there is no API key.

### Build and deploy

```bash
cd fe
pnpm build
```

Vercel (root directory `fe/`) renders the pages on request. Successful pages are cached on the CDN for 5 minutes and then refreshed in the background, so a new or changed route needs no rebuild. The build output lands in `fe/.vercel/output/`; the adapter has no local preview server, use the Vercel preview deployment instead.

### Tests and checks

```bash
cd fe
pnpm test    # node --test
pnpm check   # astro check
```

### Design system

Tokens and fonts are a copy of `bike-one-shop/design-system/dist` in `fe/src/styles/design-system/`. Do not edit the copy by hand.

```bash
cd fe
pnpm design:sync   # update the copy (expects ../../bike-one-shop, or pass the dist path)
pnpm design        # no colour literals, raw font sizes or unknown tokens in src/
```

Map thumbnails use the same tokens; regenerate them with `tools/route-admin` after a colour change.

### Backend (self-hosted Appwrite)

The [`be/`](be/) directory contains the `docker-compose.yml` and `.env` used to run Appwrite on the server. Deploy it with:

```bash
cd be
docker compose up -d
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request
