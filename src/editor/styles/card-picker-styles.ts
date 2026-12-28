import { css } from 'lit';

/** Card picker dialog. */
export const cardPickerStyles = css`
  /* -- Card Picker Overlay -------------------------------------------- */
  .card-picker-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(0, 0, 0, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
  }
  .card-picker-dialog {
    background: var(--card-background-color, #fff);
    border-radius: var(--ha-card-border-radius, 12px);
    width: 100%;
    max-width: 560px;
    max-height: 82vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    overflow: hidden;
  }
  .card-picker-header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--divider-color);
    flex-shrink: 0;
  }
  .card-picker-header-title {
    flex: 1;
    font-weight: 500;
    font-size: 15px;
    color: var(--primary-text-color);
  }
  .card-picker-icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--secondary-text-color);
    padding: 4px;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    line-height: 1;
    transition: color 0.15s ease;
  }
  .card-picker-icon-btn:hover {
    color: var(--primary-text-color);
  }
  .card-picker-search-row {
    padding: 10px 16px 6px;
    flex-shrink: 0;
  }
  .card-picker-search-row input {
    width: 100%;
    box-sizing: border-box;
    padding: 8px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background: var(--secondary-background-color);
    color: var(--primary-text-color);
    font-size: 13px;
    font-family: inherit;
    outline: none;
  }
  .card-picker-search-row input:focus {
    border-color: var(--primary-color);
  }
  .card-type-grid {
    flex: 1;
    overflow-y: auto;
    padding: 8px 16px 16px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }
  .card-type-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 12px 6px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background: var(--secondary-background-color);
    cursor: pointer;
    gap: 6px;
    transition:
      border-color 0.15s ease,
      background 0.15s ease;
    font-family: inherit;
    min-height: 72px;
  }
  .card-type-btn:hover {
    border-color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 8%, var(--card-background-color));
  }
  .card-type-btn ha-icon {
    color: var(--primary-color);
  }
  .card-type-btn span {
    font-size: 11px;
    color: var(--primary-text-color);
    text-align: center;
    line-height: 1.3;
  }
  .card-editor-content {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .card-editor-visual-host {
    display: block;
  }
  .card-editor-yaml-label {
    font-size: 12px;
    color: var(--secondary-text-color);
  }
  .card-editor-yaml-area {
    width: 100%;
    box-sizing: border-box;
    min-height: 160px;
    padding: 10px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background: var(--secondary-background-color);
    color: var(--primary-text-color);
    font-size: 12px;
    font-family: monospace;
    resize: vertical;
    outline: none;
  }
  .card-editor-yaml-area:focus {
    border-color: var(--primary-color);
  }
  .card-picker-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 12px 16px;
    border-top: 1px solid var(--divider-color);
    flex-shrink: 0;
  }
  .btn-secondary {
    padding: 10px 20px;
    border-radius: var(--ha-card-border-radius, 12px);
    border: 1px solid var(--divider-color);
    background: var(--card-background-color);
    color: var(--primary-text-color);
    cursor: pointer;
    font-weight: 500;
    font-family: inherit;
    font-size: 14px;
    transition: border-color 0.2s ease;
  }
  .btn-secondary:hover {
    border-color: var(--primary-color);
  }
`;
