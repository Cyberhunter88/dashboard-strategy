import { css } from 'lit';

/** Shared responsive styles for editor panels; the complete host stylesheet follows below. */
const extractedPanelStyles = css`
  :host {
    display: block;
  }
  .panel-title {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .custom-item {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  @media (max-width: 480px) {
    :host .form-row:not(.toggle-row, .choice-row) {
      flex-direction: column;
      align-items: stretch;
      gap: 4px;
    }
    :host .form-row:not(.toggle-row, .choice-row) > select,
    :host .form-row:not(.toggle-row, .choice-row) > input {
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
      flex: none !important;
    }
    :host .form-row > .form-label {
      flex-basis: auto;
      min-width: 0;
      overflow-wrap: anywhere;
    }
  }
`;

/** Complete editor stylesheet, kept outside the stateful host. */
export const strategyEditorStyles = [
  extractedPanelStyles,
  css`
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
    /* Rounded card per group; the panels inside are rows separated by lines. */
    .panel-group-title {
      margin: 24px 4px 8px;
      font-size: 14px;
      font-weight: 500;
      color: var(--secondary-text-color);
    }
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

    /* -- Mobile responsive --------------------------------------------- */
    @media (max-width: 600px) {
      .card-config {
        padding: 12px 8px;
      }
      select,
      .form-row select {
        width: 100%;
        min-width: 0;
        padding: 8px 28px 8px 10px;
      }
      input[type='text'],
      input[type='number'] {
        width: 100%;
        padding: 8px 10px;
      }
      textarea {
        font-size: 11px;
        padding: 10px;
        min-height: 60px;
      }

      .entity-search-picker {
        width: 100%;
      }
      .entity-search-results {
        max-height: 240px;
      }
      .entity-search-result {
        padding: 8px 10px;
      }

      .custom-item {
        padding: 12px;
      }
      .custom-item-row {
        flex-direction: column;
      }
      .weather-start-add-row .btn-primary,
      .weather-start-add-row select {
        width: 100%;
      }

      .badge-add-section,
      .entity-item {
        flex-wrap: wrap;
      }
    }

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
    .description + .option-group-title,
    .form-row + .option-group-title {
      margin-top: 20px;
    }
  `,
];
