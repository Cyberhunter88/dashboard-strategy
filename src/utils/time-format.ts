// ====================================================================
// Time format — clock times in the format of the Home Assistant profile
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';

export function profileLanguage(hass: HomeAssistant): string {
  return hass.locale?.language || hass.language || 'en';
}

export function profileTimeZone(hass: HomeAssistant): string | undefined {
  return hass.locale?.time_zone === 'server' ? hass.config?.time_zone : undefined;
}

export function formatClockTime(date: Date, hass: HomeAssistant): string {
  const format = hass.locale?.time_format;
  const options: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: profileTimeZone(hass),
  };
  if (format === '12') options.hour12 = true;
  if (format === '24') options.hourCycle = 'h23';
  return new Intl.DateTimeFormat(format === 'system' ? undefined : profileLanguage(hass), options).format(date);
}
