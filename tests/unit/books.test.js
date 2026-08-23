// Books vertical API tests — exercise the handler against the seeded DB.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleBooksApi } from '../../apps/books/api/index.ts';
import { makeReq, makeRes } from './_helpers.js';

function getPage(page, genre) {
  const res = makeRes();
  const params = new URLSearchParams({ page: String(page) });
  if (genre !== undefined) params.set('genre', genre);
  handleBooksApi(makeReq('GET', '/books/api/products?' + params), res);
  return res.json();
}

function allItems(genre) {
  const first = getPage(1, genre);
  let items = [...first.items];
  for (let p = 2; p <= first.totalPages; p++) {
    items.push(...getPage(p, genre).items);
  }
  return items;
}

test('GET /books/api/health reports ok', () => {
  const res = makeRes();
  const handled = handleBooksApi(makeReq('GET', '/books/api/health'), res);
  assert.equal(handled, true);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.json(), { status: 'ok', vertical: 'books' });
});

test('GET /books/api/products returns a paginated envelope', () => {
  const body = getPage(1);
  assert.equal(body.pageSize, 12);
  assert.ok(body.total > 12, 'seeded catalog should span multiple pages');
  assert.equal(body.items.length, 12);
  assert.equal(body.totalPages, Math.ceil(body.total / 12));
  for (const item of body.items) {
    assert.match(item.sku, /^BK-/);
    assert.equal(typeof item.title, 'string');
    assert.equal(typeof item.price_cents, 'number');
  }
});

test('a multi-author book flattens its authors into one string', () => {
  const multi = allItems().find((i) => i.authors && i.authors.includes(','));
  assert.ok(multi, 'expected at least one multi-author book');
  assert.ok(multi.authors.split(',').length >= 2);
});

test('GET /books/api/genres returns sorted genres represented in the catalog', () => {
  const res = makeRes();
  handleBooksApi(makeReq('GET', '/books/api/genres'), res);
  const { genres } = res.json();
  const representedGenres = [
    ...new Set(allItems().map((item) => item.genre).filter(Boolean)),
  ].sort();

  assert.equal(res.statusCode, 200);
  assert.deepEqual(genres, representedGenres);
  assert.ok(genres.length > 1);
});

test('GET /books/api/products filters items, totals, and pages by genre', () => {
  const genre = allItems().find((item) => item.genre).genre;
  const expectedItems = allItems().filter((item) => item.genre === genre);
  const body = getPage(1, genre);
  const items = allItems(genre);

  assert.ok(expectedItems.length > 0);
  assert.equal(body.total, expectedItems.length);
  assert.equal(body.totalPages, Math.max(1, Math.ceil(body.total / body.pageSize)));
  assert.deepEqual(items, expectedItems);
  assert.ok(items.every((item) => item.genre === genre));
});

test('an unknown book genre returns a valid empty page', () => {
  const body = getPage(3, 'Not a real genre');

  assert.deepEqual(body.items, []);
  assert.equal(body.total, 0);
  assert.equal(body.page, 1);
  assert.equal(body.totalPages, 1);
});

test('GET /books/api/products/:sku returns a single product', () => {
  const first = getPage(1).items[0];
  const res = makeRes();
  const handled = handleBooksApi(
    makeReq('GET', '/books/api/products/' + first.sku),
    res,
  );
  assert.equal(handled, true);
  assert.equal(res.statusCode, 200);
  assert.equal(res.json().sku, first.sku);
});

test('GET /books/api/products/:sku 404s for an unknown sku', () => {
  const res = makeRes();
  handleBooksApi(makeReq('GET', '/books/api/products/BK-999999'), res);
  assert.equal(res.statusCode, 404);
  assert.equal(res.json().error, 'not_found');
});

test('unknown books route is not handled', () => {
  const res = makeRes();
  const handled = handleBooksApi(makeReq('GET', '/books/api/nope'), res);
  assert.equal(handled, false);
});
