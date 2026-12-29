import { css } from 'lit';

/** Panels, groups, option search and descriptions. */
export const layoutStyles = css`
  /* -- Base layout --------------------------------------------------- */
  .card-config {
    padding: 16px;
    font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, Roboto, sans-serif));
    font-size: var(--ha-font-size-m, var(--mdc-typography-body1-font-size, 14px));
    color: var(--primary-text-color);
  }
  .option-search {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .option-search-icon {
    --mdc-icon-size: 20px;
    position: absolute;
    top: 12px;
    left: 14px;
    color: var(--secondary-text-color);
    pointer-events: none;
  }
  .option-search-input {
    width: 100%;
    height: 44px;
    box-sizing: border-box;
    padding: 0 16px 0 44px;
    border: 1px solid transparent;
    border-radius: 22px;
    background: var(--secondary-background-color);
    color: var(--primary-text-color);
    font: inherit;
  }
  .option-search-input:focus {
    outline: none;
    border-color: var(--primary-color);
  }
  .option-search-results {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-height: 320px;
    margin: 0;
    padding: 0;
    overflow: auto;
    list-style: none;
  }
  .option-search-result {
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 100%;
    padding: 8px 10px;
    border: 1px solid transparent;
    border-radius: 8px;
    background: var(--secondary-background-color);
    color: var(--primary-text-color);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .option-search-result:disabled {
    opacity: 0.7;
    cursor: default;
  }
  .option-search-result:hover:not(:disabled),
  .option-search-result:focus-visible {
    border-color: var(--primary-color);
  }
  .option-search-meta {
    color: var(--secondary-text-color);
    font-size: 0.85em;
  }
  .option-search-changed {
    align-self: flex-end;
    min-height: 32px;
    padding: 0 12px;
    border: 1px solid var(--divider-color, #e8e8e8);
    border-radius: 16px;
    background: none;
    color: var(--secondary-text-color);
    font-size: 13px;
    cursor: pointer;
  }
  .option-search-changed[aria-pressed='true'] {
    border-color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    color: var(--primary-text-color);
  }
  .editor-tabs {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 4px;
    margin: 12px 0;
    padding: 4px;
    border-radius: 16px;
    background: var(--secondary-background-color);
  }
  .editor-tab {
    --mdc-icon-size: 22px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    min-width: 0;
    padding: 8px 2px;
    border: none;
    border-radius: 12px;
    background: none;
    color: var(--secondary-text-color);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
  }
  .editor-tab > span {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .editor-tab[aria-selected='true'] {
    background: var(--card-background-color, #fff);
    color: var(--primary-color);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
  }
  /* The panels of the open tab are rows separated by lines. */
  .panel-group {
    border: 1px solid var(--divider-color, #e8e8e8);
    border-radius: var(--ha-card-border-radius, 12px);
    background: var(--card-background-color, #fff);
  }
  .section.panel {
    overflow: visible;
  }
  .section.panel.collapsed {
    overflow: hidden;
  }
  .section.panel + .section.panel {
    border-top: 1px solid var(--divider-color, #e8e8e8);
  }
  .panel-header {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-height: 64px;
    padding: 10px 14px;
    background: none;
    border: none;
    border-radius: var(--ha-card-border-radius, 12px);
    cursor: pointer;
    font: inherit;
    color: var(--primary-text-color);
    text-align: left;
  }
  .panel-header:hover {
    background: color-mix(in srgb, var(--primary-text-color) 4%, transparent);
  }
  .panel-header:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: -2px;
  }
  .panel-icon {
    --mdc-icon-size: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    color: var(--primary-color);
  }
  .panel-text {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .panel-title {
    font-size: 15px;
    font-weight: 500;
  }
  .panel-description {
    font-size: 13px;
    line-height: 1.35;
    color: var(--secondary-text-color);
  }
  .panel-chevron {
    --mdc-icon-size: 22px;
    flex: none;
    color: var(--secondary-text-color);
    transition: transform 0.2s ease;
  }
  .panel.collapsed .panel-chevron {
    transform: rotate(-90deg);
  }
  .panel-body {
    padding: 4px 16px 20px;
  }
  .panel-body > .section + .section {
    margin-top: 24px;
    padding-top: 20px;
    border-top: 1px solid var(--divider-color, #e8e8e8);
  }
  .section-title {
    margin: 0 0 8px;
    font-size: 15px;
    font-weight: 500;
    color: var(--primary-text-color);
  }
`;
