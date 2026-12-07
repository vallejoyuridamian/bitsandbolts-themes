import { buttonMarkup, semanticActionButtonMarkup } from './button.js';
import { semanticIconMarkup } from './semantic-icons.js';

export const exampleShowcaseCompactWidth = 900;

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function socialPostPreviewMarkup({ author, avatarMarkup, caption, age, date, timestamp,
  engagement = [], slides = [], iconFamily, label = 'Example carousel post' }) {
  const icon = (role, className = '', label = '') => semanticIconMarkup(role, className, { family: iconFamily, label });
  const authorMarkup = `<strong>${escapeHtml(author)}</strong>
    ${icon('verified', 'bb-social-post-preview__badge', 'Sample verification badge')}`;
  const engagementMarkup = engagement.map(({ role, label, count }) => `<li>
    ${icon(role, '', count ? `${count} ${label}` : label)}
    ${count ? `<strong aria-hidden="true">${escapeHtml(count)}</strong>` : ''}
  </li>`).join('');
  const navigation = (label, direction) => semanticActionButtonMarkup({
    label, iconRole: 'submenu', size: 'compact', disabled: true,
    attributes: { 'data-social-slide-step': direction }
  });
  return `<article class="bb-social-post-preview bb-example-surface" aria-label="${escapeHtml(label)}">
    <header class="bb-social-post-preview__profile">
      <span class="bb-social-post-preview__avatar bb-skeleton">${avatarMarkup}</span>
      <span class="bb-social-post-preview__author">${authorMarkup}</span>
      <span class="bb-social-post-preview__time">${escapeHtml(age)}</span>
      ${icon('more_horiz', 'bb-social-post-preview__menu')}
    </header>
    <div class="bb-social-post-preview__media">
      <div class="bb-social-post-preview__image-frame">
        <div class="bb-social-post-preview__track bb-scrollbar--hidden" data-social-track aria-label="Carousel slides" tabindex="-1" inert>
          ${slides.join('')}
        </div>
        <div class="bb-social-post-preview__navigation" role="group" aria-label="Carousel navigation">
          ${navigation('Previous slide', -1)}
          ${navigation('Next slide', 1)}
        </div>
      </div>
      <div class="bb-social-post-preview__pagination" aria-hidden="true">
        ${slides.map((_slide, index) => `<span data-social-dot${index === 0 ? ' data-active' : ''}></span>`).join('')}
      </div>
      <span class="bb-social-post-preview__position" data-social-position role="status">Slide 1 of ${slides.length}</span>
    </div>
    <div class="bb-social-post-preview__details">
      <div class="bb-social-post-preview__caption">
        <p>
          <span class="bb-social-post-preview__author">${authorMarkup}</span>
          <span>${escapeHtml(caption)}</span>
        </p>
      </div>
      <ul class="bb-social-post-preview__engagement" aria-label="Sample engagement">${engagementMarkup}</ul>
      <time class="bb-social-post-preview__time bb-social-post-preview__date" datetime="${escapeHtml(timestamp)}">${escapeHtml(date)}</time>
    </div>
  </article>`;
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
