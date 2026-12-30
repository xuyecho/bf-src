// Renders the deal cards and the single-deal detail view into #app.
// All prices, discounts and savings are computed here from the deal data,
// so a card can never show a discount that does not match its two prices.

import { DEALS, VERDICTS, CHECKED_LABEL } from "./deals.js";
import { discountPct, saveAmount, money } from "./filters.js";

function verdictBadge(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="verdict verdict-${deal.verdict}" title="${v.hint}">${v.label}</span>`;
}

function storeBadge(store) {
  return `<span class="store store-${store.toLowerCase().replace(/[^a-z]/g, "")}">${store}</span>`;
}

export function cardHtml(deal) {
  const pct = discountPct(deal);
  return `<article class="card" data-id="${deal.id}">
    <div class="card-top">${storeBadge(deal.store)}${verdictBadge(deal)}</div>
    <h3><a href="#/deal/${deal.id}">${deal.title}</a></h3>
    <p class="category">${deal.category}</p>
    <p class="prices"><span class="sale">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="pct">−${pct}%</span></p>
    <p class="save">You save ${money(saveAmount(deal))}</p>
    <p class="evidence">${deal.evidence}</p>
    ${deal.compare ? `<p class="compare">${deal.compare}</p>` : ""}
    <p class="checked">Checked ${CHECKED_LABEL} · Source: ${deal.source}</p>
    <a class="buy" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
  </article>`;
}

export function renderList(deals, stats) {
  if (deals.length === 0) {
    return `<section class="stats"><p><strong>0 deals</strong> match — try clearing a filter.</p></section>
      <p class="empty">Nothing matches those filters. Clear the search or lower the minimum discount.</p>`;
  }
  return `<section class="stats">
      <p><strong>${stats.count} deals</strong> shown · <strong>${money(stats.saved)}</strong> total savings · <strong>${stats.avg}%</strong> average discount</p>
    </section>
    <section class="grid">${deals.map(cardHtml).join("")}</section>`;
}

export function renderDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  if (!deal) {
    return `<p class="empty">That deal is not on this board. <a href="#/">Back to all deals</a>.</p>`;
  }
  const pct = discountPct(deal);
  const v = VERDICTS[deal.verdict];
  const related = DEALS.filter((d) => d.id !== id && d.category === deal.category).slice(0, 3);
  const relatedHtml =
    related.length === 0
      ? ""
      : `<h3>More ${deal.category} deals</h3>
    <section class="grid">${related.map(cardHtml).join("")}</section>`;
  return `<article class="detail">
    <p><a href="#/">&larr; All deals</a></p>
    <div class="card-top">${storeBadge(deal.store)}${verdictBadge(deal)}</div>
    <h2>${deal.title}</h2>
    <p class="category">${deal.category} · ${deal.store}</p>
    <p class="prices big"><span class="sale">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="pct">−${pct}%</span></p>
    <p class="save">You save ${money(saveAmount(deal))} (${pct}% off the usual price).</p>
    <h3>Is it really a deal?</h3>
    <p><strong>${v.label} — ${v.hint}.</strong> ${deal.evidence}</p>
    <h3>What to know before you buy</h3>
    <p>${deal.note}</p>
    ${deal.compare ? `<h3>Compared across stores</h3><p>${deal.compare}</p>` : ""}
    <h3>Where the price was checked</h3>
    <p>Checked ${CHECKED_LABEL}. Source: ${deal.source}. Prices can move during
    Black Friday — always confirm the price at checkout before you buy.</p>
    <a class="buy big" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
  </article>
  ${relatedHtml}`;
}
