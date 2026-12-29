import { css } from 'lit';

/** Mobile overrides; must follow the rules above. */
export const responsiveStyles = css`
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

    /* In a column the basis would be a height. */
    .weather-start-add-row select {
      flex-basis: auto;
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
`;
