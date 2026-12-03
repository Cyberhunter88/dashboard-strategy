// @vitest-environment happy-dom
import { render } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { renderCustomContentPanel, type CustomContentPanelHost } from './CustomContentPanel';
import type { CustomViewsPanelHost } from './CustomViewsPanel';

function makeHost(config: CustomContentPanelHost['_config'] = {}): CustomContentPanelHost {
  const customViewsHost: CustomViewsPanelHost = {
    _config: {} as CustomViewsPanelHost['_config'],
    _hass: null,
    _refDashboards: [],
    _getSortedAreas: () => [],
    _addCustomView: vi.fn(),
    _addCustomRefView: vi.fn(),
    _loadRefDashboards: vi.fn(async () => undefined),
    _refDashboardChanged: vi.fn(),
    _refViewChanged: vi.fn(),
    _removeCustomView: vi.fn(),
    _updateCustomViewField: vi.fn(),
    _updateCustomViewAfterView: vi.fn(),
    _updateCustomViewYaml: vi.fn(),
  };
  return {
    _config: config,
    customViewsHost,
    _addCustomBadge: vi.fn(),
    _removeCustomBadge: vi.fn(),
    _updateCustomBadgeYaml: vi.fn(),
  };
}

function mount(template: ReturnType<typeof renderCustomContentPanel>): HTMLElement {
  const container = document.createElement('div');
  render(template, container);
  return container;
}

describe('custom content panel', () => {
  it('renders badges and custom views, with cards and sections left to the weather-start layout', () => {
    const host = makeHost({ custom_badges: [{ yaml: 'type: entity' }, { _yaml_error: 'bad' }] });
    const container = mount(renderCustomContentPanel(host));
    expect(container.querySelector('#custom-cards-list')).toBeNull();
    expect(container.querySelector('#custom-sections-list')).toBeNull();
    expect(container.querySelector('#custom-views-list')).toBeTruthy();
    const badges = container.querySelectorAll('#custom-badges-list .custom-item');
    expect(badges).toHaveLength(2);
    expect(badges[1].querySelector('.custom-item-validation')?.textContent).toContain('bad');

    const textarea = badges[0].querySelector<HTMLTextAreaElement>('textarea')!;
    textarea.value = 'type: entity\nentity: sun.sun';
    textarea.dispatchEvent(new Event('change'));
    expect(host._updateCustomBadgeYaml).toHaveBeenCalledWith(0, 'type: entity\nentity: sun.sun');

    badges[1].querySelector<HTMLButtonElement>('.btn-remove')!.click();
    expect(host._removeCustomBadge).toHaveBeenCalledWith(1);
  });
});
