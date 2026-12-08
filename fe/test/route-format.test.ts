import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  formatDate,
  formatDistance,
  formatElevation,
  formatTime,
  gpxFileName,
  parseShortId,
  webUrl,
} from '../src/lib/route-format.ts';

test('formats distance, elevation and time', () => {
  assert.equal(formatDistance(68.27), '68.3 km');
  assert.equal(formatElevation(43), '43m');
  assert.equal(formatTime(8_192_400), '2h 17min');
  assert.equal(formatTime(2_700_000), '45min');
});

test('formats the date in German time, not in the server time zone', () => {
  assert.equal(formatDate('2026-09-16T11:50:56.150+00:00'), '16.09.2026');
  assert.equal(formatDate('2026-12-31T23:30:00.000+00:00'), '01.01.2027');
});

test('builds a safe GPX file name', () => {
  assert.equal(gpxFileName('BikeOne FAR 6 - RR SüdOst'), 'bikeone_far_6___rr_s_dost.gpx');
});

test('parses route ids', () => {
  assert.equal(parseShortId('1'), 1);
  assert.equal(parseShortId('41'), 41);
  for (const raw of [undefined, 'abc', '1.5', '1a', '1e300', 'Infinity']) {
    assert.equal(parseShortId(raw), null, String(raw));
  }
});

test('lets only http(s) links through', () => {
  assert.equal(webUrl('https://www.komoot.com/tour/1'), 'https://www.komoot.com/tour/1');
  for (const value of ['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,x', '/x', '', null]) {
    assert.equal(webUrl(value), null, String(value));
  }
});
