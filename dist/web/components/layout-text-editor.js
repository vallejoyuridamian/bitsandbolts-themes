import { rangeControlMarkup } from './range-control.js';
import { semanticActionButtonMarkup } from './button.js';
import { LAYOUT_GAP_PRESETS, normalizeLayoutGapPresetId } from './layout-spacing.js';
import { semanticIconMarkup } from './semantic-icons.js';
import { toolbarPopoverNumericFieldMarkup } from './toolbar-popover.js';
import { THEME_COLOR_SHADE_ROLES } from './theme-roles.js';
import { workspaceSectionSummaryMarkup } from './workspace-section.js';

const ROOT_CLASS = 'bb-layout-text-editor';
const PRESENTATIONS = new Set(['sidebar', 'toolbar']);
const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

export const LAYOUT_TEXT_EDITOR_MIXED_VALUE = '__bb_layout_text_editor_mixed__';
export const LAYOUT_ROUNDNESS_PRESETS = Object.freeze([
  Object.freeze({ id: 'sharp', label: 'Sharp', value: 0 }),
  Object.freeze({ id: 'soft', label: 'Soft', value: 25 }),
  Object.freeze({ id: 'rounded', label: 'Rounded', value: 50 }),
  Object.freeze({ id: 'pill', label: 'Pill', value: 100 })
]);

