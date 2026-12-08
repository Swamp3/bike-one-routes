# Bike One Routes

A modern web application for managing and displaying cycling routes for "Bike One Feierabendrunden" (after-work bike rides). The application helps cycling groups organize their routes, with random route selection to keep rides exciting and varied.

## Repository layout

| Directory | Purpose |
| --------- | ------- |
| [`fe/`](fe/) | **Frontend**: Angular 20 app, `package.json`, SSR, Appwrite **client** SDK. Run all UI commands from here. |
| [`be/`](be/) | **Backend / ops**: Self-hosted Appwrite `docker-compose.yml` + `.env` running on the server. |
| [`tools/route-admin/`](tools/route-admin/) | **Ops scripts**: Regenerates a route's map thumbnail from its GPX track, and recomputes its distance/elevation/estimated time. Appwrite **server** SDK. |

## Features

- **Route Gallery**: Display cycling routes with thumbnails, distances, and elevation data
- **Random Selection**: Routes are randomly selected on-site to add excitement
- **Strava / Komoot**: Direct links for detailed navigation
- **Responsive Design**: Works on desktop and mobile
- **Design system**: Bike One tokens and fonts (Space Grotesk, Inter), light and dark following the browser setting

## Tech stack

- **Frontend** (`fe/`): Angular 20, standalone components, Appwrite Web SDK
- **Data**: Appwrite (database + storage); instance is **self-hosted** (see [`be/`](be/))
- **Package manager**: pnpm

## Getting started

### Prerequisites

- Node.js (LTS)
- pnpm
- Self-hosted Appwrite instance and IDs filled in `fe/src/environments/environment.ts`

### Frontend

```bash
cd fe
pnpm install
pnpm start
```

Open `http://localhost:4200/`.

Update [`fe/src/environments/environment.ts`](fe/src/environments/environment.ts) (and `environment.prod.ts` for production builds) with your Appwrite **endpoint** and **project ID**. Database and routes table IDs live in [`fe/src/lib/appwrite.ts`](fe/src/lib/appwrite.ts).

### Build

```bash
cd fe
pnpm run build
```

Output ends up in `fe/dist/bike-one-routes/browser/` and is deployed as a static SPA on Vercel (see [`fe/vercel.json`](fe/vercel.json)).

### Tests

```bash
cd fe
pnpm test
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
