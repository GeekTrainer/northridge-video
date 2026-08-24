function priceUSD(cents) {
  return '$' + (cents / 100).toFixed(2);
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderCatalogRows(items) {
  return items
    .map(function (item) {
      const meta = item.starring
        ? item.format + ' \u00b7 ' + item.starring
        : item.format + (item.genre ? ' \u00b7 ' + item.genre : '');
      return (
        '<div class="list-item-legacy" data-sku="' +
        escapeHtml(item.sku) +
        '">' +
        '<div>' +
        '<div class="li-title"><a class="detail-link-legacy" href="/video/' +
        escapeHtml(item.sku) +
        '">' +
        escapeHtml(item.title) +
        '</a></div>' +
        '<div class="li-meta">' +
        escapeHtml(meta) +
        '</div>' +
        '</div>' +
        '<div class="li-actions">' +
        '<span class="li-price">' +
        priceUSD(item.price_cents) +
        '</span> ' +
        '<button class="btn-legacy add" type="button">Add to cart</button>' +
        '</div>' +
        '</div>'
      );
    })
    .join('');
}

function detailRow(label, value) {
  if (!value) return '';
  return (
    '<div class="detail-row-legacy"><span class="detail-label-legacy">' +
    label +
    '</span><span>' +
    escapeHtml(value) +
    '</span></div>'
  );
}

export function renderDetailPage(item) {
  return (
    '<p><a href="/video/">&laquo; Back to Video</a></p>' +
    '<div class="panel-legacy">' +
    '<div class="panel-heading-legacy">' +
    escapeHtml(item.title) +
    '</div>' +
    '<div class="panel-body-legacy">' +
    (item.description ? '<p>' + escapeHtml(item.description) + '</p>' : '') +
    detailRow('Starring', item.starring) +
    detailRow('Director', item.director) +
    detailRow('Studio', item.studio) +
    detailRow('Genre', item.genre) +
    detailRow('Format', item.format) +
    detailRow('Released', item.release_date) +
    detailRow('SKU', item.sku) +
    '<div class="detail-buy-legacy">' +
    '<span class="li-price">' +
    priceUSD(item.price_cents) +
    '</span> ' +
    '<button class="btn-legacy detail-add" type="button" data-sku="' +
    escapeHtml(item.sku) +
    '" data-title="' +
    escapeHtml(item.title) +
    '" data-price="' +
    escapeHtml(item.price_cents) +
    '">Add to cart</button>' +
    '</div>' +
    '</div>' +
    '</div>'
  );
}
