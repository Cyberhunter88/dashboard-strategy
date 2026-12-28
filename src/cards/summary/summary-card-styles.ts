import { css } from 'lit';

export const summaryCardStyles = css`
  :host {
    display: block;
    cursor: pointer;
  }
  ha-card {
    padding: 12px 16px;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    text-align: left;
    gap: 16px;
    height: 100%;
    min-height: 72px;
    box-sizing: border-box;
    /* Background, border, radius, shadow and blur come from ha-card and the theme. */
    overflow: hidden;
    transition: transform 0.18s ease-in-out;
  }
  ha-card:active {
    transform: scale(0.97);
  }
  @media (prefers-reduced-motion: reduce) {
    ha-card {
      transition: none;
    }
    ha-card:active {
      transform: none;
    }
  }
  ha-card:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .icon-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 40px;
    width: 40px;
    height: 40px;
    border-radius: var(--ha-tile-icon-border-radius, 50%);
    /* Tinted circle like the native tile card. */
    background: color-mix(in srgb, currentColor 20%, transparent);
    transition: color 0.3s;
  }
  .icon {
    --mdc-icon-size: 24px;
  }
  .content {
    min-width: 0;
    flex: 1;
  }
  .name {
    font-size: 14px;
    font-weight: 500;
    line-height: 20px;
    color: var(--primary-text-color);
    overflow: hidden;
    text-overflow: ellipsis;
    overflow-wrap: anywhere;
  }
  /* Same metrics as the native tile card, so both line up side by side. */
  ha-card.compact {
    padding: 8px 10px;
    gap: 10px;
    min-height: 56px;
  }
  ha-card.compact .icon-wrap {
    flex-basis: 36px;
    width: 36px;
    height: 36px;
  }
  ha-card.compact .name {
    font-size: 13px;
    line-height: 18px;
  }
  ha-card.slim {
    min-height: 42px;
    padding: 5px 10px;
    gap: 8px;
  }
  ha-card.slim .icon-wrap {
    flex-basis: 26px;
    width: 26px;
    height: 26px;
  }
  ha-card.slim .icon {
    --mdc-icon-size: 16px;
  }
  ha-card.slim .name {
    font-size: 12px;
    line-height: 16px;
  }
  ha-card.center {
    justify-content: center;
    text-align: center;
  }
  ha-card.center .content {
    flex: 0 1 auto;
  }
`;
