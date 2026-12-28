import { css } from 'lit';

/** Area and section order lists. */
export const listStyles = css`
  /* -- Area list ----------------------------------------------------- */
  .area-list {
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    overflow: hidden;
  }
  .area-item {
    border-bottom: 1px solid var(--divider-color);
    background: var(--card-background-color);
  }
  .area-item:last-child {
    border-bottom: none;
  }
  .area-item.dragging {
    opacity: 0.5;
  }
  .area-item.drag-over {
    border-top: 2px solid var(--primary-color);
  }
  .area-header {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    padding: 4px 8px;
    box-sizing: border-box;
  }
  .drag-handle,
  .entity-list-item .drag-icon {
    --mdc-icon-size: 20px;
    flex: none;
    color: var(--secondary-text-color);
    cursor: grab;
    user-select: none;
  }
  .drag-handle:active,
  .entity-list-item .drag-icon:active {
    cursor: grabbing;
  }
  .area-checkbox,
  .group-checkbox,
  .entity-checkbox {
    flex: none;
    width: 18px;
    height: 18px;
    margin: 0;
    cursor: pointer;
    accent-color: var(--primary-color);
  }
  .area-name {
    flex: 1;
    min-width: min-content;
    font-size: 14px;
    font-weight: 500;
  }
  .area-icon {
    --mdc-icon-size: 22px;
    flex: none;
    color: var(--secondary-text-color);
  }
  .nav-pin-button {
    background: none;
    border: none;
    padding: 8px;
    cursor: pointer;
    color: var(--secondary-text-color);
    opacity: 0.5;
    transition:
      opacity 0.15s,
      color 0.15s;
    display: flex;
    align-items: center;
  }
  .nav-pin-button.pinned {
    color: var(--primary-color);
    opacity: 1;
  }
  .nav-pin-button:hover:not(:disabled) {
    opacity: 1;
  }
  .nav-pin-button:disabled {
    opacity: 0.2;
    cursor: not-allowed;
  }
  .expand-button {
    background: none;
    border: none;
    padding: 8px;
    cursor: pointer;
    color: var(--secondary-text-color);
  }
  .expand-button:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
  .expand-button.expanded .expand-icon {
    transform: rotate(90deg);
  }
  .expand-icon {
    --mdc-icon-size: 22px;
    transition: transform 0.2s;
  }
  .area-content > *,
  .area-content .custom-item {
    min-width: 0;
    margin: 0;
  }
  .area-custom-cards {
    display: grid;
    gap: 12px;
  }
  .area-custom-cards-header {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .area-custom-cards .description {
    margin: 0;
  }
  .area-content {
    display: grid;
    gap: 12px;
    padding: 12px;
    border-top: 1px solid var(--divider-color);
    background: var(--secondary-background-color);
  }
  .loading-placeholder {
    padding: 12px;
    text-align: center;
    color: var(--secondary-text-color);
    font-style: italic;
  }

  /* -- Section order list --------------------------------------------- */
  .section-order-list {
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    overflow: hidden;
  }
  .section-order-item {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    padding: 4px 8px;
    box-sizing: border-box;
    background: var(--card-background-color);
    transition: opacity 0.2s;
  }
  .section-order-item.dragging {
    opacity: 0.4;
  }
  .section-order-item.drag-over {
    border-top: 2px solid var(--primary-color);
  }
  .section-order-item.disabled {
    opacity: 0.5;
  }
  .section-order-item .section-icon {
    --mdc-icon-size: 22px;
    flex: none;
    color: var(--secondary-text-color);
  }
  .section-order-list > div + div > .section-order-item,
  .section-order-list > .section-order-item + .section-order-item {
    border-top: 1px solid var(--divider-color);
  }
  .section-order-details {
    padding: 12px;
    border-top: 1px solid var(--divider-color);
    background: var(--secondary-background-color);
  }
  .override-icon {
    --mdc-icon-size: 18px;
    color: var(--primary-color);
  }
  .section-order-item .section-label {
    flex: 1;
    font-size: 14px;
    font-weight: 500;
  }
  .stack-move-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 40px;
    min-height: 40px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--primary-text-color);
    cursor: pointer;
  }
  .stack-move-button:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: -2px;
  }
  .stack-move-button:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .section-order-item .section-hidden-tag {
    font-size: 12px;
    color: var(--secondary-text-color);
    font-style: italic;
    margin-left: 8px;
  }
  .section-order-compact {
    margin-top: 8px;
    padding: 10px 12px;
    border: 1px dashed var(--divider-color);
    border-radius: 8px;
    background: var(--secondary-background-color);
  }
  .compact-title {
    margin-bottom: 8px;
    font-size: 12px;
    font-weight: 500;
    color: var(--secondary-text-color);
  }
  .compact-chip-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .compact-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 8px;
    border-radius: 999px;
    background: var(--card-background-color);
    color: var(--secondary-text-color);
    font-size: 12px;
    border: 1px solid var(--divider-color);
  }
  .compact-chip ha-icon {
    --mdc-icon-size: 14px;
  }
`;
