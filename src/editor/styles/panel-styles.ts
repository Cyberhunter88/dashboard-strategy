import { css } from 'lit';

/** Wrapping and narrow-screen rules shared by all panels. */
export const panelStyles = css`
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
