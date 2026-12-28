import { cardPickerStyles } from './styles/card-picker-styles';
import { customItemStyles } from './styles/custom-item-styles';
import { entityStyles } from './styles/entity-styles';
import { formStyles } from './styles/form-styles';
import { layoutStyles } from './styles/layout-styles';
import { listStyles } from './styles/list-styles';
import { optionPanelStyles } from './styles/option-panel-styles';
import { panelStyles } from './styles/panel-styles';
import { responsiveStyles } from './styles/responsive-styles';

/** Complete editor stylesheet. The order matters: later rules override earlier ones. */
export const strategyEditorStyles = [
  panelStyles,
  layoutStyles,
  formStyles,
  listStyles,
  entityStyles,
  customItemStyles,
  responsiveStyles,
  cardPickerStyles,
  optionPanelStyles,
];
