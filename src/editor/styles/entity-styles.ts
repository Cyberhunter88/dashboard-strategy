import { css } from 'lit';

/** Entity groups, badges, search picker, favorites and room pins. */
export const entityStyles = css`
  /* -- Entity groups ------------------------------------------------- */
  .entity-groups {
    display: grid;
    gap: 8px;
  }
  .entity-group {
    min-width: 0;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background: var(--card-background-color);
    overflow: hidden;
  }
  .entity-group-header {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 48px;
    padding: 4px 12px;
    box-sizing: border-box;
    cursor: pointer;
    user-select: none;
    transition: background-color 0.15s ease;
  }
  .entity-group-header:hover {
    background: var(--secondary-background-color);
  }
  .group-checkbox[data-indeterminate='true'] {
    opacity: 0.6;
  }
  .entity-group-header ha-icon {
    --mdc-icon-size: 20px;
    color: var(--secondary-text-color);
  }
  .group-name {
    flex: 1;
    font-weight: 500;
    font-size: 14px;
  }
  .entity-count {
    min-width: 24px;
    padding: 2px 6px;
    box-sizing: border-box;
    border-radius: 10px;
    background: var(--secondary-background-color);
    color: var(--secondary-text-color);
    font-size: 12px;
    text-align: center;
  }
  .expand-button-small {
    background: none;
    border: none;
    padding: 4px;
    cursor: pointer;
    color: var(--secondary-text-color);
  }
  .expand-button-small.expanded .expand-icon-small {
    transform: rotate(90deg);
  }
  .expand-icon-small {
    --mdc-icon-size: 20px;
    transition: transform 0.2s;
  }

  /* -- Entity list --------------------------------------------------- */
  .entity-list {
    padding: 8px 12px;
    border-top: 1px solid var(--divider-color);
  }
  .entity-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 0;
  }
  .entity-name {
    flex: 1;
    font-size: 14px;
  }
  .entity-id {
    font-size: 11px;
    color: var(--secondary-text-color);
    font-family: 'Roboto Mono', monospace;
    overflow-wrap: anywhere;
  }
  .empty-state {
    margin-bottom: 12px;
    padding: 16px;
    border: 1px dashed var(--divider-color);
    border-radius: 8px;
    text-align: center;
    color: var(--secondary-text-color);
  }

  /* -- Badge entity management --------------------------------------- */
  .badge-separator {
    padding: 8px 0 4px;
    font-size: 12px;
    font-weight: 500;
    color: var(--secondary-text-color);
    border-top: 1px dashed var(--divider-color);
    margin-top: 4px;
  }
  .badge-additional-item {
    padding-left: 0;
  }
  .badge-add-section {
    display: flex;
    gap: 8px;
    padding: 8px 0 4px;
    align-items: center;
  }
  .badge-entity-picker {
    flex: 1;
    padding: 8px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background-color: var(--card-background-color);
    color: var(--primary-text-color);
    font-size: 13px;
  }
  .badge-add-button {
    min-height: 36px;
    padding: 0 16px;
    border: none;
    border-radius: 18px;
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    color: var(--primary-color);
    cursor: pointer;
    font-weight: 500;
  }
  .badge-name-checkbox {
    margin-left: auto;
    margin-right: 2px;
    width: 14px;
    height: 14px;
    cursor: pointer;
    accent-color: var(--primary-color);
  }
  .badge-name-label {
    font-size: 11px;
    color: var(--secondary-text-color);
    margin-right: 8px;
    white-space: nowrap;
  }

  /* -- Entity search picker ------------------------------------------ */
  .entity-search-picker {
    position: relative;
    flex: 1;
    min-width: 0;
  }
  .entity-search-picker + .description {
    margin-top: 8px;
  }
  .entity-search-input {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background: var(--card-background-color);
    color: var(--primary-text-color);
    font-family: inherit;
    font-size: 14px;
    box-sizing: border-box;
    transition: border-color 0.2s ease;
  }
  .entity-search-input:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 1px var(--primary-color);
  }
  .entity-search-input::placeholder {
    color: var(--secondary-text-color);
    opacity: 0.7;
  }
  .entity-search-results {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    z-index: 10;
    margin-top: 4px;
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    background: var(--card-background-color);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
    overflow: hidden;
    max-height: 320px;
    overflow-y: auto;
  }
  .entity-search-result {
    display: flex;
    flex-direction: column;
    padding: 10px 14px;
    cursor: pointer;
    transition: background-color 0.1s ease;
    border-bottom: 1px solid var(--divider-color);
  }
  .entity-search-result:last-child {
    border-bottom: none;
  }
  .entity-search-result:hover {
    background: var(--secondary-background-color);
  }
  .entity-search-result .entity-search-name {
    font-size: 14px;
    font-weight: 500;
    color: var(--primary-text-color);
  }
  .entity-search-result .entity-search-id {
    font-size: 11px;
    color: var(--secondary-text-color);
    font-family: 'Roboto Mono', monospace;
    margin-top: 2px;
  }
  .entity-search-no-results {
    padding: 12px 14px;
    color: var(--secondary-text-color);
    font-style: italic;
    font-size: 13px;
  }

  /* -- Favorites / Room Pins list items ------------------------------ */
  .entity-list-container {
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    overflow: hidden;
  }
  .entity-list-item {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    padding: 4px 8px;
    box-sizing: border-box;
    border-bottom: 1px solid var(--divider-color);
    background: var(--card-background-color);
    transition: background-color 0.1s ease;
  }
  .entity-list-item:last-child {
    border-bottom: none;
  }
  .entity-list-item:hover {
    background: var(--secondary-background-color);
  }
  .entity-list-item.dragging {
    opacity: 0.5;
  }
  .entity-list-item.drag-over {
    border-top: 2px solid var(--primary-color);
  }
  .entity-list-item .item-info {
    flex: 1;
    min-width: 0;
    font-size: 14px;
  }
  .entity-list-item .item-name {
    font-weight: 500;
    color: var(--primary-text-color);
  }
  .entity-list-item .item-entity-id {
    display: block;
    margin-top: 2px;
    font-size: 12px;
    color: var(--secondary-text-color);
    font-family: 'Roboto Mono', monospace;
    overflow-wrap: anywhere;
  }
  .entity-list-item .item-area {
    --mdc-icon-size: 14px;
    display: block;
    font-size: 11px;
    color: var(--secondary-text-color);
    margin-top: 2px;
  }
`;
