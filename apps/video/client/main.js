// Video department frontend — jQuery.
import $ from 'jquery';
import './legacy.css';
import { addToCart } from '@northridge/shared/cart.js';
import { mountCartBadge } from '@northridge/shared/cart-ui.js';
import { renderCatalogRows, renderDetailPage } from './render.js';

mountCartBadge();

// Keep the loaded page's items around so Add-to-cart can look them up.
let currentItems = [];

function renderPager(page, totalPages) {
  if (totalPages <= 1) return '';
  let html = '<ul class="pagination-legacy">';
  html +=
    '<li class="' +
    (page === 1 ? 'disabled' : '') +
    '"><a href="#" data-page="' +
    (page - 1) +
    '">&laquo; Prev</a></li>';
  for (let p = 1; p <= totalPages; p++) {
    html +=
      '<li class="' +
      (p === page ? 'active' : '') +
      '"><a href="#" data-page="' +
      p +
      '">' +
      p +
      '</a></li>';
  }
  html +=
    '<li class="' +
    (page === totalPages ? 'disabled' : '') +
    '"><a href="#" data-page="' +
    (page + 1) +
    '">Next &raquo;</a></li>';
  html += '</ul>';
  return html;
}

async function loadCatalog(page) {
  const res = await fetch('/video/api/products?page=' + (page || 1));
  if (!res.ok) throw new Error('Failed to load catalog: ' + res.status);
  const data = await res.json();
  currentItems = data.items;

  const rows = renderCatalogRows(data.items);

  const $app = $('#app');
  $app.html(
    '<h1 class="legacy-h1">Video</h1>' +
      '<p>DVDs, VHS, players and TVs. <span class="text-muted-legacy">(' +
      data.total +
      ' items)</span></p>' +
      '<div class="panel-legacy">' +
      '<div class="panel-heading-legacy">Video Catalog</div>' +
      '<div class="list-legacy">' + rows + '</div>' +
      '</div>' +
      renderPager(data.page, data.totalPages),
  );
}

const $app = $('#app');

// Add-to-cart (delegated).
$app.on('click', 'button.add', function () {
  const sku = $(this).closest('.list-item-legacy').data('sku');
  const item = currentItems.find(function (i) {
    return i.sku === sku;
  });
  if (item) {
    addToCart({
      sku: item.sku,
      title: item.title,
      price_cents: item.price_cents,
    });
  }
});

// Pager (delegated).
$app.on('click', '.pagination-legacy a', function (e) {
  e.preventDefault();
  const $li = $(this).parent();
  if ($li.hasClass('disabled') || $li.hasClass('active')) return;
  const page = parseInt($(this).attr('data-page'), 10);
  window.scrollTo(0, 0);
  loadCatalog(page).catch(function (err) {
    $app.text(String(err));
  });
});

// Detail add-to-cart (delegated; button carries its own data).
$app.on('click', 'button.detail-add', function () {
  const $btn = $(this);
  addToCart({
    sku: $btn.attr('data-sku'),
    title: $btn.attr('data-title'),
    price_cents: parseInt($btn.attr('data-price'), 10),
  });
});

async function loadDetail(sku) {
  const res = await fetch('/video/api/products/' + encodeURIComponent(sku));
  if (res.status === 404) {
    $app.html(
      '<div class="alert-legacy" style="display:block">That item could not be found. ' +
        '<a href="/video/">Back to Video</a>.</div>',
    );
    return;
  }
  if (!res.ok) throw new Error('Failed to load: ' + res.status);
  const item = await res.json();

  $app.html(renderDetailPage(item));
}

// Route on the path: /video/<SKU> shows a detail page, otherwise the catalog.
function route() {
  const m = window.location.pathname.match(/^\/video\/(VID-[^/]+)\/?$/);
  const work = m ? loadDetail(m[1]) : loadCatalog(1);
  work.catch(function (err) {
    $app.text(String(err));
  });
}

route();


