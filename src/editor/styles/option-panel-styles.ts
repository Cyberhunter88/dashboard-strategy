import { css } from 'lit';

/** Labelled selects and grouped options. */
export const optionPanelStyles = css`
  /* -- Option panels (labelled selects, grouped options) ------------- */
  .form-row .row-icon {
    --mdc-icon-size: 20px;
    margin-right: 10px;
    color: var(--secondary-text-color);
    vertical-align: middle;
  }
  * + h3.subsection-title,
  .description + .subsection-title,
  .form-row + .subsection-title,
  ha-textfield + .subsection-title,
  ha-input + .subsection-title {
    margin-top: 24px;
  }
  /* Options that belong to the switch above them. */
  .nested-options {
    margin: 0 0 12px;
    padding: 4px 0 4px 14px;
    border-left: 2px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
  }
  .nested-options > :last-child {
    margin-bottom: 0;
  }
  .nested-options + .subsection-title {
    margin-top: 24px;
  }
  .more-options {
    margin-top: 16px;
    border-top: 1px solid var(--divider-color, #e8e8e8);
  }
  .more-options:first-child {
    margin-top: 0;
    border-top: none;
  }
  .more-options > summary {
    padding: 14px 0;
    font-weight: 500;
    cursor: pointer;
  }
  .description + .option-group-title,
  .form-row + .option-group-title {
    margin-top: 20px;
  }
  .nested-title {
    margin: 8px 0;
    font-size: 14px;
    font-weight: 500;
  }
  .entity-list-block {
    margin-bottom: 12px;
    outline: none;
  }
  .entity-menu {
    width: 100%;
    margin-bottom: 12px;
  }
  .entity-search-picker {
    margin-bottom: 12px;
  }
  .placement-row {
    min-height: 48px;
    margin-bottom: 0;
  }
  .placement-row > label {
    flex: 1;
    min-width: 0;
  }
  .placement-row > select {
    flex: 0 1 48%;
    min-width: 0;
  }
  /* -- Status tiles --------------------------------------------------- */
  .status-tile > .toggle-row {
    flex: 1;
    min-width: 0;
  }
  .status-tile > .toggle-row > label,
  .status-tile > .section-label {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .status-tile-moves {
    display: flex;
    flex: none;
  }
  .status-tile .stack-move-button {
    --mdc-icon-size: 20px;
    min-width: 32px;
  }
  .section-order-list + .subsection-title {
    margin-top: 24px;
  }
  .list-hint {
    margin-top: 12px;
  }
  /* -- Quick start ---------------------------------------------------- */
  .presets {
    margin-bottom: 16px;
  }
  .presets-title {
    margin-bottom: 8px;
    font-size: 14px;
    font-weight: 500;
  }
  .presets-list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .preset {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px;
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    background: var(--card-background-color);
    color: var(--primary-text-color);
    text-align: start;
    cursor: pointer;
  }
  .preset ha-icon {
    color: var(--primary-color);
  }
  .preset[aria-pressed='true'] {
    border-color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 10%, var(--card-background-color));
  }
  .preset-name {
    font-weight: 500;
  }
  .preset-description {
    font-size: 12px;
    line-height: 1.35;
    color: var(--secondary-text-color);
  }
`;
