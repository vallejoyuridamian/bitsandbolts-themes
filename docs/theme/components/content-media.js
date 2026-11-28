import { buttonMarkup } from './button.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function externalAttributes(model = {}) {
  return model.external ? ' target="_blank" rel="noopener noreferrer"' : '';
}

export function spotlightMediaMarkup(model = {}) {
  return `<figure class="bb-spotlight-media" aria-label="${escapeHtml(model.label ?? model.media?.alt ?? 'Featured media')}">
        <img src="${escapeHtml(model.media?.src)}" alt="${escapeHtml(model.media?.alt)}" loading="lazy" />
      </figure>`;
}

export function storeBadgesMarkup(model = {}) {
  const items = (model.items ?? []).map((item) => `<a class="bb-store-badge" href="${escapeHtml(item.href)}"${externalAttributes(item)}>
          <img src="${escapeHtml(item.image?.src)}" alt="${escapeHtml(item.image?.alt)}" loading="lazy" />
        </a>`).join('\n        ');
  return `<div class="bb-store-badge-list" aria-label="${escapeHtml(model.label ?? 'Store downloads')}">
        ${items}
      </div>`;
}

export function mediaSetPickerMarkup({ label, headingMarkup, choicesLabel, previewLabel, actionLabel }) {
  return `<section class="bb-media-set" data-bb-media-set data-bb-media-set-pending aria-label="${escapeHtml(label)}">
    ${headingMarkup}
    <div class="bb-media-set__body">
      <div class="bb-media-set__choices" data-bb-media-set-choices role="group" aria-label="${escapeHtml(choicesLabel)}"></div>
      <div class="bb-media-set__set" data-bb-media-set-preview role="group" aria-label="${escapeHtml(previewLabel)}"></div>
      ${buttonMarkup({ appearance: 'neon', label: actionLabel, disabled: true, attributes: { 'data-bb-media-set-action': true } })}
    </div>
  </section>`;
}

export function mediaSetChoicesMarkup(items) {
  return items.map(({ id, name, thumbnailWidth, thumbnailHeight }) => {
    if (![thumbnailWidth, thumbnailHeight].every(n => Number.isSafeInteger(n) && n > 0)) {
      throw new TypeError('Media set thumbnails require positive dimensions.');
    }
    return `<button type="button" class="bb-media-set__choice bb-media-card bb-media-card--reduced is-selectable"
        style="--bb-media-set-strip-width:${thumbnailWidth}" data-bb-media-set-choice="${escapeHtml(id)}" aria-label="${escapeHtml(name)}" aria-pressed="false">
      <img alt="" width="${thumbnailWidth}" height="${thumbnailHeight}" decoding="sync" draggable="false">
    </button>`;
  }).join('');
}
