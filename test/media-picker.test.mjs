import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { MANAGED_WEB_COMPONENTS } from '../components/managed-components.js';
import {
  MediaPreviewCard,
  mediaPreviewIcon,
  referenceImagePickerMarkup
} from '../components/media-picker.js';
import {
  applyThemeGalleryVariables,
  themeDetailMarkup
} from '../components/theme-gallery.js';
import { workspaceSectionMarkup } from '../components/workspace-section.js';

const catalog = JSON.parse(await readFile(
  new URL('../dist/web/catalog.json', import.meta.url),
  'utf8'
));
const showcase = await readFile(new URL('../showcase/index.html', import.meta.url), 'utf8');
const interfacePrimitives = await readFile(
  new URL('../components/interface-primitives.css', import.meta.url),
  'utf8'
);
const mediaPickerCss = await readFile(new URL('../components/media-picker.css', import.meta.url), 'utf8');
const selectionControlsCss = await readFile(new URL('../components/selection-controls.css', import.meta.url), 'utf8');
const themeGalleryCss = await readFile(new URL('../components/theme-gallery.css', import.meta.url), 'utf8');
const heroCss = await readFile(new URL('../components/hero.css', import.meta.url), 'utf8');
const productEntryCss = await readFile(new URL('../components/product-entry.css', import.meta.url), 'utf8');
const navbarCss = await readFile(new URL('../components/navbar.css', import.meta.url), 'utf8');
const buttonCss = await readFile(new URL('../components/button.css', import.meta.url), 'utf8');
const typographyCss = await readFile(new URL('../components/typography.css', import.meta.url), 'utf8');
const bitsAndBoltsDarkCss = await readFile(
  new URL('../dist/web/bitsandbolts/dark.css', import.meta.url),
  'utf8'
);
const theme = catalog.themes.find((entry) => entry.id === 'bitsandbolts');

