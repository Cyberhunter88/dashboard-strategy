import { css } from 'lit';

/** Layout shared by the lights and covers group cards. */
export const groupCardStyles = css`
  :host {
    display: block;
  }
  :host([hidden]) {
    display: none;
  }
  .lights-section,
  .covers-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
  }
  .light-grid,
  .cover-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 8px;
  }
  .floor-section,
  .area-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
`;

/** Frame, header and members of a light group. */
export const lightGroupBlockStyles = css`
  .group-block {
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    /* Always 1px: borderless themes would otherwise hide the frame. */
    border: 1px solid var(--ha-card-border-color, var(--divider-color));
    border-radius: calc(var(--ha-card-border-radius, 12px) + 4px);
    background: color-mix(
      in srgb,
      var(--ha-card-background, var(--card-background-color)) 92%,
      var(--primary-color) 8%
    );
  }
  .group-header {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 8px;
    align-items: start;
  }
  .group-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    margin-top: 6px;
    border: none;
    border-radius: 999px;
    background: var(--secondary-background-color);
    color: var(--primary-text-color);
    cursor: pointer;
    transition: transform 0.2s ease;
  }
  .group-toggle:hover {
    background: color-mix(in srgb, var(--secondary-background-color) 75%, var(--primary-color) 25%);
  }
  .group-toggle ha-icon {
    --mdc-icon-size: 18px;
    transition: transform 0.2s ease;
  }
  .group-toggle[aria-expanded='true'] ha-icon {
    transform: rotate(90deg);
  }
  .group-children {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 8px;
    padding-left: 44px;
  }
  .group-children[hidden] {
    display: none;
  }
`;
