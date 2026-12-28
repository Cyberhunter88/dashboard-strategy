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
  .description + .option-group-title,
  .form-row + .option-group-title {
    margin-top: 20px;
  }
`;
