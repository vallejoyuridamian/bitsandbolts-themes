import { rangeControlMarkup } from './range-control.js';
import { semanticIconMarkup } from './semantic-icons.js';
import { progressMarkup } from './progress.js';
export { measurePreviewCardGridWidth } from './preview-card-grid.js';
export { updateProgressPresentation } from './progress.js';

export const FLOATING_WINDOW_CONTENT_CHANGE_EVENT = 'bb:floating-window-content-change';

export function notifyFloatingWindowContentChange(target, { resetHeight = false } = {}) {
  if (typeof target?.dispatchEvent !== 'function') return false;
  const EventConstructor = target.ownerDocument?.defaultView?.CustomEvent ?? globalThis.CustomEvent;
  const event = typeof EventConstructor === 'function'
    ? new EventConstructor(FLOATING_WINDOW_CONTENT_CHANGE_EVENT, {
        bubbles: true,
        detail: { resetHeight: Boolean(resetHeight) }
      })
    : Object.assign(new Event(FLOATING_WINDOW_CONTENT_CHANGE_EVENT, { bubbles: true }), {
        detail: { resetHeight: Boolean(resetHeight) }
      });
  target.dispatchEvent(event);
  return true;
}

export function floatingWindowTaskMarkup({ id = 'task', title = 'Working' } = {}) {
  const heading = floatingWindowHeadingMarkup({ id, title });
  return `<div class="bb-floating-window-content bb-floating-task" data-floating-window-size="content" tabindex="-1" data-floating-window-initial-focus="focus" aria-labelledby="${heading.titleId}">${heading.headingMarkup}<div class="bb-floating-window-content__body">${progressMarkup({ id })}<p class="bb-progress__label" data-task-detail hidden></p></div><div class="bb-floating-window-content__actions" role="group" aria-label="Task actions"><button class="bb-workspace-control-button" type="button" data-task-close>Cancel</button><button class="bb-workspace-control-button" type="button" data-task-download hidden>Download</button></div></div>`;
}

