// Server-side reads of the public Appwrite REST API. No SDK, no API key.
import { webUrl } from './route-format.ts';

const config = {
  endpoint: 'https://appwrite.melmo.eu/v1',
  projectId: '69eb57930038abac17b3',
  databaseId: '6854f4e1002a5444cd36',
  routesTableId: '6854f508002dfc11534b',
  /** Fallback bucket when a row has no explicit `storageBucket`. */
  defaultBucketId: 'routes',
} as const;

export interface Route {
  shortId: number;
  title: string;
  distance: number;
  elevation: number;
  /** Milliseconds. */
  estimatedTime: number;
  $updatedAt: string;
  stravaUrl: string | null;
  komootUrl: string | null;
  storageBucket: string | null;
  /** File ID of the map thumbnail inside the bucket. */
  mapThumbnailId: string | null;
  /** File ID of the GPX track inside the bucket. */
  gpxId: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

const text = (value: unknown): string | null => (typeof value === 'string' && value ? value : null);
const number = (value: unknown): number => (typeof value === 'number' ? value : 0);

// A half-filled row must not take the whole server-rendered page down.
function toRoute(row: Record<string, unknown>): Route {
  return {
    shortId: number(row['shortId']),
    title: text(row['title']) ?? '',
    distance: number(row['distance']),
    elevation: number(row['elevation']),
    estimatedTime: number(row['estimatedTime']),
    $updatedAt: text(row['$updatedAt']) ?? '',
    stravaUrl: webUrl(row['stravaUrl']),
    komootUrl: webUrl(row['komootUrl']),
    storageBucket: text(row['storageBucket']),
    mapThumbnailId: text(row['mapThumbnailId']),
    gpxId: text(row['gpxId']),
  };
}

async function listRoutes(...queries: object[]): Promise<Route[]> {
  const url = new URL(
    `${config.endpoint}/tablesdb/${config.databaseId}/tables/${config.routesTableId}/rows`
  );
  for (const query of queries) url.searchParams.append('queries[]', JSON.stringify(query));

  const response = await fetch(url, {
    headers: { 'X-Appwrite-Project': config.projectId },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Appwrite request failed: ${response.status}`);

  const body: unknown = await response.json();
  if (!isRecord(body) || !Array.isArray(body['rows'])) {
    throw new Error('Unexpected Appwrite response');
  }
  return body['rows'].filter(isRecord).map(toRoute);
}

/** All active routes, ordered by shortId. */
export function getActiveRoutes(): Promise<Route[]> {
  return listRoutes(
    { method: 'equal', attribute: 'active', values: [true] },
    { method: 'orderAsc', attribute: 'shortId' },
    { method: 'limit', values: [100] }
  );
}

/** One route by its numeric `shortId`, active or not, or `null` if there is none. */
export async function getRouteByShortId(shortId: number): Promise<Route | null> {
  const [route] = await listRoutes(
    { method: 'equal', attribute: 'shortId', values: [shortId] },
    { method: 'limit', values: [1] }
  );
  return route ?? null;
}

function fileUrl(route: Route, fileId: string | null, action: 'view' | 'download'): string | null {
  if (!fileId) return null;
  const bucket = encodeURIComponent(route.storageBucket ?? config.defaultBucketId);
  return `${config.endpoint}/storage/buckets/${bucket}/files/${encodeURIComponent(fileId)}/${action}?project=${config.projectId}`;
}

/** Public URL of the route's thumbnail image, or `null` if not set. */
export function getImageUrl(route: Route): string | null {
  return fileUrl(route, route.mapThumbnailId, 'view');
}

/** Public URL of the route's GPX file, or `null` if not set. */
export function getGpxUrl(route: Route): string | null {
  return fileUrl(route, route.gpxId, 'download');
}
