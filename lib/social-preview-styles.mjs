import cloudDarkTokens from '../families/cloud/v2/modes/dark.tokens.json' with { type: 'json' };

// Presentation shared by social post and reel examples.
export const socialPreviewStyles = `
.bb-social-post-comparison {
  --bb-social-preview-artwork-max: 17.5rem;
  --bb-social-preview-artwork-width: clamp(14rem, calc((100dvh - 11.5rem) * 0.8), var(--bb-social-preview-artwork-max));
  --bb-social-preview-post-width: calc(var(--bb-social-preview-artwork-width) + 13.25rem + 2px);
  --bb-media-comparison__options-width: 32rem;
  display: grid;
  grid-template-columns: minmax(0, var(--bb-social-preview-post-width)) minmax(0, var(--bb-media-comparison__options-width));
  justify-content: center;
  align-items: center;
  gap: var(--bb-spacing-8) var(--bb-spacing-10);
  margin-block-end: var(--bb-spacing-4);
}

.bb-media-comparison__controls,
.bb-media-comparison__controls__choices {
  display: grid;
  min-inline-size: 0;
}

.bb-media-comparison__controls {
  gap: var(--bb-spacing-4);
}

.bb-media-comparison__controls__choices {
  gap: var(--bb-spacing-5);
}

.bb-media-comparison__options__choices {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.bb-media-comparison__options__choices .bb-compact-theme-card > .bb-skeleton {
  position: absolute;
  inset: 0;
}

.bb-media-comparison__controls > .bb-workspace-control-button--icon-label {
  justify-self: center;
}

@media (max-width: 34rem) {
  .bb-social-post-preview__profile {
    flex-wrap: wrap;
  }

  .bb-media-comparison__options__choices .bb-compact-theme-card__select {
    container-type: inline-size;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--bb-spacing-2);
    padding-inline: var(--bb-spacing-2);
  }

  .bb-media-comparison__options__choices .bb-compact-theme-card__name {
    /* Fit titles up to about six em in their own font. */
    font-size: min(var(--bb-v2-type-title-font-size), 17cqi);
    max-inline-size: 100%;
  }
}

.bb-social-post-preview {
  --post-surface: #0c1014;
  --post-foreground: #f5f5f5;
  --post-muted: #a8a8a8;
  --post-divider: #363636;
  --post-accent: #708dff;
  display: grid;
  grid-template-columns: minmax(0, var(--bb-social-preview-artwork-width)) minmax(0, 1fr);
  grid-template-rows: auto minmax(0, 1fr);
  box-sizing: border-box;
  inline-size: min(100%, var(--bb-social-preview-post-width));
  overflow: hidden;
  text-align: start;
  font: 400 14px/18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  background: var(--post-surface);
  color: var(--post-foreground);
  border: 1px solid var(--post-divider);
}

.bb-social-post-preview__profile {
  grid-column: 2;
  grid-row: 1;
  display: flex;
  align-items: center;
  gap: var(--bb-spacing-2);
  padding: 8px 10px;
  border-block-end: 1px solid var(--post-divider);
}

.bb-social-post-preview__profile .bb-social-post-preview__author {
  white-space: nowrap;
}

.bb-social-post-preview__author {
  display: inline-flex;
  align-items: center;
  gap: var(--bb-spacing-1);
}

.bb-social-post-preview__author > strong,
.bb-social-post-preview__engagement strong {
  font-weight: 600;
}

.bb-social-post-preview__avatar {
  box-sizing: border-box;
  flex: none;
  inline-size: 26px;
  block-size: 26px;
  padding: 2px;
  background: ${cloudDarkTokens.palette.background.$value.hex};
  border-radius: var(--bb-radius-full);
}

.bb-social-post-preview__avatar img {
  inline-size: 100%;
  block-size: 100%;
  object-fit: contain;
}

.bb-social-post-preview__badge {
  color: #0095f6;
  font-size: 12px;
}

.bb-social-post-preview__menu {
  margin-inline-start: auto;
  font-size: 16px;
}

.bb-social-post-preview__media {
  grid-column: 1;
  grid-row: 1 / -1;
  min-inline-size: 0;
  align-self: start;
  position: relative;
}

.bb-social-post-preview__image-frame {
  position: relative;
  background: #000;
}

.bb-social-post-preview__track {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 100%;
  overflow-x: auto;
  overscroll-behavior-inline: contain;
  scroll-snap-type: x mandatory;
  cursor: grab;
}

.bb-social-post-preview__track[data-social-dragging] {
  scroll-snap-type: none;
  cursor: grabbing;
}

.bb-social-post-preview__track > .bb-example-still {
  inline-size: 100%;
  max-inline-size: none;
  block-size: auto;
  scroll-snap-align: start;
  scroll-snap-stop: always;
  border-radius: 0;
  overflow: visible;
}

.bb-social-post-preview__artwork {
  --bb-example-idle-cue-animation: bb-social-post-preview-peek;
  position: absolute;
  inset: 0;
}

@keyframes bb-social-post-preview-peek {
  0%, 12%, 100% { transform: translateX(0); }
  6% { transform: translateX(-10%); }
}

.bb-social-post-preview__track img {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  object-fit: contain;
  -webkit-user-drag: none;
}

.bb-social-post-preview__navigation {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.bb-social-post-preview__navigation .bb-workspace-control-button {
  --bb-interface-control-foreground: var(--post-surface);
  --bb-interface-button-hover-foreground: var(--post-surface);
  --bb-interface-button-hover-background: transparent;
  --bb-interface-button-hover-shadow: none;
  --bb-interface-button-hover-text-shadow: none;
  --bb-interface-button-hover-filter: none;
  --bb-interface-button-pressed-foreground: var(--post-surface);
  --bb-interface-button-pressed-background: transparent;
  --bb-interface-button-pressed-shadow: none;
  --bb-interface-button-pressed-text-shadow: none;
  --bb-interface-button-pressed-filter: none;
  position: absolute;
  inset-block-start: 50%;
  translate: 0 -50%;
  pointer-events: auto;
  opacity: 1;
  transition: opacity var(--bb-interface-motion-quick-duration) var(--bb-interface-motion-quick-easing);
  inline-size: 38px;
  min-block-size: 40px;
  padding: 0;
  border-radius: var(--bb-radius-full);
  background: transparent;
}

.bb-social-post-preview__navigation .bb-workspace-control-icon {
  display: grid;
  place-items: center;
  inline-size: 20px;
  block-size: 20px;
  border-radius: var(--bb-radius-full);
  background: #b7b7b7;
  color: var(--post-surface);
}

.bb-social-post-preview__navigation .bb-workspace-control-icon .bb-semantic-icon {
  font-size: 9px;
}

.bb-social-post-preview__navigation .bb-workspace-control-button:disabled {
  opacity: 0;
  pointer-events: none;
}

@media (hover: hover) {
  .bb-social-post-preview__navigation .bb-workspace-control-button:not(:disabled) {
    opacity: 0;
    pointer-events: none;
  }

  .bb-social-post-preview__image-frame:hover .bb-workspace-control-button:not(:disabled),
  .bb-social-post-preview__navigation .bb-workspace-control-button:focus-visible:where(:root:not([data-bb-focus-origin="pointer"]) *):not(:disabled) {
    opacity: 1;
    pointer-events: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bb-social-post-preview__navigation .bb-workspace-control-button {
    transition: none;
  }
}

.bb-social-post-preview__navigation [data-social-slide-step="-1"] {
  inset-inline-start: 0;
}

.bb-social-post-preview__navigation [data-social-slide-step="1"] {
  inset-inline-end: 0;
}

.bb-social-post-preview__navigation [data-social-slide-step="-1"] .bb-workspace-control-icon {
  rotate: 180deg;
}

.bb-social-post-preview__pagination {
  position: absolute;
  inset-inline: 0;
  inset-block-end: 2px;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-block-size: 20px;
}

.bb-social-post-preview__pagination > span {
  inline-size: 5px;
  block-size: 5px;
  border-radius: var(--bb-radius-full);
  background: var(--post-divider);
}

.bb-social-post-preview__pagination > [data-active] {
  background: var(--post-accent);
}

.bb-social-post-preview__position {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  white-space: nowrap;
  clip-path: inset(50%);
}

.bb-social-post-preview__details {
  grid-column: 2;
  grid-row: 2;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto auto;
  grid-template-areas: 'caption' 'engagement' 'date';
  min-inline-size: 0;
  min-block-size: 0;
}

.bb-social-post-preview__caption {
  grid-area: caption;
  overflow: auto;
  padding: 10px 10px 8px;
}

.bb-social-post-preview__caption p {
  margin: 0;
}

.bb-social-post-preview__engagement {
  grid-area: engagement;
  display: flex;
  align-items: center;
  gap: 4px;
  border-block-start: 1px solid var(--post-divider);
  list-style: none;
  padding: 8px 8px 5px;
  margin: 0;
  font-size: 11px;
}

.bb-social-post-preview__engagement li {
  display: flex;
  align-items: center;
  gap: 3px;
}

.bb-social-post-preview__engagement li:last-child {
  margin-inline-start: auto;
}

.bb-social-post-preview__engagement .bb-semantic-icon {
  font-size: 16px;
}

.bb-social-post-preview__time {
  color: var(--post-muted);
  font-size: 12px;
  line-height: 16px;
}

.bb-social-post-preview__date {
  grid-area: date;
  padding: 0 10px 8px;
}

.bb-reel-preview {
  margin-block: var(--bb-spacing-12) var(--bb-spacing-8);
}

.bb-reel-preview__body {
  display: grid;
  grid-template-columns: minmax(0, 15rem) minmax(0, max-content);
  justify-content: center;
  align-items: center;
  gap: var(--bb-spacing-10);
}

.bb-reel-preview__body--still {
  grid-template-columns: minmax(0, 15rem);
}

.bb-reel-preview__still {
  display: grid;
  justify-items: center;
  overflow: hidden;
}

.bb-reel-preview__still .bb-example-still {
  grid-area: 1 / 1;
  inline-size: 100%;
  max-inline-size: none;
  block-size: auto;
  border-radius: 0;
}

.bb-reel-preview__still :is(img, video) {
  inline-size: 100%;
  block-size: 100%;
  object-fit: contain;
}

.bb-reel-preview__still > video {
  grid-area: 1 / 1;
  aspect-ratio: 9 / 16;
  align-self: center;
  visibility: hidden;
}

.bb-reel-preview__still[data-reel-playing] > .bb-example-still {
  visibility: hidden;
}

.bb-reel-preview__still[data-reel-playing] > video {
  visibility: visible;
}

.bb-reel-preview__action {
  display: grid;
  justify-items: center;
  margin-block-start: var(--bb-spacing-6);
}

.bb-reel-preview__action > .bb-btn {
  inline-size: max-content;
  max-inline-size: 100%;
}

@media (width > 68rem) {
  .bb-social-post-comparison {
    grid-template-rows: [post-top] auto [profile-divider] minmax(0, 1fr) [post-bottom];
    row-gap: 0;
  }

  .bb-social-post-preview,
  .bb-media-comparison__options {
    grid-row: post-top / post-bottom;
    grid-template-rows: subgrid;
    align-self: stretch;
  }

  .bb-social-post-preview {
    grid-column: 1;
  }

  .bb-media-comparison__options {
    grid-column: 2;
    row-gap: 0;
  }

  .bb-media-comparison__options > .bb-workspace-control-button--icon-label {
    grid-row: post-top / profile-divider;
    align-self: end;
    translate: 0 50%;
  }

  .bb-media-comparison__options > .bb-compact-theme-picker {
    grid-row: profile-divider / post-bottom;
    margin-block-start: var(--bb-spacing-8);
  }
}

@media (max-width: 68rem) {
  .bb-social-post-comparison,
  .bb-reel-preview__body:not(.bb-reel-preview__body--still) {
    grid-template-columns: minmax(0, 16rem) minmax(0, clamp(6.5rem, 35%, 14rem));
    column-gap: clamp(var(--bb-spacing-2), 3vw, var(--bb-spacing-6));
  }

  .bb-media-comparison__controls,
  .bb-media-comparison__controls__choices {
    gap: var(--bb-spacing-2);
  }

  .bb-media-comparison__controls__choices {
    grid-template-columns: minmax(0, 1fr);
  }

  .bb-reel-preview__voices .bb-media-comparison__controls__choices {
    justify-items: center;
  }

  .bb-reel-preview__voices .media-preview-card {
    inline-size: min(100%, 6.25rem);
  }

  .bb-media-comparison__controls > .bb-workspace-control-button--icon-label {
    max-inline-size: 100%;
    white-space: normal;
  }

  .bb-media-comparison__controls .bb-workspace-control-label {
    block-size: auto;
  }

  .bb-social-post-preview {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto;
    inline-size: 100%;
  }

  .bb-social-post-preview__profile,
  .bb-social-post-preview__media,
  .bb-social-post-preview__details {
    grid-column: 1;
  }

  .bb-social-post-preview__media {
    grid-row: 2;
  }

  .bb-social-post-preview__details {
    grid-row: 3;
    grid-template-rows: auto;
    grid-template-areas: 'engagement' 'caption' 'date';
  }

  .bb-social-post-preview__caption {
    overflow: visible;
    padding-block-start: 4px;
  }

  .bb-social-post-preview__engagement {
    border-block-start: 0;
    padding: 4px 8px;
    flex-wrap: wrap;
    gap: var(--bb-spacing-1);
  }

  .bb-social-post-preview__engagement .bb-semantic-icon {
    font-size: 18px;
  }

  .bb-social-post-preview__pagination {
    position: static;
    min-block-size: 16px;
  }

  .bb-social-post-preview__navigation .bb-workspace-control-icon {
    inline-size: 19px;
    block-size: 19px;
  }
}
`;
