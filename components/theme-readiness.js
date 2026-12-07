const installedDocuments = new WeakMap();

const FONT_FAMILY_PROPERTIES = Object.freeze([
  '--bb-font-family-signature',
  '--bb-font-family-interface',
  '--bb-font-family-technical',
  '--bb-marketing-chrome-meta-font'
]);

const FONT_WEIGHT_PROPERTIES = Object.freeze([
  '--bb-font-weight-regular',
  '--bb-font-weight-medium',
  '--bb-font-weight-semibold',
  '--bb-font-weight-bold'
]);

function stylesheetRules(owner) {
  try {
    return [...(owner?.cssRules || [])];
  } catch {
    return [];
  }
}

function collectRuleValues(owner, families, weights) {
  stylesheetRules(owner).forEach((rule) => {
    if (rule?.style?.getPropertyValue) {
      FONT_FAMILY_PROPERTIES.forEach((property) => {
        const value = String(rule.style.getPropertyValue(property) || '')
          .trim()
          .replace(/^(['"])(.*)\1$/, '$2');
        if (value) families.add(value);
      });
      FONT_WEIGHT_PROPERTIES.forEach((property) => {
        const value = String(rule.style.getPropertyValue(property) || '').trim();
        if (/^[1-9]00$/.test(value)) weights.add(value);
      });
    }
    collectRuleValues(rule, families, weights);
  });
}

export function themeFontProfile(links = []) {
  const families = new Set();
  const weights = new Set();
  links.forEach((link) => collectRuleValues(link?.sheet, families, weights));
  return Object.freeze({
    families: Object.freeze([...families]),
    weights: Object.freeze([...weights])
  });
}

export function themeLinkReady(link) {
  if (link?.sheet) return Promise.resolve(true);
  if (!link?.addEventListener) return Promise.resolve(false);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ready) => {
      if (settled) return;
      settled = true;
      link.removeEventListener?.('load', handleLoad);
      link.removeEventListener?.('error', handleError);
      resolve(ready);
    };
    const handleLoad = () => finish(true);
    const handleError = () => finish(false);
    link.addEventListener('load', handleLoad, { once: true });
    link.addEventListener('error', handleError, { once: true });
    queueMicrotask(() => {
      if (link.sheet) finish(true);
    });
  });
}

export async function waitForThemeFonts(links, root = globalThis.document) {
  const fontSet = root?.fonts;
  if (!fontSet?.load) return true;
  const { families, weights } = themeFontProfile(links);
  if (families.length === 0 || weights.length === 0) return false;

  try {
    const results = await Promise.all(families.flatMap((family) => (
      weights.map((weight) => fontSet.load(`${weight} 1em ${JSON.stringify(family)}`))
    )));
    if (!results.every((faces) => faces.length > 0)) return false;
    await fontSet.ready;
    return true;
  } catch {
    return false;
  }
}

function currentThemeLinks(root) {
  const familyId = String(root?.documentElement?.dataset?.bbPageThemeFamily || '');
  const mode = String(root?.documentElement?.dataset?.theme || '');
  return [...(root?.querySelectorAll?.('[data-bb-page-theme-family][data-bb-page-theme-mode]') || [])]
    .filter((link) => (
      link.dataset.bbPageThemeFamily === familyId
      && link.dataset.bbPageThemeMode === mode
    ));
}

function typographyLinks(root) {
  return [...(root?.querySelectorAll?.('link[rel="stylesheet"][href*="/components/typography.css"]') || [])];
}

function documentLoadComplete(root) {
  if (root?.readyState === 'complete' || !root?.defaultView?.addEventListener) return Promise.resolve();
  return new Promise((resolve) => {
    root.defaultView.addEventListener('load', resolve, { once: true });
  });
}

export function installThemeReadiness(root = globalThis.document) {
  if (!root?.documentElement) return Promise.resolve(false);
  const installed = installedDocuments.get(root);
  if (installed) return installed;

  let timer;
  const fontsReady = async () => {
    await documentLoadComplete(root);
    const themeLinks = currentThemeLinks(root);
    if (!themeLinks.length || ![...typographyLinks(root), ...themeLinks].every(link => Boolean(link.sheet))) return false;
    return waitForThemeFonts(themeLinks, root);
  };
  const ready = Promise.race([
    fontsReady(),
    new Promise(resolve => { timer = setTimeout(() => resolve(false), 5000); })
  ]).then(loaded => {
    if (root.documentElement.dataset.bbThemeReadiness === 'pending') {
      root.documentElement.dataset.bbThemeReadiness = loaded ? 'ready' : 'fallback';
      if (!loaded) root.defaultView?.console?.warn('Theme fonts unavailable. Using system typography for this page.');
    }
    return loaded;
  }).finally(() => clearTimeout(timer));
  installedDocuments.set(root, ready);
  return ready;
}

if (typeof document !== 'undefined') installThemeReadiness(document);