function escapeHtml(value = '') {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function floatingWindowHeadingMarkup({ description = '', id, title, backLabel = 'Back',
  backAttribute = 'data-bb-floating-window-back', navigationHeader = false,
  showBack = false, specimen = false }) {
  const titleId = escapeHtml(`${id}Title`);
  const descriptionId = escapeHtml(`${id}Description`);
  const descriptionMarkup = description
    ? `<p id="${descriptionId}" class="bb-floating-window-content__copy">${escapeHtml(description)}</p>`
    : '';
  const backMarkup = showBack
    ? `<button class="bb-floating-window-content__back bb-workspace-control-button bb-workspace-control-button--plain-icon" type="button" aria-label="${escapeHtml(backLabel)}" title="${escapeHtml(backLabel)}" ${backAttribute}${specimen ? ' tabindex="-1"' : ''}><span class="bb-workspace-control-icon" aria-hidden="true">${semanticIconMarkup('arrow_back')}</span></button>`
    : '';
  const navigationClass = navigationHeader || showBack ? ' bb-floating-window-content__head--back' : '';
  return {
    describedBy: description ? ` aria-describedby="${descriptionId}"` : '',
    descriptionMarkup,
    headingMarkup: `<header class="bb-floating-window-content__head${navigationClass}">${backMarkup}<h2 id="${titleId}" class="bb-floating-window-content__title">${escapeHtml(title)}</h2></header>`,
    titleId
  };
}

export function floatingWindowPanelMarkup({
  contentMarkup = '',
  description = '',
  preferredColumns = 0,
  fillHeight = false,
  id = 'bbFloatingPanel',
  showBack = false,
  size = 'default',
  title = 'Window'
} = {}) {
  const heading = floatingWindowHeadingMarkup({ description, id, title, showBack });
  const sizeAttribute = size === 'content' ? ' data-floating-window-size="content"' : '';
  const gridAttribute = preferredColumns > 0 ? ` data-floating-window-preferred-columns="${Math.floor(preferredColumns)}"` : '';
  const heightAttribute = fillHeight ? ' data-floating-window-fill-height="true"' : '';
  return `<div class="bb-floating-window-content bb-floating-panel"${sizeAttribute}${gridAttribute}${heightAttribute} aria-labelledby="${heading.titleId}"${heading.describedBy}>${heading.headingMarkup}${heading.descriptionMarkup}<div class="bb-floating-window-content__body" data-bb-floating-window-content-body>${contentMarkup}</div></div>`;
}

export function floatingWindowRangeControlsMarkup({ fields = [] } = {}) {
  const controls = (Array.isArray(fields) ? fields : []).map((field) => {
    const id = escapeHtml(field?.id || 'bbFloatingRange');
    const label = escapeHtml(field?.label || 'Value');
    const max = escapeHtml(field?.max ?? 100);
    const min = escapeHtml(field?.min ?? 0);
    const name = escapeHtml(field?.name || 'value');
    const step = escapeHtml(field?.step ?? 1);
    const unit = escapeHtml(field?.unit || '');
    const value = escapeHtml(field?.value ?? 0);
    return `<label class="bb-floating-range-field" for="${id}"><span class="bb-floating-range-field__head"><span class="bb-floating-range-field__label">${label}</span><output class="bb-floating-range-field__value" for="${id}" data-bb-floating-range-output>${value}${unit}</output></span>${rangeControlMarkup(`<input id="${id}" class="range-control bb-floating-range-field__input" name="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-bb-floating-range-input>`)}</label>`;
  }).join('');
  return `<div class="bb-floating-range-controls" data-bb-floating-range-controls>${controls}</div>`;
}

export function applyFloatingWindowFieldRowRecipe(node, { id = '' } = {}) {
  if (!node || typeof node !== 'object') return false;
  node.className = 'bb-floating-form__field-row';
  node.dataset.floatingWindowFormFieldRow = String(id || 'fields');
  return true;
}

export function applyFloatingWindowFieldRowErrorRecipe(node, { id = '' } = {}) {
  if (!node || typeof node !== 'object') return false;
  node.className = 'bb-floating-form__field-row-error';
  node.dataset.floatingWindowFormFieldRowError = String(id || 'fields');
  return true;
}

function secondaryActionMarkup(label, attribute, tabIndex, danger = false) {
  if (!label) return '';
  const dangerClass = danger ? ' bb-workspace-control-button--danger' : '';
  return `<button class="bb-workspace-control-button${dangerClass}" type="button" ${attribute}${tabIndex}>${escapeHtml(label)}</button>`;
}

export function floatingWindowFormMarkup({
  backLabel = 'Back',
  cancelDanger = false,
  cancelLabel = 'Cancel',
  confirmDanger = false,
  confirmLabel = 'Confirm',
  description = '',
  fieldsMarkup = '',
  id = 'bbFloatingForm',
  secondaryLabel = '',
  showBack = false,
  specimen = false,
  title = 'Complete form'
} = {}) {
  const heading = floatingWindowHeadingMarkup({ description, id, title, backLabel,
    backAttribute: 'data-bb-floating-form-back', navigationHeader: true, showBack, specimen });
  const tabIndex = specimen ? ' tabindex="-1"' : '';
  const cancelClass = cancelDanger ? ' bb-workspace-control-button--danger' : '';
  const confirmClass = confirmDanger ? ' bb-workspace-control-button--danger' : '';
  const secondary = secondaryActionMarkup(secondaryLabel, 'data-bb-floating-form-secondary', tabIndex);
  return `<form class="bb-floating-window-content bb-floating-form" data-floating-window-size="content" data-bb-floating-form aria-labelledby="${heading.titleId}"${heading.describedBy}>${heading.headingMarkup}${heading.descriptionMarkup}<div class="bb-floating-window-content__body bb-floating-form__fields" data-bb-floating-form-fields>${fieldsMarkup}</div><div class="bb-floating-form__error" data-bb-floating-form-error role="alert" hidden></div><div class="bb-floating-window-content__actions" role="group" aria-label="Form actions"><button class="bb-workspace-control-button${cancelClass}" type="button" data-bb-floating-form-cancel${tabIndex}>${escapeHtml(cancelLabel)}</button>${secondary}<button class="bb-workspace-control-button${confirmClass}" type="${specimen ? 'button' : 'submit'}" data-bb-floating-form-submit${tabIndex}>${escapeHtml(confirmLabel)}</button></div></form>`;
}

export function floatingWindowConfirmationMarkup({
  backLabel = 'Back',
  showBack = false,
  cancelLabel = 'Cancel',
  showCancel = true,
  confirmDanger = false,
  confirmLabel = 'Confirm',
  description = '',
  announce = false,
  helpLink = null,
  id = 'bbFloatingConfirmation',
  secondaryDanger = false,
  secondaryLabel = '',
  specimen = false,
  title = 'Confirm action'
} = {}) {
  const heading = floatingWindowHeadingMarkup({ description, id, title, backLabel,
    backAttribute: 'data-bb-confirm-back', showBack, specimen });
  const danger = confirmDanger ? ' bb-workspace-control-button--danger' : '';
  const tabIndex = specimen ? ' tabindex="-1"' : '';
  const confirmType = specimen ? 'button' : 'submit';
  const secondaryMarkup = secondaryActionMarkup(secondaryLabel, 'data-bb-confirm-secondary', tabIndex, secondaryDanger);
  const headingMarkup = heading.headingMarkup
    .replace('bb-floating-window-content__head', 'bb-floating-window-content__head bb-floating-confirm__head')
    .replace('bb-floating-window-content__title', 'bb-floating-window-content__title bb-floating-confirm__title');
  let descriptionMarkup = heading.descriptionMarkup.replace('<p ', announce ? '<p role="alert" ' : '<p ').replace(
    'bb-floating-window-content__copy',
    'bb-floating-window-content__copy bb-floating-confirm__copy'
  );
  const helpLabel = helpLink?.label ? escapeHtml(helpLink.label) : '';
  const inlineHelpIndex = helpLink?.inline && helpLabel ? descriptionMarkup.lastIndexOf(helpLabel) : -1;
  const helpClass = inlineHelpIndex >= 0 ? 'bb-floating-window-content__link'
    : 'bb-floating-window-content__copy bb-floating-confirm__copy';
  let helpMarkup = helpLink
    ? `<a class="${helpClass}" href="${escapeHtml(helpLink.href)}" data-bb-confirm-help${tabIndex}>${helpLabel}</a>`
    : '';
  if (inlineHelpIndex >= 0) {
    descriptionMarkup = descriptionMarkup.slice(0, inlineHelpIndex) + helpMarkup + descriptionMarkup.slice(inlineHelpIndex + helpLabel.length);
    descriptionMarkup = descriptionMarkup.replace('bb-floating-window-content__copy',
      'bb-floating-window-content__copy bb-floating-window-content__copy--prose');
    helpMarkup = '';
  }
  return `<form class="bb-floating-window-content bb-floating-confirm" data-floating-window-size="content" data-bb-confirm aria-labelledby="${heading.titleId}"${heading.describedBy}>${headingMarkup}${descriptionMarkup}${helpMarkup}<div class="bb-floating-window-content__actions bb-floating-confirm__actions" role="group" aria-label="Confirmation actions">${showCancel ? `<button class="bb-workspace-control-button" type="button" data-bb-confirm-cancel${tabIndex}>${escapeHtml(cancelLabel)}</button>` : ''}${secondaryMarkup}<button class="bb-workspace-control-button${danger}" type="${confirmType}" data-bb-confirm-submit${tabIndex}>${escapeHtml(confirmLabel)}</button></div></form>`;
}
