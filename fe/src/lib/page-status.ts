import type { AstroGlobal } from 'astro';

/** Sets the status and the matching CDN cache policy: only successful pages are cached. */
export function setPageStatus(response: AstroGlobal['response'], status: 200 | 404 | 503): void {
  response.status = status;
  response.headers.set(
    'Cache-Control',
    status === 200 ? 'public, s-maxage=300, stale-while-revalidate=86400' : 'no-store'
  );
}
