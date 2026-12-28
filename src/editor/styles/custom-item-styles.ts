import { css } from 'lit';

/** Custom views, cards, sections and badges. */
export const customItemStyles = css`
  /* -- Custom view/card/badge items ---------------------------------- */
  .custom-item {
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    padding: 16px;
    margin-bottom: 12px;
    background: var(--card-background-color);
  }
  .custom-item-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .custom-item-header strong {
    font-size: 14px;
    font-weight: 500;
  }
  .custom-item-fields {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .area-custom-card-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .custom-card-target {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .custom-card-target label {
    flex: 0 0 38%;
    font-size: 14px;
  }
  .custom-card-target select {
    flex: 1;
    min-width: 0;
  }
  .custom-item-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    min-width: 0;
  }
  .custom-item-row > * {
    min-width: 0;
  }
  .weather-start-add-row {
    align-items: stretch;
    margin-top: 10px;
  }
  .weather-start-add-row .btn-primary {
    flex: 0 1 auto;
    padding: 10px 14px;
  }
  .weather-start-add-row select {
    flex: 1 1 180px;
    min-width: 160px;
  }
  .custom-item-validation:empty {
    display: none;
  }
  .yaml-status {
    --mdc-icon-size: 18px;
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 8px 0 0;
    font-size: 13px;
  }
  .yaml-status.error {
    color: var(--error-color);
  }
  .yaml-status.valid {
    color: var(--success-color, green);
  }
  .custom-content-grid {
    display: grid;
    gap: 24px;
  }
  .subsection-title {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 8px;
    font-size: 14px;
    font-weight: 500;
    color: var(--primary-color);
  }
  .subsection-title a {
    --mdc-icon-size: 20px;
    margin-left: auto;
    color: var(--secondary-text-color);
  }
`;
