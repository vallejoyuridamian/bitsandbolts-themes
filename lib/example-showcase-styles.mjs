import { exampleShowcaseCompactWidth } from '../components/content-media.js';

export const exampleShowcaseStyles = `
.bb-example-showcase {
  --bb-example-example-radius: var(--bb-radius-lg);
}

.bb-example-showcase :is(.bb-example-surface, .bb-example-surfaces > *) {
  border-radius: var(--bb-example-example-radius);
}

/* Keep the resting depth beneath the shared control focus and selection recipes. */
:where(.bb-example-showcase) :is(.bb-example-surface, .bb-example-surfaces > *) {
  box-shadow: var(--bb-example-depth), var(--bb-shadow-md);
}

:where(.bb-example-showcase) :is(.bb-example-surface, .bb-example-surfaces > *):where(.media-preview-card) {
  --bb-example-media-card-border-width: 1px;
  border-width: var(--bb-example-media-card-border-width);
  border-color: var(--bb-v2-color-border-default);
}

:where(.bb-example-showcase) :is(.bb-example-surface, .bb-example-surfaces > *):where(.media-preview-card) > .bb-media-preview {
  --bb-example-media-preview-radius: calc(var(--bb-example-example-radius) - var(--bb-example-media-card-border-width));
  border-start-start-radius: var(--bb-example-media-preview-radius);
  border-start-end-radius: var(--bb-example-media-preview-radius);
}

/* The artwork keeps its intrinsic ratio when either shared cap constrains it. */
.bb-example-showcase .bb-media-set__set > img {
  inline-size: auto;
  block-size: auto;
  justify-self: center;
}

.bb-example-showcase__example {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) clamp(11rem, 21vw, 16.5rem) minmax(0, 1.52fr);
  align-items: center;
  gap: clamp(var(--bb-spacing-3), 1.5vw, var(--bb-spacing-5));
  min-block-size: 0;
}

.bb-example-showcase__screens {
  position: relative;
  isolation: isolate;
  justify-self: start;
  inline-size: min(100%, 28rem);
  aspect-ratio: 5 / 4;
}

.bb-example-showcase__screens > .bb-example-still {
  position: absolute;
  inset-inline-start: var(--bb-example-screenshot-x);
  inset-block-start: var(--bb-example-screenshot-y);
  inline-size: 38%;
  max-inline-size: none;
  block-size: auto;
  rotate: var(--bb-example-screenshot-angle);
}

.bb-example-showcase__screens > :nth-child(1) {
  --bb-example-screenshot-x: 5%;
  --bb-example-screenshot-y: 7%;
  --bb-example-screenshot-angle: -7deg;
}

.bb-example-showcase__screens > :nth-child(2) {
  --bb-example-screenshot-x: 22%;
  --bb-example-screenshot-y: 3%;
  --bb-example-screenshot-angle: 4deg;
}

.bb-example-showcase__screens > :nth-child(3) {
  --bb-example-screenshot-x: 39%;
  --bb-example-screenshot-y: 11%;
  --bb-example-screenshot-angle: -3deg;
}

.bb-example-showcase__screens > :nth-child(4) {
  --bb-example-screenshot-x: 57%;
  --bb-example-screenshot-y: 6%;
  --bb-example-screenshot-angle: 6deg;
}

.bb-example-showcase__screens img {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  object-fit: contain;
}

.bb-example-showcase__prompts {
  justify-self: center;
  inline-size: 100%;
  min-inline-size: 0;
  max-inline-size: 16.5rem;
}

.bb-example-showcase__prompts .bb-example-prompt {
  --bb-example-idle-cue-animation: bb-example-prompt-wiggle;
  inline-size: 100%;
  max-inline-size: none;
  padding-inline: var(--bb-spacing-4);
  border-color: transparent;
  font-family: inherit;
  text-align: start;
}

.bb-example-showcase__followup {
  display: grid;
  grid-template-rows: 1fr;
}

.bb-example-showcase__followup[inert] {
  grid-template-rows: 0fr;
  opacity: 0;
}

.bb-example-showcase__followup-card {
  min-block-size: 0;
}

.bb-example-showcase__followup-card > .bb-example-prompt {
  margin-block-start: var(--bb-spacing-2);
}

.bb-example-showcase__result {
  --bb-example-result-scale: 0.8;
  grid-column: 3;
  min-inline-size: 0;
  inline-size: 100%;
}

.bb-example-showcase__result:not([hidden]) {
  display: grid;
}

.bb-example-showcase__result-layer {
  grid-area: 1 / 1;
  align-self: center;
  min-inline-size: 0;
}

.bb-example-showcase__theme {
  justify-self: center;
  inline-size: min(100%, calc(26rem * var(--bb-example-result-scale)));
  overflow: hidden;
}

/* The surrounding surface owns the visible radius and shadow at any card zoom. */
.bb-example-showcase__theme > .bb-theme-summary-card {
  inline-size: 100%;
  border-radius: 0;
  box-shadow: none;
  zoom: var(--bb-example-result-scale);
}

.bb-example-showcase__listing {
  --bb-example-listing-gap: var(--bb-spacing-1);
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--bb-example-listing-gap);
  justify-self: center;
  inline-size: 100%;
}

.bb-example-showcase__listing > .bb-example-still {
  inline-size: 100%;
  min-inline-size: 0;
  max-inline-size: none;
  block-size: auto;
}

.bb-example-showcase__listing img {
  display: block;
  inline-size: 100%;
  block-size: auto;
}

@media (prefers-reduced-motion: no-preference) {
  :is([data-bb-example-idle-cue].bb-example-prompt, [data-bb-example-idle-cue] .bb-social-post-preview__artwork) {
    animation: var(--bb-example-idle-cue-animation) 6s ease-in-out 3s infinite;
    animation-play-state: var(--bb-example-idle-cue-play-state, running);
  }

  [data-bb-example-idle-cue-paused] {
    --bb-example-idle-cue-play-state: paused;
  }

  .bb-example-showcase__followup {
    transition-property: grid-template-rows, opacity;
    transition-duration: calc(2 * var(--bb-interface-motion-quick-duration));
    transition-timing-function: var(--bb-interface-motion-quick-easing);
  }

  .bb-example-showcase__result-layer.is-example-drawing {
    --bb-example-reveal-feather: var(--bb-spacing-4);
    --bb-example-reveal-bleed: var(--bb-spacing-3);
    --bb-example-reveal-fill-start: calc(-1 * (var(--bb-example-reveal-feather) + var(--bb-example-reveal-bleed)));
    --bb-example-reveal-fill-height: calc(100% + 2 * var(--bb-example-reveal-bleed));
    --bb-example-reveal-grain-width: calc(2 * var(--bb-example-reveal-feather));
    animation: bb-example-result-draw 440ms var(--bb-interface-motion-quick-easing);
  }
}

@keyframes bb-example-prompt-wiggle {
  0%, 12%, 100% { rotate: 0deg; }
  3% { rotate: -2deg; }
  6% { rotate: 2deg; }
  9% { rotate: -1deg; }
}

/* Move the grain's opaque center with the fill edge, across the card and its shadow. */
@keyframes bb-example-result-draw {
  from, to {
    mask-image: linear-gradient(black, black), var(--bb-example-artwork-grain);
    mask-repeat: no-repeat, repeat-y;
    mask-clip: no-clip;
  }

  from {
    mask-position: var(--bb-example-reveal-fill-start) center,
      calc(-1 * (var(--bb-example-reveal-grain-width) + var(--bb-example-reveal-bleed))) top;
    mask-size: 0% var(--bb-example-reveal-fill-height), var(--bb-example-reveal-grain-width) 32px;
  }

  to {
    mask-position: var(--bb-example-reveal-fill-start) center,
      calc(100% + var(--bb-example-reveal-feather) + var(--bb-example-reveal-bleed)) top;
    mask-size: calc(100% + var(--bb-example-reveal-feather) + 2 * var(--bb-example-reveal-bleed)) var(--bb-example-reveal-fill-height),
      var(--bb-example-reveal-grain-width) 32px;
  }
}

.bb-example-showcase__setup:not(:empty) {
  display: grid;
  justify-items: center;
  gap: var(--bb-spacing-4);
  max-inline-size: 48rem;
  margin-inline: auto;
  padding-block: var(--bb-spacing-8);
  text-align: center;
}

.bb-example-showcase__setup .bb-example-showcase__heading { margin: 0; }
.bb-example-showcase__setup p { margin: 0; }
.bb-example-showcase__setup > .bb-prose-block { text-align: center; }
.bb-example-showcase__paths {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--bb-spacing-2) var(--bb-spacing-4);
  margin: 0;
  text-align: start;
}
.bb-example-showcase__paths dt { font-weight: var(--bb-font-weight-bold); }
.bb-example-showcase__paths dd { margin: 0; }
.bb-example-showcase__paths .bb-semantic-icon { width: .75em; height: .75em; }
@media (width > ${exampleShowcaseCompactWidth}px) {
  .bb-example-showcase:has(.bb-example-showcase__detail) {
    align-content: stretch;
    grid-template-rows: minmax(0, 1fr);
  }

  .bb-example-showcase__content:has(.bb-example-showcase__detail),
  .bb-example-showcase__detail-slot:has(.bb-example-showcase__detail) {
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    min-block-size: 0;
  }

  .bb-example-showcase__content:has(.bb-example-showcase__detail) {
    width: min(100%, 88rem);
    padding-inline: clamp(var(--bb-spacing-4), 2.5vw, var(--bb-spacing-8));
    padding-block-end: var(--bb-spacing-3);
  }

  .bb-example-showcase__detail { min-block-size: 0; }

  .bb-example-showcase__showcase {
    block-size: 100%;
    display: grid;
    grid-template-rows: 0 auto minmax(0, 1fr);
    min-block-size: 0;
  }

  .bb-example-showcase__example {
    container-type: size;
  }

  .bb-example-showcase__screens {
    inline-size: min(100%, 28rem, calc((100cqb - var(--bb-spacing-2)) * 1.25));
  }

  .bb-example-showcase__listing {
    max-inline-size: calc((100cqb - var(--bb-spacing-2)) * 2.25 + 3 * var(--bb-example-listing-gap));
  }
}

@media (max-height: 620px) {
  .bb-example-showcase__result {
    --bb-example-result-scale: 0.66;
  }
}

@media (max-width: 540px) {
  .bb-example-showcase__theme {
    --bb-example-result-scale: 0.58;
  }
}

@media (max-width: ${exampleShowcaseCompactWidth}px) {
  .bb-example-showcase__example {
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
  }

  .bb-example-showcase__screens {
    justify-self: center;
    inline-size: min(82%, 22rem);
  }

  .bb-example-showcase__prompts {
    --bb-example-prompt-width: clamp(10.5rem, 49vw, 15rem);
    --bb-example-strip-edge: min(19%, 5rem);
    max-inline-size: min(100%, calc(2.5 * var(--bb-example-prompt-width)));
    overflow-x: auto;
    overscroll-behavior-inline: contain;
    scroll-snap-type: x mandatory;
    cursor: grab;
  }

  .bb-example-showcase__prompts:is(.is-panning, .is-advancing) {
    scroll-snap-type: none;
  }

  .bb-example-showcase__prompts.is-panning {
    cursor: grabbing;
  }

  .bb-example-showcase__prompt-list {
    display: flex;
    align-items: center;
    gap: var(--bb-spacing-2);
    box-sizing: content-box;
    inline-size: max-content;
    padding-block: var(--bb-spacing-3);
    padding-inline: calc((100% - var(--bb-example-prompt-width)) / 2);
  }

  .bb-example-showcase__prompt-list > .bb-example-prompt,
  .bb-example-showcase__followup {
    flex: none;
    inline-size: var(--bb-example-prompt-width);
    scroll-snap-align: center;
  }

  .bb-example-showcase__followup[inert] { display: none; }

  .bb-example-showcase__followup-card > .bb-example-prompt {
    margin-block-start: 0;
  }

  .bb-example-showcase__result {
    grid-column: 1;
  }
}
`;
