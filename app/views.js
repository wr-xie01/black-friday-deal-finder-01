// Rendering for Bargain Beacon: the deal list and the deal detail page.
// Every deal carries: id, title, store, category, price, was, url, checked,
// source, and optionally group (same product at another store) and note
// (a code or condition a shopper needs to use the deal).

export function discountOf(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savingOf(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function money(n) {
  const parts = Number(n).toFixed(2).split(".");
  return "$" + parts[0] + (parts[1] === "00" ? "" : "." + parts[1]);
}

// The "really a deal" signal. A discount alone is not the whole story:
// a lowest-ever price named by a source beats a big cut on an inflated
// list price, and a small cut is a routine sale, not a bargain.
export function verdictOf(deal) {
  const off = discountOf(deal);
  if (deal.lowestEver) return { key: "newlow", label: "New low — lowest price yet" };
  if (off >= 50) return { key: "strong", label: "Deep cut — " + off + "% off" };
  if (off >= 30) return { key: "strong", label: "Strong deal — " + off + "% off" };
  if (off >= 15) return { key: "decent", label: "Decent deal — " + off + "% off" };
  return { key: "routine", label: "Routine sale — only " + off + "% off" };
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return months[d.getUTCMonth()] + " " + d.getUTCDate() + ", " + hh + ":" + mm + " UTC";
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function dealCard(deal) {
  const v = verdictOf(deal);
  const off = discountOf(deal);
  return (
    '<li class="deal-card">' +
    '<div class="deal-top"><span class="store-badge">' + esc(deal.store) + '</span>' +
    '<span class="category">' + esc(deal.category) + '</span></div>' +
    '<h2 class="deal-title"><a href="#/deal/' + esc(deal.id) + '">' + esc(deal.title) + '</a></h2>' +
    '<div class="prices"><span class="sale">' + money(deal.price) + '</span>' +
    (deal.was ? '<span class="was">' + money(deal.was) + '</span>' : "") +
    (off > 0 ? '<span class="off">−' + off + '%</span>' : "") + '</div>' +
    '<span class="verdict verdict-' + v.key + '">' + esc(v.label) + '</span>' +
    (deal.note ? '<p class="verdict-note">' + esc(deal.note) + '</p>' : "") +
    '<p class="deal-meta">Checked ' + checkedLabel(deal.checked) + ' · ' + esc(deal.source) + '</p>' +
    '<a class="deal-link" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + ' &rarr;</a>' +
    '</li>'
  );
}

export function renderList(root, deals, summary) {
  if (!deals.length) {
    root.innerHTML =
      '<p class="summary">' + esc(summary) + '</p>' +
      '<div class="empty"><p>No deals match those filters. Try clearing the search or lowering the minimum discount.</p></div>';
    return;
  }
  root.innerHTML =
    '<p class="summary">' + esc(summary) + '</p>' +
    '<ul class="deal-grid">' + deals.map(dealCard).join("") + '</ul>';
}

export function renderDetail(root, deal, others) {
  const v = verdictOf(deal);
  const off = discountOf(deal);
  let compare = "";
  if (others && others.length) {
    compare =
      '<div class="compare"><h2>Same product at other stores</h2><ul>' +
      others.map(function (o) {
        return '<li><a href="#/deal/' + esc(o.id) + '">' + esc(o.store) + ' — ' + money(o.price) +
          (o.was ? ' (was ' + money(o.was) + ')' : '') + '</a></li>';
      }).join("") + '</ul></div>';
  }
  root.innerHTML =
    '<a class="back-link" href="#/">&larr; All deals</a>' +
    '<article class="detail">' +
    '<div class="deal-top"><span class="store-badge">' + esc(deal.store) + '</span>' +
    '<span class="category">' + esc(deal.category) + '</span></div>' +
    '<h1>' + esc(deal.title) + '</h1>' +
    '<div class="prices"><span class="sale">' + money(deal.price) + '</span>' +
    (deal.was ? '<span class="was">' + money(deal.was) + '</span>' : "") +
    (off > 0 ? '<span class="off">−' + off + '%</span>' : "") + '</div>' +
    '<p><span class="verdict verdict-' + v.key + '">' + esc(v.label) + '</span></p>' +
    (deal.lowestEver ? '<p>Price-tracking sources call this the lowest price this product has sold for.</p>' : '') +
    (deal.note ? '<p><strong>To use it:</strong> ' + esc(deal.note) + '</p>' : "") +
    '<p>You save ' + money(savingOf(deal)) + ' against the usual price of ' + money(deal.was) + '.</p>' +
    '<p class="deal-meta">Price checked ' + checkedLabel(deal.checked) + ' at ' + esc(deal.source) + '.</p>' +
    '<p><a class="deal-link" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + ' &rarr;</a></p>' +
    compare +
    '</article>';
}