test('Bits and Bolts dark mode owns the accepted app canvas', () => {
  const darkVariables = theme.v2.modes.dark.variables;

  assert.equal(darkVariables['--bb-v2-color-surface-canvas'], '#080D12');
  assert.match(bitsAndBoltsDarkCss, /--bb-interface-workspace-background:\s*#080D12;/);
});

test('workspace sections share one Themes-owned shell and semantic disclosure icon', () => {
  const markup = workspaceSectionMarkup({
    compact: true,
    content: '<div>Cards</div>',
    count: 2,
    id: 'user-fonts',
    label: 'User Fonts',
    open: true
  });

  assert.match(markup, /class="bb-workspace-section bb-workspace-section--compact"/);
  assert.match(markup, /data-bb-icon-role="submenu"/);
  assert.match(markup, /bb-workspace-section__label">User Fonts/);
  assert.match(markup, /bb-workspace-section__count">2/);
  assert.match(markup, /<details[^>]* open>/);
  assert.ok(MANAGED_WEB_COMPONENTS['workspace-section']);
  assert.match(interfacePrimitives, /\.bb-workspace-section\s*\{[^}]*border-bottom:\s*1px solid var\(--bb-v2-color-border-subtle\);[^}]*border-radius:\s*0;[^}]*background:\s*transparent;/s);
  assert.match(interfacePrimitives, /\.bb-workspace-section\[open\] > summary \.bb-workspace-section__count\s*\{[^}]*display:\s*none;/s);
  assert.doesNotMatch(interfacePrimitives, /\.bb-workspace-section > summary::before/);
});

test('managed selection controls publish their semantic icon runtime dependency', () => {
  assert.deepEqual(
    MANAGED_WEB_COMPONENTS['selection-controls'].dependencies.modules,
    ['components/semantic-icons.js', 'components/select.js']
  );
});

test('media preview icons use Themes semantic roles without inline artwork', () => {
  for (const kind of ['audio', 'video', 'image', 'device', 'font', 'play', 'stop']) {
    const markup = mediaPreviewIcon(kind);
    assert.match(markup, /class="bb-semantic-icon/);
    assert.doesNotMatch(markup, /<svg|<path|<rect/);
  }
});

test('icon cards use the Themes-owned semantic provider recipe', () => {
  const preview = new MediaPreviewCard();
  const card = preview.renderIconCard({
    item: {
      path: 'theme-icon:material-symbols:outlined:home',
      label: 'Home',
      iconFamily: 'material-symbols',
      iconRole: 'home',
      iconStyle: 'outlined'
    },
    presentation: 'reduced',
    selectable: true
  });
  assert.match(card, /data-media-card-kind="icon"/);
  assert.match(card, /data-media-preview-kind="icon"/);
  assert.match(card, /data-bb-icon-family="material-symbols-outlined"/);
  assert.match(card, /data-bb-icon-role="home"/);
  assert.doesNotMatch(card, /<svg|<path/);
});

test('font card width uses the fixed recipe without reading labels or font readiness', async () => {
  const reports = [];
  const grid = {
    dataset: {}, hasAttribute: () => true,
    querySelectorAll() { throw new Error('font labels must never be measured'); },
    ownerDocument: {
      get fonts() { throw new Error('font readiness must not change card geometry'); },
      defaultView: { getComputedStyle: () => ({ getPropertyValue: () => '350px' }) }
    }
  };
  const root = { querySelectorAll: () => [grid] };
  const preview = new MediaPreviewCard();
  preview.syncCardGridWidths(root, { onMeasured: (value) => reports.push(value) });
  await Promise.resolve();
  assert.equal(grid.dataset.floatingWindowGridItemWidth, '350');
  assert.equal(reports.length, 1);
  assert.equal(reports[0].measuredCount, 0);
  assert.equal(reports[0].mode, 'fixed-recipe');
});

test('prepared font specimens use Theme-colored SVG outlines without a live font dependency', () => {
  const svgBase64 = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 0L10 10"/></svg>').toString('base64');
  const card = new MediaPreviewCard().renderFontCard({
    familyName: 'Prepared Family', fontSpecimen: { svgBase64, widthEm: 10, heightEm: 1 },
    presentation: 'reduced'
  });
  assert.match(card, /bb-font-preview-card__specimen/);
  assert.match(card, /data:image\/svg\+xml;base64,/);
  assert.doesNotMatch(card, /--bb-font-preview-family:|bb-font-preview-card__name/);
  assert.match(mediaPickerCss, /\.bb-font-preview-card__specimen\s*\{[^}]*background: currentColor;[^}]*mask-image: var\(--bb-font-specimen-image\)/s);
});

test('every asset kind uses the same pill-free reduced picker-card sibling', () => {
  const preview = new MediaPreviewCard();
  const badge = [{ label: 'Metadata pill' }];
  const cards = [
    preview.renderCard({ kind: 'image', path: 'image.png', label: 'Image', badges: badge, presentation: 'reduced' }),
    preview.renderCard({ kind: 'video', path: 'video.mp4', label: 'Video', badges: badge, presentation: 'reduced' }),
    preview.renderCard({ kind: 'audio', path: 'audio.mp3', label: 'Audio', badges: badge, presentation: 'reduced' }),
    preview.renderDeviceCard({
      item: { path: 'device.glb', label: 'Device', usageCount: 2 },
      presentation: 'reduced'
    }),
    preview.renderFontCard({
      familyName: 'Source Serif 4',
      fontFamily: 'Source Serif 4',
      badges: badge,
      presentation: 'reduced'
    })
  ];

  cards.forEach((card) => {
    assert.match(card, /bb-media-card--reduced/);
    assert.doesNotMatch(card, /bb-media-card__badge|Metadata pill|Used 2/);
  });
});

test('asset previews share play cue, checkerboard, focus and magnifying cursor', () => {
  const preview = new MediaPreviewCard();
  assert.equal(typeof preview.renderPlayCue, 'function');
  for (const kind of ['audio', 'video']) {
    const path = kind === 'audio' ? 'effect.mp3' : 'clip.mp4';
    const picker = preview.renderCard({ kind, path, presentation: 'reduced', selectable: true,
      overlayActions: [{ iconRole: 'play_arrow', ariaLabel: 'Preview', dataset: { preview: 'true' } }] });
    assert.match(picker, /bb-media-card--reduced/);
    assert.match(picker, /is-selectable/);
    assert.match(picker, /<div class="bb-media-preview bb-workspace-stage-surface/);
    assert.doesNotMatch(picker, /bb-media-preview--interactive|bb-media-preview__icon--play|bb-media-preview__icon--stop|bb-media-preview__video-play/);
    assert.match(picker, /data-preview="true"/);
    for (const presentation of ['full', 'reduced']) {
      const playback = preview.renderCard({ kind, path, presentation, previewAction: { play: path } });
      assert.match(playback, /<button class="bb-media-preview bb-workspace-stage-surface/);
      assert.match(playback, /type="button" aria-label="Preview /);
      assert.match(playback, /bb-media-preview--interactive/);
      assert.match(playback, /bb-workspace-stage-surface/);
      assert.match(playback, /bb-media-preview__play-cue/);
      assert.equal((playback.match(/bb-media-preview__play-cue/g) || []).length, 1);
      assert.doesNotMatch(playback, /bb-media-preview__icon--play|bb-media-preview__video-play|vault-video-play/);
      assert.match(playback, /data-bb-icon-role="play_arrow"/);
      if (kind === 'audio') {
        assert.match(playback, /bb-media-preview__icon--default[^>]*>.*data-bb-icon-role="media_audio"/s);
        assert.match(playback, /bb-media-preview__icon--stop/);
      } else {
        assert.match(playback, /<(?:img|video)\s/);
      }
    }
  }
  const preparedVideo = new MediaPreviewCard({ previewResource: ({ kind }) => kind === 'video' ? 'prepared-video' : '' })
    .renderCard({ kind: 'video', path: 'clip.mp4', previewAction: { play: 'clip.mp4' } });
  assert.match(preparedVideo, /bb-media-preview__play-cue/);
  assert.match(preparedVideo, /<button class="bb-media-preview bb-workspace-stage-surface/);
  assert.match(preparedVideo, /data-asset-resource="prepared-video"/);
  for (const kind of ['image', 'device']) {
    const playback = preview.renderCard({ kind, path: 'asset.png', thumbnailPath: 'thumb.png', previewAction: { play: 'asset.png' } });
    assert.match(playback, /<button class="bb-media-preview bb-workspace-stage-surface/);
  }
  const stateRules = [...mediaPickerCss.matchAll(/([^{}]+)\{[^{}]*display:\s*(?:none|grid);[^{}]*\}/g)]
    .map((match) => match[1]).filter((selector) => selector.includes('.bb-media-preview--audio'));
  assert.ok(stateRules.length > 0);
  for (const selector of stateRules) {
    assert.match(selector, /\.bb-media-preview--interactive/);
    assert.doesNotMatch(selector, /\.vault-thumb-audio\)(?:\.is-playing|:is\(:hover)/);
  }
  const playCue = mediaPickerCss.match(/\.bb-media-preview__play-cue\s*\{([^}]*)\}/)?.[1] || '';
  assert.match(playCue, /position:\s*absolute/);
  assert.match(playCue, /top:\s*50%;\s*left:\s*50%/);
  assert.doesNotMatch(playCue, /inset:\s*0/);
  assert.match(playCue, /color:\s*var\(--bb-v2-color-content-primary\)/);
  assert.match(playCue, /filter:\s*var\(--bb-interface-button-plain-icon-hover-filter/);
  assert.match(playCue, /opacity:\s*0/);
  assert.doesNotMatch(playCue, /transition:/);
  assert.match(mediaPickerCss, /\.bb-media-preview--interactive:is\(:hover, :focus-visible[^{}]*\) \.bb-media-preview__play-cue\s*\{[^}]*opacity:\s*1;/);
  assert.match(mediaPickerCss, /:is\(\.bb-media-preview, \.media-preview-element, \.vault-thumb\) \.bb-semantic-icon\s*\{[^}]*width:\s*40px;[^}]*height:\s*40px;/);
  const previewBase = mediaPickerCss.match(/\.bb-media-preview,\s*\.media-preview-element,\s*\.vault-thumb\s*\{([^}]*)\}/)?.[1] || '';
  const stagePattern = interfacePrimitives.match(/\.bb-workspace-stage-surface\s*\{([^}]*)\}/)?.[1] || '';
  assert.equal((stagePattern.match(/var\(--bb-interface-workspace-stage-checker-strong\)/g) || []).length, 4);
  assert.match(stagePattern, /background-color:\s*var\(--bb-interface-workspace-stage-checker-soft\)/);
  assert.doesNotMatch(mediaPickerCss, /--bb-interface-workspace-stage-checker-(?:strong|soft)|linear-gradient\((?:45deg|-45deg)/);
  assert.doesNotMatch(previewBase, /background(?:-color|-image)?:/);
  assert.doesNotMatch(mediaPickerCss, /\.bb-media-preview--audio[^{}]*:hover[^{}]*\{[^}]*background:/);
  assert.match(mediaPickerCss, /\.bb-media-preview--interactive\s*\{\s*cursor:\s*zoom-in;/);
  assert.doesNotMatch(mediaPickerCss, /\.bb-media-preview--interactive:is\(\.bb-media-preview--image/);
  assert.doesNotMatch(mediaPickerCss, /:is\(\.bb-media-preview--audio[^{}]*\{[^}]*cursor:/);
  assert.match(mediaPickerCss, /:is\(\.bb-media-preview--audio[^{}]*\{[^}]*color:\s*var\(--bb-interface-control-foreground\)/);
  assert.match(mediaPickerCss, /\.bb-media-preview--interactive:focus-visible[^{}]*\{[^}]*outline:\s*2px solid var\(--bb-v2-color-border-focus-ring\)/);
  assert.doesNotMatch(mediaPickerCss, /\.bb-media-draft-preview \.media-preview-element\s*\{[^}]*cursor:/);
  assert.doesNotMatch(mediaPickerCss, /\.bb-media-preview__video-play|\.vault-video-play/);
  const genericButtonSelectors = [...interfacePrimitives.matchAll(/([^{}]+)\{[^{}]*\}/g)]
    .map((match) => match[1]).filter((selector) => selector.includes('.bb-interface-controls button'));
  assert.equal(genericButtonSelectors.length, 6);
  for (const selector of genericButtonSelectors) assert.match(selector, /:not\(\.bb-workspace-stage-surface\)/);
});

test('media cards and reference images use the canonical shared recipes', () => {
  const preview = new MediaPreviewCard();
  const card = preview.renderCard({
    kind: 'image',
    label: 'Reference',
    url: './theme/icons/android.svg'
  });
  const addCard = preview.renderAddCard({ kind: 'image' });
  const fontCard = preview.renderFontCard({
    familyName: 'Montserrat',
    fontFamily: 'Montserrat',
    selectable: true,
    badges: [
      { label: 'ttf', tag: 'em' },
      { label: 'Unused', className: 'vault-usage is-unused' }
    ],
    overlayActions: [{ iconRole: 'favorite', ariaLabel: 'Add to Favorites' }]
  });
  const addFontCard = preview.renderAddCard({
    kind: 'font',
    presentation: 'reduced'
  });
  const reducedFontCard = preview.renderFontCard({
    familyName: 'Source Serif 4',
    fontFamily: 'Source Serif 4',
    presentation: 'reduced',
    badges: [{ label: 'ttf', tag: 'em' }]
  });
  const busyAction = preview.renderAction({ busy: true, label: 'Transcribing' });
  const emptyReference = referenceImagePickerMarkup();
  const reference = referenceImagePickerMarkup({
    image: { label: 'Palette reference', src: './theme/icons/linux.svg' }
  });

  assert.match(card, /class="bb-media-card/);
  assert.match(card, /class="bb-media-preview/);
  assert.match(addCard, /class="bb-media-card bb-media-add-card/);
  assert.match(addCard, /data-bb-icon-role="add"/);
  assert.doesNotMatch(addCard, /<svg|<path/);
  assert.match(fontCard, /class="bb-font-preview-card__name"/);
  assert.match(fontCard, />Montserrat<\/span>/);
  assert.match(fontCard, /<strong[^>]*>Montserrat<\/strong>/);
  assert.match(fontCard, /bb-media-card__body/);
  assert.doesNotMatch(fontCard, /bb-font-preview-card__status/);
  assert.match(fontCard, /bb-media-card__badge/);
  assert.match(fontCard, /bb-media-card--full/);
  assert.match(fontCard, /data-bb-icon-role="favorite"/);
  assert.match(reducedFontCard, /bb-media-card--reduced/);
  assert.doesNotMatch(reducedFontCard, /bb-media-card__body|bb-media-card__badge|>ttf</);
  assert.match(addFontCard, />Upload Font</);
  assert.match(addFontCard, /class="bb-media-card bb-media-add-card/);
  assert.match(addFontCard, /bb-media-card--reduced/);
  assert.doesNotMatch(addFontCard, /bb-media-add-card__formats/);
  assert.doesNotMatch(addFontCard, /bb-font-add-card/);
  assert.match(busyAction, /data-bb-icon-role="progress"/);
  assert.doesNotMatch(busyAction, /<svg|<path/);
  assert.match(emptyReference, /data-theme-reference-image-action="choose"/);
  assert.match(emptyReference, /bb-workspace-control-button--icon-label/);
  assert.match(emptyReference, /bb-workspace-control-label">Choose reference image/);
  assert.doesNotMatch(reference, /data-theme-reference-image-action="choose"/);
  assert.match(reference, /data-theme-reference-image-action="swap"/);
  assert.match(reference, /data-theme-reference-image-action="zoom-out"/);
  assert.match(reference, /data-theme-reference-image-action="fit"/);
  assert.match(reference, /data-theme-reference-image-action="zoom-in"/);
  assert.match(reference, /data-theme-reference-image-action="remove"/);
  assert.match(reference, /data-bb-icon-role="swap_horiz"/);
  assert.match(reference, /data-theme-reference-image-viewport/);
  assert.match(reference, /class="bb-media-reference-picker__viewport bb-workspace-stage-surface bb-scrollbar"/);
  assert.doesNotMatch(reference, /<figcaption>/);
  assert.match(
    interfacePrimitives,
    /\.bb-workspace-control-button--icon-label\s*\{[^}]*display:\s*inline-flex;[^}]*align-items:\s*center;[^}]*gap:\s*var\(--bb-spacing-2\);/s
  );
  assert.match(
    interfacePrimitives,
    /\.bb-workspace-control-button--icon-label > \.bb-workspace-control-label\s*\{[^}]*transform:\s*translateY\(1px\);/s
  );
  assert.match(reference, /\.\/theme\/icons\/linux\.svg/);
  assert.ok(MANAGED_WEB_COMPONENTS['media-preview-card']);
  assert.ok(MANAGED_WEB_COMPONENTS['font-preview-card']);
  assert.ok(MANAGED_WEB_COMPONENTS['reference-image-picker']);
  assert.ok(MANAGED_WEB_COMPONENTS['reference-image-picker'].dependencies.stylesheets.includes('components/scrollbar.css'));
  assert.match(mediaPickerCss, /data-theme-reference-image-zoom-mode="custom"/);
  assert.match(mediaPickerCss, /bb-media-reference-picker__controls\s*\{[^}]*right:\s*16px;/s);
  assert.match(mediaPickerCss, /bb-media-reference-picker__preview:is\(:hover, :focus-within\)[\s\S]*opacity:\s*1/);
  assert.match(mediaPickerCss, /bb-media-reference-picker__viewport\.is-pannable[\s\S]*cursor:\s*grab/);
  assert.match(mediaPickerCss, /\.bb-font-preview-card-grid\s*\{[^}]*--bb-font-media-card-width:\s*216px;[^}]*repeat\(auto-fill, min\(100%, var\(--bb-font-media-card-width\)\)\)/s);
  assert.match(mediaPickerCss, /\.bb-media-card--full\s*\{[^}]*--bb-media-card-body-min-height:\s*88px;[^}]*minmax\(var\(--bb-media-card-body-min-height\), auto\)/s);
  assert.match(mediaPickerCss, /\.bb-media-card--reduced\s*\{[^}]*--bb-media-card-body-min-height:\s*0px;[^}]*grid-template-rows:\s*auto auto;/s);
  assert.match(mediaPickerCss, /\.bb-font-preview-card\.bb-media-card--full\s*\{[^}]*--bb-media-card-body-min-height:\s*0px;/s);
  assert.match(mediaPickerCss, /:is\(\.bb-media-picker, \.floating-media-picker\) \.bb-font-preview-card-grid\s*\{[^}]*var\(--bb-font-media-card-width\)/s);
  assert.match(mediaPickerCss, /\.bb-font-preview-card\.bb-media-card--full\s*\{[^}]*--bb-font-preview-min-height:\s*120px;/s);
  assert.match(mediaPickerCss, /\.bb-font-preview-card\.bb-media-card--reduced\s*\{[^}]*--bb-font-preview-min-height:\s*56px;/s);
  assert.match(mediaPickerCss, /\.bb-font-preview-card\.bb-media-card--reduced \.bb-media-preview--font\s*\{[^}]*border-radius:\s*7px;/s);
  assert.match(mediaPickerCss, /\.bb-media-preview--font\s*\{[^}]*min-height:\s*var\(--bb-font-preview-min-height, 120px\);[^}]*aspect-ratio:\s*auto;[^}]*padding:\s*16px;[^}]*color:\s*var\(--bb-v2-color-content-primary\);/s);
  assert.doesNotMatch(mediaPickerCss, /\.bb-media-preview--font\s*\{[^}]*background:/s);
  assert.match(mediaPickerCss, /\.bb-font-preview-card__name\s*\{[^}]*font-family:\s*var\(--bb-font-preview-family\);/s);
  assert.match(mediaPickerCss, /\.bb-font-preview-card__name\s*\{[^}]*white-space:\s*nowrap;/s);
  assert.doesNotMatch(mediaPickerCss, /bb-font-preview-card__status/);
  assert.doesNotMatch(mediaPickerCss, /bb-font-add-card/);
});

test('Theme gallery scrollbars use the selected Theme identity within the gallery host', () => {
  const values = new Map();
  const scrollOwnerValues = new Map();
  const scrollOwner = {
    style: {
      setProperty(name, value) { scrollOwnerValues.set(name, value); }
    }
  };
  const host = {
    querySelectorAll(selector) { return selector === '.bb-scrollbar' ? [scrollOwner] : []; },
    style: {
      setProperty(name, value) { values.set(name, value); }
    }
  };
  const selectedMode = theme.v2.modes.dark.variables;

  applyThemeGalleryVariables(host, catalog, {
    mode: 'dark',
    themeId: theme.id
  });

  assert.equal(values.get('--bb-interface-scrollbar-thumb'), selectedMode['--bb-v2-identity-primary']);
  assert.equal(values.get('--bb-interface-scrollbar-track'), selectedMode['--bb-v2-color-surface-canvas']);
  assert.equal(values.get('--bb-interface-scrollbar-border'), selectedMode['--bb-v2-color-border-subtle']);
  assert.equal(values.get('--bb-interface-scrollbar-highlight'), selectedMode['--bb-v2-identity-primary-foreground']);
  assert.equal(
    values.get('scrollbar-color'),
    `${selectedMode['--bb-v2-identity-primary']} ${selectedMode['--bb-v2-color-surface-canvas']}`
  );
  assert.equal(scrollOwnerValues.get('--bb-interface-scrollbar-thumb'), selectedMode['--bb-v2-identity-primary']);
  assert.equal(scrollOwnerValues.get('scrollbar-color'), values.get('scrollbar-color'));
});

test('Theme summary cards reserve one exact shared row for the identity strip', () => {
  assert.match(
    themeGalleryCss,
    /\.bb-theme-summary-card\s*\{[^}]*grid-template-rows:\s*minmax\(0, 1fr\);/s
  );
  assert.match(
    themeGalleryCss,
    /\.bb-theme-summary-card__open\s*\{[^}]*height:\s*100%;[^}]*grid-template-rows:\s*var\(--bb-theme-summary-card-header-block-size\)\s*minmax\(260px, 1fr\)\s*var\(--bb-theme-summary-card-identities-block-size\);/s
  );
});

test('landing recipes consume semantic typography roles without synthesizing Ultra weights', () => {
  assert.match(
    typographyCss,
    /@font-face\s*\{[^}]*font-family:\s*"Ultra";[^}]*font-weight:\s*400;/s
  );
  assert.match(
    heroCss,
    /\.bb-hero__heading\s*\{[^}]*font-family:\s*var\(--bb-v2-type-display-large-family\);[^}]*font-weight:\s*var\(--bb-v2-type-display-large-font-weight,[^}]*letter-spacing:\s*var\(--bb-v2-type-display-large-letter-spacing, 0\);/s
  );
  assert.doesNotMatch(heroCss, /\.bb-hero__heading\s*\{[^}]*letter-spacing:\s*0\.1rem;/s);
  assert.match(
    productEntryCss,
    /\.bb-product-proof__placeholder strong\s*\{[^}]*font-family:\s*var\(--bb-v2-type-display-family\);[^}]*font-weight:\s*var\(--bb-v2-type-display-font-weight,[^}]*letter-spacing:\s*var\(--bb-v2-type-display-letter-spacing, 0\);/s
  );
  assert.match(
    productEntryCss,
    /\.bb-product-section--identity h2\s*\{[^}]*font-family:\s*var\(--bb-v2-type-display-family\);[^}]*font-weight:\s*var\(--bb-v2-type-display-font-weight,[^}]*letter-spacing:\s*var\(--bb-v2-type-display-letter-spacing, 0\);/s
  );
  assert.match(
    productEntryCss,
    /\.bb-product-poster strong\s*\{[^}]*font-family:\s*var\(--bb-v2-type-display-family\);[^}]*font-weight:\s*var\(--bb-v2-type-display-font-weight,[^}]*letter-spacing:\s*var\(--bb-v2-type-display-letter-spacing, 0\);/s
  );
  assert.match(
    navbarCss,
    /\.bb-navbar__brand > span:last-child\s*\{[^}]*font-family:\s*var\(--bb-v2-type-display-family\);[^}]*font-weight:\s*var\(--bb-v2-type-display-font-weight,/s
  );
  assert.match(
    navbarCss,
    /\.bb-navbar__link\s*\{[^}]*font-family:\s*var\(--bb-v2-type-label-family\);[^}]*font-weight:\s*var\(--bb-v2-type-label-font-weight,[^}]*letter-spacing:\s*var\(--bb-v2-type-label-letter-spacing, 0\);/s
  );
  assert.match(
    navbarCss,
    /\.bb-navbar__brand small\s*\{[^}]*font-family:\s*var\(--bb-v2-type-caption-family\);[^}]*font-weight:\s*var\(--bb-v2-type-caption-font-weight,/s
  );
});

