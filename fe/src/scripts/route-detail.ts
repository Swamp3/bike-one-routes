// Client code of the detail page: the copy-link button and the Leaflet map with the GPX track.
import { tokens } from '../styles/design-system/tokens.mjs';

type LatLng = [number, number];

const GERMANY: LatLng = [51.1657, 10.4515];

function parseGpxTrack(gpxText: string): LatLng[] {
  const doc = new DOMParser().parseFromString(gpxText, 'application/xml');
  if (doc.querySelector('parsererror')) return [];

  const pointsOf = (tag: 'trkpt' | 'rtept'): LatLng[] =>
    Array.from(doc.getElementsByTagName(tag), (node): LatLng => [
      parseFloat(node.getAttribute('lat') ?? ''),
      parseFloat(node.getAttribute('lon') ?? ''),
    ]).filter(([lat, lon]) => Number.isFinite(lat) && Number.isFinite(lon));

  const track = pointsOf('trkpt');
  return track.length > 0 ? track : pointsOf('rtept');
}

/** Draws the map and returns the message to show if the track could not be drawn. */
async function renderMap(container: HTMLElement, gpxUrl: string | undefined): Promise<string | null> {
  const { default: L } = await import('leaflet');
  // the plugin reads the global
  Object.assign(window, { L });
  await import('leaflet-polylinedecorator');

  const map = L.map(container, { scrollWheelZoom: false, preferCanvas: true });

  // Leaflet caches its container size and would leave gaps after a window resize.
  let resizeTimer: number | undefined;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => map.invalidateSize(), 150);
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  if (!gpxUrl) {
    map.setView(GERMANY, 6);
    return 'Keine GPX-Datei für diese Route verfügbar.';
  }

  const response = await fetch(gpxUrl);
  if (!response.ok) throw new Error(`GPX request failed: ${response.status}`);
  const points = parseGpxTrack(await response.text());
  const start = points[0];
  const end = points[points.length - 1];

  if (!start || !end) {
    map.setView(GERMANY, 6);
    return 'GPX-Datei enthält keine Track-Punkte.';
  }

  const polyline = L.polyline(points, {
    color: tokens['--accent'],
    weight: 4,
    opacity: 0.9,
  }).addTo(map);

  // direction arrows: a wide surface-coloured pass first, so they stand out on the track
  for (const [color, weight] of [
    [tokens['--surface'], 6],
    [tokens['--accent'], 3],
  ] as const) {
    L.polylineDecorator(polyline, {
      patterns: [
        {
          offset: '4%',
          repeat: '8%',
          symbol: L.Symbol.arrowHead({
            pixelSize: 12,
            polygon: false,
            pathOptions: {
              stroke: true,
              color,
              weight,
              opacity: 1,
              fill: false,
              lineCap: 'round',
              lineJoin: 'round',
            },
          }),
        },
      ],
    }).addTo(map);
  }

  map.fitBounds(polyline.getBounds(), { padding: [20, 20] });

  const marker = (point: LatLng, fillColor: string | undefined, label: string) =>
    L.circleMarker(point, {
      radius: 7,
      color: tokens['--surface'],
      weight: 2,
      fillColor,
      fillOpacity: 1,
    })
      .addTo(map)
      .bindTooltip(label);

  marker(start, tokens['--ok'], 'Start');
  if (points.length > 1) marker(end, tokens['--header-bg'], 'Ziel');

  setTimeout(() => map.invalidateSize(), 0);
  return null;
}

document.querySelector('.copy-link')?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
  } catch (err) {
    console.error('Error copying share link:', err);
  }
});

const container = document.querySelector<HTMLElement>('.hero-map');
const errorBox = document.querySelector<HTMLElement>('.map-error');

if (container && errorBox) {
  const showError = (message: string | null): void => {
    errorBox.textContent = message;
    errorBox.hidden = message === null;
  };

  renderMap(container, container.dataset['gpxUrl']).then(showError, (err: unknown) => {
    console.error('Error rendering map:', err);
    showError('Karte konnte nicht geladen werden.');
  });
}
