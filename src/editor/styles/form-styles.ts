import { css } from 'lit';

/** Form rows, inputs, selects, YAML fields and buttons. */
export const formStyles = css`
  /* -- Form rows ----------------------------------------------------- */
  .form-row {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 8px;
  }
  .form-row label {
    font-size: 14px;
    color: var(--primary-text-color);
  }
  .form-row > .form-label {
    flex: 0 0 38%;
    min-width: 0;
  }
  .form-row > .form-control,
  .form-row > .form-label + select,
  .form-row > .form-label + input[type='range'],
  .form-row > ha-input,
  .form-row > ha-textfield {
    flex: 1;
    min-width: 0;
  }
  /* Label on the left, control on the right, like Home Assistant's own settings. */
  .toggle-row,
  .choice-row {
    min-height: 40px;
    margin-bottom: 0;
    cursor: pointer;
  }
  .toggle-row > label,
  .toggle-row > span {
    flex: 1;
    padding: 8px 0;
    cursor: pointer;
  }
  .toggle-row > input[type='checkbox'] {
    position: relative;
    order: 1;
    flex: none;
    width: 40px;
    height: 24px;
    margin: 0;
    appearance: none;
    -webkit-appearance: none;
    border-radius: 12px;
    background: color-mix(in srgb, var(--primary-text-color) 28%, transparent);
    cursor: pointer;
    transition: background-color 0.15s ease;
  }
  .toggle-row > input[type='checkbox']::before {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    transition: transform 0.15s ease;
  }
  .toggle-row > input[type='checkbox']:checked {
    background: var(--primary-color);
  }
  .toggle-row > input[type='checkbox']:checked::before {
    transform: translateX(16px);
  }
  .toggle-row > input[type='checkbox']:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .toggle-row > input[type='checkbox']:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
  .choice-row > input[type='radio'] {
    flex: none;
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: var(--primary-color);
    cursor: pointer;
  }
  .choice-row > label {
    flex: 1;
    cursor: pointer;
  }
  @media (forced-colors: active) {
    .toggle-row > input[type='checkbox'] {
      appearance: auto;
      -webkit-appearance: auto;
    }
    .toggle-row > input[type='checkbox']::before {
      content: none;
    }
  }
  .form-row label.disabled-label {
    cursor: not-allowed;
    opacity: 0.5;
  }
  .description {
    font-size: 13px;
    color: var(--secondary-text-color);
    margin: 0 0 12px;
    line-height: 1.4;
  }
  .toggle-row + .description {
    margin: -4px 52px 10px 0;
  }
  .description strong {
    font-weight: 600;
    color: var(--primary-text-color);
  }
  .option-groups {
    display: grid;
    gap: 24px;
  }
  .option-group-title {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 4px;
    font-size: 14px;
    font-weight: 500;
    color: var(--primary-color);
  }
  .option-group-title ha-icon {
    --mdc-icon-size: 20px;
  }
  .option-group + .option-group:not(.option-groups > *) {
    margin-top: 16px;
  }

  /* -- Native <select> — HA-like ------------------------------------- */
  select,
  .form-row select {
    cursor: pointer;
    font-family: inherit;
    font-size: 14px;
    padding: 10px 32px 10px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background-color: var(--card-background-color);
    color: var(--primary-text-color);
    appearance: none;
    -webkit-appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24'%3E%3Cpath fill='%236e6e6e' d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 10px center;
    background-size: 16px;
    transition: border-color 0.2s ease;
  }
  select:focus,
  .form-row select:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 1px var(--primary-color);
  }
  select:hover,
  .form-row select:hover {
    border-color: var(--primary-color);
  }

  /* -- Native <input type="text/number"> — HA-like ------------------- */
  input[type='text'],
  input[type='number'] {
    font-family: inherit;
    font-size: 14px;
    padding: 10px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background: var(--card-background-color);
    color: var(--primary-text-color);
    transition: border-color 0.2s ease;
    box-sizing: border-box;
  }
  input[type='text']:focus,
  input[type='number']:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 1px var(--primary-color);
  }
  input[type='text']:hover,
  input[type='number']:hover {
    border-color: var(--primary-color);
  }
  input[type='text']::placeholder {
    color: var(--secondary-text-color);
    opacity: 0.7;
  }

  /* -- Native <textarea> — YAML editors ------------------------------ */
  textarea {
    font-family: 'Roboto Mono', 'SFMono-Regular', 'Consolas', 'Liberation Mono', monospace;
    font-size: 12px;
    line-height: 1.5;
    padding: 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    background: var(--card-background-color);
    color: var(--primary-text-color);
    resize: vertical;
    min-height: 80px;
    box-sizing: border-box;
    transition: border-color 0.2s ease;
    tab-size: 2;
  }
  textarea:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 1px var(--primary-color);
  }
  textarea:hover {
    border-color: var(--primary-color);
  }
  textarea::placeholder {
    color: var(--secondary-text-color);
    opacity: 0.7;
    font-family: inherit;
  }

  /* -- Buttons — HA-like --------------------------------------------- */
  button {
    font-family: inherit;
    font-size: 14px;
  }
  .btn-primary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 40px;
    padding: 0 18px;
    border: none;
    border-radius: 20px;
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    color: var(--primary-color);
    cursor: pointer;
    font-weight: 500;
    transition: background-color 0.15s ease;
  }
  .btn-primary + .description,
  .custom-item-row + .description {
    margin-top: 12px;
  }
  .custom-item > .text-btn {
    margin-top: 12px;
  }
  .btn-primary:hover {
    background: color-mix(in srgb, var(--primary-color) 24%, transparent);
  }
  .btn-primary ha-icon {
    --mdc-icon-size: 18px;
  }
  .card-picker-footer .btn-primary {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
  .card-picker-footer .btn-primary:hover {
    opacity: 0.9;
  }
  button:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 1px;
  }
  .btn-remove,
  .badge-remove-btn {
    --mdc-icon-size: 20px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 36px;
    height: 36px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: none;
    color: var(--secondary-text-color);
    cursor: pointer;
    transition:
      color 0.15s ease,
      background-color 0.15s ease;
  }
  .btn-remove:hover,
  .badge-remove-btn:hover {
    background: color-mix(in srgb, var(--error-color, #db4437) 12%, transparent);
    color: var(--error-color, #db4437);
  }
  .icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--secondary-text-color);
    padding: 4px;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    transition: color 0.15s ease;
  }
  .icon-btn:hover {
    color: var(--primary-text-color);
  }
  .text-btn,
  .tag-button {
    background: none;
    border: 1px solid var(--divider-color);
    cursor: pointer;
    color: var(--secondary-text-color);
    padding: 6px 14px;
    border-radius: 16px;
    font-size: 13px;
    transition:
      color 0.15s ease,
      border-color 0.15s ease;
  }
  .tag-button {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 3px 10px;
    font-size: 12px;
  }
  .text-btn:hover,
  .tag-button:hover {
    color: var(--primary-text-color);
    border-color: var(--primary-color);
  }
`;