test('neon buttons keep display typography when disabled or pending', () => {
  assert.match(
    buttonCss,
    /\.bb-btn-neon\s*\{[^}]*font-family:\s*var\(--bb-v2-type-display-family\);[^}]*font-weight:\s*var\(--bb-v2-type-display-font-weight,[^}]*letter-spacing:\s*var\(--bb-v2-type-display-letter-spacing, 0\);/s
  );
  const disabledButtonRule = buttonCss.match(/\.bb-btn:disabled\s*\{([^}]*)\}/s)?.[1];
  assert.ok(disabledButtonRule);
  assert.doesNotMatch(disabledButtonRule, /(?:font(?:-[a-z-]+)?|line-height|letter-spacing)\s*:/i);
});

test('editable Theme detail identifies the mode and always exposes a reference-image action', () => {
  for (const mode of ['light', 'dark']) {
    const markup = themeDetailMarkup(theme, mode, {
      editable: true,
      includeShowcase: false
    });
    assert.match(markup, new RegExp(`data-theme-palette-mode-label>${mode} mode<`));
    assert.match(markup, /data-theme-reference-image-action="choose"/);
    assert.doesNotMatch(markup, /data-theme-reference-image-preview/);
  }
});

test('editable Theme detail uses the compact palette recipe and neutral hierarchy color', () => {
  const markup = themeDetailMarkup(theme, 'dark', {
    editable: true,
    includeShowcase: false,
    paletteCompletion: {
      options: [{ value: 'manual', label: 'Manual' }],
      value: 'manual'
    }
  });

  assert.match(markup, /bb-selection-controls bb-selection-controls--inline/);
  assert.match(selectionControlsCss, /bb-selection-controls--inline\s*\{[^}]*margin:\s*0;[^}]*justify-self:\s*start;/s);
  assert.match(themeGalleryCss, /data-theme-detail-mode="edit"[\s\S]*padding-block:\s*clamp\(18px, 2\.5vw, 32px\)/);
  assert.match(themeGalleryCss, /bb-theme-v2-mode-label[\s\S]*bb-theme-v2-neutral-foreground[\s\S]*68%/);
  assert.match(themeGalleryCss, /data-theme-detail-mode="edit"[\s\S]*grid-template-columns:\s*repeat\(4, minmax\(112px, 172px\)\)/);
  assert.match(mediaPickerCss, /bb-media-reference-picker__controls\s*\{[\s\S]*--bb-interface-control-foreground:\s*var\(--bb-v2-color-surface-inverse\)/);
  assert.match(mediaPickerCss, /bb-media-reference-picker__controls\s*\{[\s\S]*--bb-interface-control-disabled-foreground:[\s\S]*52%/);
});

test('the standalone showcase loads media recipes and uses repository-safe asset URLs', () => {
  const markup = themeDetailMarkup(theme, 'dark');
  assert.match(showcase, /\.\/theme\/components\/content-media\.css/);
  assert.match(showcase, /\.\/theme\/components\/media-picker\.css/);
  assert.match(markup, /Handled media picker window/);
  assert.match(markup, /src="\.\/theme\//);
  assert.doesNotMatch(markup, /(?:src|href)="\/theme\//);
});

test('media management actions inherit compact semantic buttons, paired rows and shared danger feedback', () => {
  const preview = new MediaPreviewCard();
  const actions = [
    { label: 'Transcribe', busy: true },
    { label: 'Rename', group: 'management', dataset: { action: 'rename' } },
    { label: 'Delete', group: 'management', danger: true, disabled: true, title: 'In use', dataset: { action: 'delete' } },
    { label: 'Load' }
  ];
  for (const kind of ['image', 'audio', 'video']) {
    const markup = preview.renderCard({ kind, label: 'Asset', actions });
    const rows = [...markup.matchAll(/<div class="bb-media-card__action-row">([\s\S]*?)<\/div>/g)].map(match => match[1]);
    assert.equal(rows.length, 3);
    assert.match(rows[0], /Transcribe/);
    assert.match(rows[1], /Rename[\s\S]*Delete/);
    assert.match(rows[2], /Load/);
    assert.match(rows[1], /bb-workspace-control-button--compact/);
    assert.match(rows[1], /bb-workspace-control-button--danger/);
    assert.match(rows[1], /data-bb-theme-control/);
    assert.match(rows[1], /title="In use"/);
    assert.match(rows[1], /disabled/);
    assert.doesNotMatch(markup, /class="bb-media-action /);
  }
  assert.match(mediaPickerCss, /\.bb-media-card__action-row\s*\{[^}]*grid-auto-flow:\s*column;[^}]*grid-auto-columns:\s*minmax\(0, 1fr\);/s);
  assert.doesNotMatch(mediaPickerCss, /\.bb-media-action(?=\s*\{|:)/);
  const danger = interfacePrimitives.match(/\.bb-workspace-control-button--danger\s*\{([^}]*)\}/)[1];
  assert.match(danger, /--bb-interface-button-hover-filter:\s*var\(--bb-v2-button-current-color-hover-filter\)/);
});
