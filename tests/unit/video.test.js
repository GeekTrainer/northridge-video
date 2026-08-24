// Video department tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleVideoApi } from '../../apps/video/api/index.js';
import {
  renderCatalogRows,
  renderDetailPage,
} from '../../apps/video/client/render.js';
import { makeReq, makeRes } from './_helpers.js';

test('GET /video/api/health reports ok', () => {
  const res = makeRes();
  const handled = handleVideoApi(makeReq('GET', '/video/api/health'), res);
  assert.equal(handled, true);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.json(), { status: 'ok', vertical: 'video' });
});

test('GET /video/api/products returns a non-empty page of items', () => {
  const res = makeRes();
  handleVideoApi(makeReq('GET', '/video/api/products'), res);
  assert.equal(res.statusCode, 200);
  assert.ok(res.json().items.length > 0);
});

test('GET /video/api/products/:sku returns a single product', () => {
  const res = makeRes();
  handleVideoApi(makeReq('GET', '/video/api/products/VID-000002'), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.json().sku, 'VID-000002');
});

const markupPayload = '<strong>Injected heading</strong>';
const attributePayload = 'VID-000999" onclick="alert(1)';
const pricePayload = '1299" onmouseover="alert(2)';

function videoWithMarkup() {
  return {
    sku: attributePayload,
    title: markupPayload,
    format: 'dvd',
    genre: markupPayload,
    director: markupPayload,
    studio: markupPayload,
    starring: markupPayload,
    release_date: markupPayload,
    description: markupPayload,
    price_cents: pricePayload,
  };
}

test('Video catalog renders database text literally', () => {
  const html = renderCatalogRows([videoWithMarkup()]);

  assert.doesNotMatch(html, /<strong>Injected heading<\/strong>/);
  assert.doesNotMatch(html, /onclick="alert\(1\)"/);
  assert.match(html, /&lt;strong&gt;Injected heading&lt;\/strong&gt;/);
  assert.match(html, /VID-000999&quot; onclick=&quot;alert\(1\)/);
});

test('Video detail renders database text literally', () => {
  const html = renderDetailPage(videoWithMarkup());

  assert.doesNotMatch(html, /<strong>Injected heading<\/strong>/);
  assert.doesNotMatch(html, /onclick="alert\(1\)"/);
  assert.doesNotMatch(html, /onmouseover="alert\(2\)"/);
  assert.match(html, /&lt;strong&gt;Injected heading&lt;\/strong&gt;/);
  assert.match(html, /VID-000999&quot; onclick=&quot;alert\(1\)/);
  assert.match(html, /1299&quot; onmouseover=&quot;alert\(2\)/);
});
