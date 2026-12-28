// ====================================================================
// ROOM VIEW — Camera cards (native and WebRTC)
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';
import type { LovelaceCardConfig } from '../../types/lovelace';
import type { CameraWebrtcStreamsConfig, CameraWebrtcStreamConfig, AreaCameraStream } from '../../types/strategy';

/**
 * Defaults for smooth live playback: prefer WebRTC with an MSE fallback (no slow HLS),
 * start muted (required for autoplay), and only stream while the card is at least half visible
 * and the tab is in the foreground. Per-camera options in `camera_webrtc_streams` override them.
 */
const WEBRTC_CARD_DEFAULTS = {
  mode: 'webrtc,mse',
  media: 'video',
  muted: true,
  intersection: 0.5,
  background: false,
} as const;

function omitKeys<T extends object>(source: T, keys: string[]): Record<string, unknown> {
  return Object.fromEntries(Object.entries(source).filter(([key]) => !keys.includes(key)));
}

export function buildWebrtcCameraCard(
  cameraId: string,
  name: string,
  streams: CameraWebrtcStreamsConfig | undefined
): LovelaceCardConfig {
  const mapping = streams?.[cameraId];
  const card: LovelaceCardConfig = {
    type: 'custom:webrtc-camera',
    title: name,
    ...WEBRTC_CARD_DEFAULTS,
  };

  if (typeof mapping === 'string' && mapping.trim()) {
    return { ...card, url: mapping.trim() };
  }

  if (mapping && typeof mapping === 'object' && !Array.isArray(mapping)) {
    const streamConfig = mapping as CameraWebrtcStreamConfig;
    // `hd_url` belongs to the strategy (grid/HD split), not to the webrtc-camera card.
    const { url, entity } = streamConfig;
    const options = omitKeys(streamConfig, ['url', 'entity', 'hd_url']);
    return {
      ...card,
      ...options,
      ...(url ? { url } : {}),
      ...(!url && entity ? { entity } : {}),
      ...(!url && !entity ? { entity: cameraId } : {}),
    };
  }

  return { ...card, entity: cameraId };
}

/**
 * Optional "HD" button below a grid stream: the grid keeps the light stream (`url`), a tap opens the
 * heavy one (`hd_url`, e.g. the 4K main stream) in a browser_mod popup, so only one 4K stream decodes
 * at a time. Needs the browser_mod integration; without it the button is omitted.
 */
export function buildWebrtcHdButton(
  cameraId: string,
  name: string,
  streams: CameraWebrtcStreamsConfig | undefined,
  hass: HomeAssistant
): LovelaceCardConfig | undefined {
  const mapping = streams?.[cameraId];
  if (!mapping || typeof mapping !== 'object' || Array.isArray(mapping)) return undefined;
  const hdUrl = (mapping as CameraWebrtcStreamConfig).hd_url;
  if (typeof hdUrl !== 'string' || !hdUrl.trim()) return undefined;
  if (!hass.services?.browser_mod?.popup) return undefined;

  const options = omitKeys(mapping as CameraWebrtcStreamConfig, ['url', 'entity', 'hd_url']);
  return {
    type: 'tile',
    entity: cameraId,
    name: `${name} HD`,
    icon: 'mdi:fullscreen',
    vertical: false,
    tap_action: {
      action: 'fire-dom-event',
      browser_mod: {
        service: 'browser_mod.popup',
        data: {
          title: name,
          size: 'wide',
          dismissable: true,
          content: {
            type: 'custom:webrtc-camera',
            title: name,
            ...WEBRTC_CARD_DEFAULTS,
            ...options,
            url: hdUrl.trim(),
          },
        },
      },
    },
  };
}

/**
 * Cards for a room camera stream without a camera entity (`areas_options.<area>.camera_streams`).
 * A string is a go2rtc stream name or URL; an object takes `url` plus the webrtc-camera options.
 * `hd_url` adds a browser_mod popup button like the entity-backed WebRTC cameras. Invalid entries
 * (no `url`) render nothing.
 */
export function buildAreaCameraStreamCards(stream: AreaCameraStream, hass: HomeAssistant): LovelaceCardConfig[] {
  const config = typeof stream === 'string' ? { url: stream } : stream;
  if (!config || typeof config !== 'object' || Array.isArray(config)) return [];
  const url = typeof config.url === 'string' ? config.url.trim() : '';
  if (!url) return [];

  const name = (typeof config.name === 'string' && config.name.trim()) || url;
  const options = omitKeys(config, ['url', 'entity', 'hd_url', 'name']);
  const cards: LovelaceCardConfig[] = [
    { type: 'custom:webrtc-camera', title: name, ...WEBRTC_CARD_DEFAULTS, ...options, url },
  ];

  const hdUrl = typeof config.hd_url === 'string' ? config.hd_url.trim() : '';
  if (hdUrl && hass.services?.browser_mod?.popup) {
    cards.push({
      type: 'button',
      name: `${name} HD`,
      icon: 'mdi:fullscreen',
      show_state: false,
      tap_action: {
        action: 'fire-dom-event',
        browser_mod: {
          service: 'browser_mod.popup',
          data: {
            title: name,
            size: 'wide',
            dismissable: true,
            content: { type: 'custom:webrtc-camera', title: name, ...WEBRTC_CARD_DEFAULTS, ...options, url: hdUrl },
          },
        },
      },
    });
  }
  return cards;
}

export function buildNativeCameraCard(
  cameraId: string,
  name: string,
  liveToggle: boolean,
  entities?: Array<string | Record<string, unknown>>,
  isAqara: boolean = false,
  pauseWhenHidden: boolean = false
): LovelaceCardConfig {
  if (!liveToggle) {
    if (entities) {
      return {
        type: 'picture-glance',
        camera_image: cameraId,
        camera_view: isAqara ? 'live' : 'auto',
        fit_mode: 'cover',
        title: name,
        entities,
      };
    }
    return {
      type: 'picture-entity',
      entity: cameraId,
      camera_image: cameraId,
      camera_view: 'auto',
      name,
      show_name: true,
      show_state: false,
    };
  }
  return {
    type: 'custom:dashboard-strategy-camera-card',
    camera_pause_when_hidden: pauseWhenHidden,
    entity: cameraId,
    name,
    ...(entities?.length ? { entities } : {}),
    fit_mode: 'cover',
    aspect_ratio: '16:9',
  };
}
