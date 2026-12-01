/**
 * fluent-card — a minimal Card surface for @fluentui/web-components 3.x,
 * which no longer ships the v2 `fluent-card` element.
 *
 * It keeps the token contract used by the assignment's reference styles:
 *   --card-border-radius, --card-elevation, --card-padding
 * and exposes a default slot, so the card's own content stays in the light DOM.
 */
const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      display: block;
      box-sizing: border-box;
      background: var(--card-background, var(--colorNeutralBackground1, #ffffff));
      border: var(--card-border, 1px solid var(--colorNeutralStroke2, #e5e5e5));
      border-radius: var(--card-border-radius, 12px);
      box-shadow: var(--card-elevation, none);
      overflow: visible;
    }
  </style>
  <slot></slot>
`;

class FluentCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).appendChild(template.content.cloneNode(true));
  }
}

if (!customElements.get('fluent-card')) {
  customElements.define('fluent-card', FluentCard);
}
