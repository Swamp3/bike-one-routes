export function formatDistance(distance: number): string {
  return `${distance.toFixed(1)} km`;
}

export function formatElevation(elevation: number): string {
  return `${elevation}m`;
}

export function formatTime(timeInMilliseconds: number): string {
  const timeInMinutes = Math.round(timeInMilliseconds / 60000);
  const hours = Math.floor(timeInMinutes / 60);
  const minutes = timeInMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}min` : `${minutes}min`;
}

export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    // the server runs in UTC
    timeZone: 'Europe/Berlin',
  });
}

export function gpxFileName(title: string): string {
  return `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.gpx`;
}

/** The numeric `shortId` from a URL segment, or `null` if it is not a whole number. */
export function parseShortId(raw: string | undefined): number | null {
  const id = raw === undefined ? NaN : Number(raw);
  return Number.isSafeInteger(id) ? id : null;
}

/** `value` if it is an http(s) URL, else `null`. Astro does not sanitise `href`, so `javascript:` must not pass. */
export function webUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !URL.canParse(value)) return null;
  return /^https?:$/.test(new URL(value).protocol) ? value : null;
}