function escapeHtml(value = '') {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function attributesMarkup(attributes = {}) {
  return Object.entries(attributes)
    .filter(([name, value]) => (
      /^[A-Za-z_:][A-Za-z0-9:_.-]*$/.test(name)
      && value !== false
      && value !== null
      && value !== undefined
    ))
    .map(([name, value]) => value === true
      ? ` ${name}`
      : ` ${name}="${escapeHtml(value)}"`)
    .join('');
}

export { formFieldMarkup } from './form-field.js';

export function layoutTextEditorProjectColorAddMarkup({
  attributes = {},
  value = '#000000', label = 'Add color to project'
} = {}) {
  return `<label class="bb-color-swatch-add bb-workspace-add-tile bb-cut-corner-swatch" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"><input class="bb-color-swatch-add__input" type="color" value="${escapeHtml(value)}" aria-label="${escapeHtml(label)}"${attributesMarkup({ ...attributes, name: attributes.name ?? 'project-color' })}><span class="bb-workspace-control-icon" aria-hidden="true">${semanticIconMarkup('add')}</span></label>`;
}

export function syncLayoutTextEditorProjectColorPreview(control, color = '') {
  const tile = control?.matches?.('.bb-color-swatch-add')
    ? control
    : control?.closest?.('.bb-color-swatch-add');
  if (!tile?.dataset) return false;
  const resolvedColor = String(color || '').trim();
  const baselineColor = String(control?.defaultValue || '').trim();
  if (
    !HEX_COLOR_PATTERN.test(resolvedColor)
    || resolvedColor.toLowerCase() === baselineColor.toLowerCase()
  ) {
    delete tile.dataset.bbColorSwatchPreview;
    tile.style?.removeProperty?.('--bb-color-swatch-add-preview');
    return true;
  }
  tile.dataset.bbColorSwatchPreview = '';
  tile.style?.setProperty?.('--bb-color-swatch-add-preview', resolvedColor);
  return true;
}

export function layoutTextEditorOriginalColorMarkup({
  attributes = {},
  selected = false
} = {}) {
  return `<button type="button" class="theme-swatch bb-color-swatch-original bb-cut-corner-swatch" aria-label="Use original image colors" title="Original"${selected ? ' aria-pressed="true"' : ''}${attributesMarkup(attributes)}>${semanticIconMarkup('close')}</button>`;
}

export function layoutTextEditorNoColorMarkup({
  attributes = {},
  label = 'Use no color',
  selected = false
} = {}) {
  const resolvedLabel = String(label || 'Use no color');
  return `<button type="button" class="theme-swatch bb-color-swatch-original bb-cut-corner-swatch" aria-label="${escapeHtml(resolvedLabel)}" title="None"${selected ? ' aria-pressed="true"' : ''}${attributesMarkup(attributes)}>${semanticIconMarkup('close')}</button>`;
}

export function colorSwatchHelp({
  color = '',
  label = 'Color'
} = {}) {
  return `${String(label || 'Color').trim()}: ${String(color || '').trim().toUpperCase()}`;
}

export function layoutTextEditorColorSwatchMarkup({
  attributes = {},
  color = '',
  help = '',
  selected = false
} = {}) {
  const resolvedColor = String(color || '').trim();
  if (!HEX_COLOR_PATTERN.test(resolvedColor)) {
    throw new TypeError('Layout text editor color swatch requires a six-digit hex color.');
  }
  const resolvedHelp = String(help || '').trim() || resolvedColor;
  return `<button type="button" class="theme-swatch bb-cut-corner-swatch" aria-label="Use ${escapeHtml(resolvedHelp)}" title="${escapeHtml(resolvedHelp)}" style="--swatch:${escapeHtml(resolvedColor)}"${selected ? ' aria-pressed="true"' : ''}${attributesMarkup(attributes)}></button>`;
}

function layoutTextEditorColorPaletteRowMarkup({
  label = '',
  markup = '',
  shade = false
} = {}) {
  const resolvedMarkup = String(markup || '').trim();
  if (!resolvedMarkup) return '';
  return `<div class="bb-color-palette__row" role="group" aria-label="${escapeHtml(label)} colors"${shade ? ' data-bb-color-palette-shade hidden' : ''}><span class="bb-color-palette__label">${shade ? '' : escapeHtml(label)}</span><div class="bb-color-palette__swatches">${resolvedMarkup}</div></div>`;
}

export function layoutTextEditorColorPaletteMarkup({
  onTopMarkup = '',
  originalMarkup = '',
  originalLabel = 'Original',
  projectMarkup = '',
  themeMarkup = '',
  shadeRows = {}
} = {}) {
  const shades = { lighter: [], darker: [] };
  for (const [step, { direction, label }] of Object.entries(THEME_COLOR_SHADE_ROLES)) {
    const row = layoutTextEditorColorPaletteRowMarkup({ label, markup: shadeRows[step], shade: true });
    if (row) shades[direction].push(row);
  }
  const rows = [
    layoutTextEditorColorPaletteRowMarkup({ label: originalLabel, markup: originalMarkup }),
    ...shades.lighter.reverse(),
    layoutTextEditorColorPaletteRowMarkup({ label: 'Theme', markup: themeMarkup }),
    ...shades.darker,
    layoutTextEditorColorPaletteRowMarkup({ label: 'On top', markup: onTopMarkup }),
    layoutTextEditorColorPaletteRowMarkup({ label: 'Project', markup: projectMarkup })
  ].filter(Boolean);
  const footer = shades.lighter.length || shades.darker.length
    ? `<div class="bb-color-palette__footer bb-interface-controls"><div class="bb-segmented-control bb-segmented-control--popover bb-segmented-control--unfilled"><button class="bb-segmented-control__item" type="button" data-bb-color-palette-toggle aria-expanded="false">Expand palette</button></div></div>`
    : '';
  return `<div class="bb-color-palette">${rows.join('')}${footer}</div>`;
}

export function setLayoutTextEditorColorPaletteExpanded(button, expanded) {
  const root = button?.closest?.('.bb-color-palette');
  if (!root) return false;
  for (const row of root.querySelectorAll(':scope > [data-bb-color-palette-shade]')) row.hidden = !expanded;
  button.setAttribute('aria-expanded', String(expanded));
  button.textContent = expanded ? 'Collapse palette' : 'Expand palette';
  return true;
}

export function colorPaletteSectionMarkup({ label = '', paletteMarkup = '', attributes = {} } = {}) {
  return `<div class="bb-color-palette" role="group" aria-label="${escapeHtml(label)}"${attributesMarkup(attributes)}><span class="bb-color-palette__label">${escapeHtml(label)}</span><div data-color-palette-content>${paletteMarkup}</div></div>`;
}

export function layoutTextEditorIconButtonMarkup({
  attributes = {},
  disabled = false,
  iconFamily = '',
  iconRole = '',
  label = '',
  shortcut = ''
} = {}) {
  return semanticActionButtonMarkup({
    attributes,
    className: `${ROOT_CLASS}__icon-button`,
    disabled,
    help: shortcut ? `${label} (${shortcut})` : label,
    iconFamily,
    iconRole,
    label,
    recipe: 'workspace'
  });
}

export function layoutTextEditorNumericFieldMarkup({
  attributes = {},
  inline = false,
  label = '',
  max,
  min,
  step = 1,
  value
} = {}) {
  const inputAttributes = {
    'aria-label': attributes['aria-label'] ?? label,
    ...attributes,
    ...(Number.isFinite(Number(max)) ? { max: Number(max) } : {}),
    ...(Number.isFinite(Number(min)) ? { min: Number(min) } : {}),
    step: Number(step) || 1,
    ...(Number.isFinite(Number(value)) ? { value: Number(value) } : {})
  };
  if (inline) return toolbarPopoverNumericFieldMarkup({ label, attributes: inputAttributes });
  return `<label class="bb-layout-text-editor__size-control"><span class="bb-layout-text-editor__field-label">${escapeHtml(label)}</span><input class="bb-workspace-control-input" type="number"${attributesMarkup(inputAttributes)}></label>`;
}

export function layoutTextEditorRangeValueLabel(value, unit = '%') {
  return `${value}${unit ? ` ${unit}` : ''}`;
}

export function layoutTextEditorRangeFieldMarkup({
  attributes = {},
  label = '',
  max = 100,
  min = 0,
  step = 1,
  unit = '%',
  value = 100,
  valueLabel = null
} = {}) {
  const resolvedMin = Number.isFinite(Number(min)) ? Number(min) : 0;
  const resolvedMax = Number.isFinite(Number(max)) && Number(max) > resolvedMin
    ? Number(max)
    : resolvedMin + 100;
  const resolvedValue = Math.min(
    resolvedMax,
    Math.max(resolvedMin, Number.isFinite(Number(value)) ? Number(value) : resolvedMin)
  );
  return `<label class="bb-layout-text-editor__range-field"><span class="bb-layout-text-editor__range-head"><span class="bb-layout-text-editor__field-label">${escapeHtml(label)}</span><output class="bb-layout-text-editor__range-value" data-bb-layout-range-output>${escapeHtml(valueLabel ?? layoutTextEditorRangeValueLabel(resolvedValue, unit))}</output></span>${rangeControlMarkup(`<input class="range-control bb-layout-text-editor__range-control" type="range"${attributesMarkup({
    'aria-label': attributes['aria-label'] ?? label,
    ...attributes,
    max: resolvedMax,
    min: resolvedMin,
    step: Number(step) || 1,
    value: resolvedValue
  })}>`)}</label>`;
}

function layoutArrangeActionMarkup({ action = '', iconRole = '', label = '' } = {}) {
  return layoutTextEditorIconButtonMarkup({
    attributes: {
      'data-bb-layout-arrange-action': action
    },
    iconRole,
    label
  });
}

function layoutArrangeGroupMarkup({
  actions = [],
  label = '',
  role = ''
} = {}) {
  return `<div class="bb-layout-arrange-popover__group" role="group" aria-label="${escapeHtml(label)}"${role ? ` data-bb-layout-arrange-${escapeHtml(role)}` : ''}><span class="bb-layout-arrange-popover__label">${escapeHtml(label)}</span><div class="bb-layout-arrange-popover__actions">${actions.join('')}</div></div>`;
}

export function layoutTextEditorArrangePopoverMarkup({
  includeSelectionDistribution = false,
  includeViewportDistribution = false,
  layoutLabel = 'Screen'
} = {}) {
  const resolvedLayoutLabel = String(layoutLabel || 'Screen');
  const groups = [layoutArrangeGroupMarkup({
    label: 'Align',
    role: 'alignment',
    actions: [
      layoutArrangeActionMarkup({
        action: 'align-left',
        iconRole: 'align_selection_left',
        label: 'Align left edges'
      }),
      layoutArrangeActionMarkup({
        action: 'align-center-x',
        iconRole: 'align_selection_center_x',
        label: 'Align X centers to first selection'
      }),
      layoutArrangeActionMarkup({
        action: 'align-right',
        iconRole: 'align_selection_right',
        label: 'Align right edges'
      }),
      layoutArrangeActionMarkup({
        action: 'align-top',
        iconRole: 'align_selection_top',
        label: 'Align top edges'
      }),
      layoutArrangeActionMarkup({
        action: 'align-center-y',
        iconRole: 'align_selection_center_y',
        label: 'Align Y centers to first selection'
      }),
      layoutArrangeActionMarkup({
        action: 'align-bottom',
        iconRole: 'align_selection_bottom',
        label: 'Align bottom edges'
      })
    ]
  })];
  if (includeSelectionDistribution) {
    groups.push(layoutArrangeGroupMarkup({
      label: 'Distribute within selection',
      role: 'selection-distribution',
      actions: [
        layoutArrangeActionMarkup({
          action: 'distribute-selection-horizontal',
          iconRole: 'distribute_horizontal',
          label: 'Distribute horizontal gaps within selection'
        }),
        layoutArrangeActionMarkup({
          action: 'distribute-selection-vertical',
          iconRole: 'distribute_vertical',
          label: 'Distribute vertical gaps within selection'
        })
      ]
    }));
  }
  if (includeViewportDistribution) {
    groups.push(layoutArrangeGroupMarkup({
      label: `Distribute within ${resolvedLayoutLabel}`,
      role: 'viewport-distribution',
      actions: [
        layoutArrangeActionMarkup({
          action: 'distribute-viewport-horizontal',
          iconRole: 'distribute_horizontal',
          label: `Distribute horizontally within ${resolvedLayoutLabel}`
        }),
        layoutArrangeActionMarkup({
          action: 'distribute-viewport-vertical',
          iconRole: 'distribute_vertical',
          label: `Distribute vertically within ${resolvedLayoutLabel}`
        })
      ]
    }));
  }
  return `<div class="bb-layout-arrange-popover" data-bb-layout-arrange-popover>${groups.join('')}</div>`;
}

function layoutGeometryFieldMarkup({
  field = '',
  label = '',
  min,
  step = 1,
  unit = 'px',
  value = 0
} = {}) {
  const percent = unit === 'percent';
  return toolbarPopoverNumericFieldMarkup({
    attributes: {
      'aria-label': `${label} in ${percent ? 'percent' : 'pixels'}`,
      'data-bb-layout-geometry-field': field,
      ...(Number.isFinite(Number(min)) ? { min: Number(min) } : {}),
      step: Number(step) || 1,
      value: Number.isFinite(Number(value)) ? Number(value) : 0
    },
    label
  });
}

function layoutGeometryReferenceSwitchMarkup({
  axis = 'horizontal',
  options = [],
  value = ''
} = {}) {
  const resolvedAxis = axis === 'vertical' ? 'vertical' : 'horizontal';
  const buttons = options.map((option) => {
    const active = option.value === value;
    return `<button class="bb-segmented-control__item${active ? ' active' : ''}" type="button" aria-pressed="${active ? 'true' : 'false'}" data-bb-layout-geometry-reference-axis="${resolvedAxis}" data-bb-layout-geometry-reference="${option.value}">${option.label}</button>`;
  }).join('');
  return `<div class="bb-layout-geometry-popover__reference bb-layout-geometry-popover__reference--${resolvedAxis} bb-segmented-control bb-segmented-control--popover" role="group" aria-label="${resolvedAxis === 'horizontal' ? 'Horizontal' : 'Vertical'} position reference">${buttons}</div>`;
}

export function layoutTextEditorGeometryUnitMarkup({ unit = 'px', attributes = {}, className = '' } = {}) {
  const percent = unit === 'percent';
  return `<div class="bb-segmented-control bb-segmented-control--popover${className ? ` ${escapeHtml(className)}` : ''}" role="group" aria-label="Geometry units"${attributesMarkup(attributes)}><button class="bb-segmented-control__item${percent ? '' : ' active'}" type="button" aria-pressed="${percent ? 'false' : 'true'}" data-bb-layout-geometry-unit="px">px</button><button class="bb-segmented-control__item${percent ? ' active' : ''}" type="button" aria-pressed="${percent ? 'true' : 'false'}" data-bb-layout-geometry-unit="percent">%</button></div>`;
}

export function layoutTextEditorGeometryPopoverMarkup({
  geometry = null,
  reference = {},
  transform = null,
  unit = 'px',
  variant = 'rect'
} = {}) {
  const line = variant === 'line';
  const geometryFields = line ? ['x', 'y', 'dx', 'dy'] : ['x', 'y', 'width', 'height'];
  const hasGeometry = geometry
    && geometryFields.every((property) => (
      Number.isFinite(Number(geometry[property]))
    ));
  const resolvedUnit = unit === 'percent' ? 'percent' : 'px';
  const percent = resolvedUnit === 'percent';
  const horizontalReference = reference?.horizontal === 'right' ? 'right' : 'left';
  const verticalReference = reference?.vertical === 'bottom' ? 'bottom' : 'top';
  const unitSwitch = hasGeometry ? layoutTextEditorGeometryUnitMarkup({ unit: resolvedUnit, className: 'bb-layout-geometry-popover__units' }) : '';
  const referenceSwitches = hasGeometry
    ? `${layoutGeometryReferenceSwitchMarkup({ axis: 'horizontal', options: [{ label: 'Left', value: 'left' }, { label: 'Right', value: 'right' }], value: horizontalReference })}${layoutGeometryReferenceSwitchMarkup({ axis: 'vertical', options: [{ label: 'Top', value: 'top' }, { label: 'Bottom', value: 'bottom' }], value: verticalReference })}`
    : '';
  const positionRow = hasGeometry
    ? `<div class="bb-layout-geometry-popover__position"><div class="bb-layout-geometry-popover__fields">${layoutGeometryFieldMarkup({ field: 'x', label: 'X', step: percent ? 0.5 : 1, unit: resolvedUnit, value: geometry.x })}${layoutGeometryFieldMarkup({ field: 'y', label: 'Y', step: percent ? 0.5 : 1, unit: resolvedUnit, value: geometry.y })}</div>${unitSwitch}${referenceSwitches}</div>`
    : '';
  const sizeRow = hasGeometry
    ? `<div class="bb-layout-geometry-popover__fields">${line
      ? `${layoutGeometryFieldMarkup({ field: 'dx', label: 'dX', step: percent ? 0.5 : 1, unit: resolvedUnit, value: geometry.dx })}${layoutGeometryFieldMarkup({ field: 'dy', label: 'dY', step: percent ? 0.5 : 1, unit: resolvedUnit, value: geometry.dy })}`
      : `${layoutGeometryFieldMarkup({ field: 'width', label: 'Width', min: percent ? undefined : 1, step: percent ? 0.5 : 1, unit: resolvedUnit, value: geometry.width })}${layoutGeometryFieldMarkup({ field: 'height', label: 'Height', min: percent ? undefined : 1, step: percent ? 0.5 : 1, unit: resolvedUnit, value: geometry.height })}`}</div>`
    : '';
  const rotationRow = transform?.available && !line
    ? `<div class="bb-layout-geometry-popover__rotation">${toolbarPopoverNumericFieldMarkup({ attributes: { 'aria-label': 'Rotation in degrees', 'data-bb-layout-geometry-rotation': '', max: 180, min: -180, step: 1, value: Math.round(Number(transform.rotation) || 0) }, label: 'Rotation' })}</div>`
    : '';
  return `<div class="bb-layout-geometry-popover${line ? ' bb-layout-geometry-popover--line' : ''}" data-bb-layout-geometry-popover>${positionRow}${sizeRow}${rotationRow}</div>`;
}

export function layoutTextEditorGapPopoverMarkup({ presetId = 'related' } = {}) {
  const resolvedPresetId = normalizeLayoutGapPresetId(presetId) || LAYOUT_GAP_PRESETS[0].id;
  const options = LAYOUT_GAP_PRESETS.map(({ id, label, multiplier }) => (
    `<option value="${escapeHtml(id)}"${id === resolvedPresetId ? ' selected' : ''}>${escapeHtml(`${label} ${multiplier}u`)}</option>`
  )).join('');
  return `<div class="bb-layout-gap-popover" data-bb-layout-gap-popover><select class="bb-workspace-control-input bb-layout-gap-popover__preset" aria-label="Gap preset" data-bb-layout-gap-preset>${options}</select><div class="bb-layout-gap-popover__actions" role="group" aria-label="Apply gap">${layoutTextEditorIconButtonMarkup({ attributes: { 'data-bb-layout-gap-axis': 'horizontal' }, iconRole: 'distribute_horizontal', label: 'Apply horizontal gap' })}${layoutTextEditorIconButtonMarkup({ attributes: { 'data-bb-layout-gap-axis': 'vertical' }, iconRole: 'distribute_vertical', label: 'Apply vertical gap' })}</div></div>`;
}

export function layoutTextEditorCheckboxMarkup({
  attributes = {},
  checked = false,
  label = ''
} = {}) {
  return `<div class="bb-checkbox-field"><label class="bb-checkbox-field__label bb-layout-text-editor__checkbox"><input class="bb-checkbox-field__control" type="checkbox"${checked ? ' checked' : ''}${attributesMarkup(attributes)}><span class="bb-checkbox-field__text">${escapeHtml(label)}</span></label></div>`;
}

export function layoutEditorChecklistMarkup(items = []) {
  return `<div class="bb-toolbar-popover__fields">${items.map(layoutTextEditorCheckboxMarkup).join('')}</div>`;
}

export function layoutTextEditorMixedOptionMarkup({ label = 'Mixed' } = {}) {
  return `<option value="${LAYOUT_TEXT_EDITOR_MIXED_VALUE}" data-bb-layout-text-editor-mixed-option hidden>${escapeHtml(label)}</option>`;
}

export function layoutTextEditorSectionMarkup({ label = '', contentMarkup = '', attributes = {} } = {}) {
  return `<details class="bb-layout-text-editor__section" open${attributesMarkup(attributes)}><summary class="bb-layout-text-editor__summary">${workspaceSectionSummaryMarkup({ label })}</summary>${contentMarkup}</details>`;
}

export function syncLayoutTextEditorMixedState(control, {
  mixed = false,
  placeholder = 'Mixed'
} = {}) {
  if (!control?.dataset) return false;
  const isMixed = mixed === true;
  if (isMixed) control.dataset.bbLayoutTextEditorMixed = '';
  else delete control.dataset.bbLayoutTextEditorMixed;

  const tagName = String(control.tagName || '').toLowerCase();
  const inputType = String(control.type || '').toLowerCase();
  const resolvedPlaceholder = placeholder === null || placeholder === undefined
    ? 'Mixed'
    : String(placeholder);
  if (tagName === 'input' && inputType === 'checkbox') {
    control.indeterminate = isMixed;
    if (isMixed) control.setAttribute?.('aria-checked', 'mixed');
    else control.removeAttribute?.('aria-checked');
    return true;
  }
  if (tagName === 'button' && control.hasAttribute?.('aria-pressed')) {
    control.setAttribute('aria-pressed', isMixed ? 'mixed' : 'false');
    return true;
  }
  if (tagName === 'select') {
    if (isMixed) control.value = LAYOUT_TEXT_EDITOR_MIXED_VALUE;
    return true;
  }
  if (tagName === 'input' && ['number', 'text'].includes(inputType)) {
    if (isMixed) {
      control.value = '';
      control.placeholder = resolvedPlaceholder;
    } else if (control.placeholder === resolvedPlaceholder) {
      control.removeAttribute?.('placeholder');
    }
    return true;
  }
  return true;
}

export function applyLayoutTextEditorRecipe({
  node = null,
  presentation = 'sidebar'
} = {}) {
  if (!node?.classList) return false;
  const resolvedPresentation = PRESENTATIONS.has(presentation) ? presentation : 'sidebar';
  node.classList.add(
    ROOT_CLASS,
    'bb-interface-controls',
    `${ROOT_CLASS}--${resolvedPresentation}`
  );
  node.dataset.bbLayoutTextEditor = '';
  const summary = node.querySelector?.(':scope > summary') ?? null;
  summary?.classList?.add(`${ROOT_CLASS}__summary`);
  if (summary) {
    const label = summary.querySelector?.('.bb-workspace-section__label')?.textContent
      ?? summary.textContent ?? '';
    summary.innerHTML = workspaceSectionSummaryMarkup({ label });
  }
  return true;
}
