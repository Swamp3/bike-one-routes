import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getActiveRoutes, getImageUrl, getRouteByShortId } from '../src/lib/appwrite.ts';

const respond = (body: unknown, status = 200) => async () => Response.json(body, { status });

test('a half-filled row still renders and unsafe links are dropped', async (t) => {
  t.mock.method(globalThis, 'fetch', respond({ rows: [{ shortId: 7, stravaUrl: 'javascript:alert(1)' }] }));
  const route = await getRouteByShortId(7);
  assert.ok(route);
  assert.equal(route.distance, 0);
  assert.equal(route.title, '');
  assert.equal(route.stravaUrl, null);
  assert.equal(getImageUrl(route), null);
});

test('no row is not found, a failed request is an error', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', respond({ rows: [] }));
  assert.equal(await getRouteByShortId(999999), null);

  fetchMock.mock.mockImplementation(respond({ message: 'boom' }, 500));
  await assert.rejects(getActiveRoutes(), /500/);

  fetchMock.mock.mockImplementation(respond({}));
  await assert.rejects(getActiveRoutes(), /Unexpected/);
});
