// ====================================================================
// TILE BATCHES — spread the first build of many tiles over several frames
// ====================================================================
// Creating a native tile is cheap, rendering dozens of them in one task
// blocks the page. All group cards share one budget per frame, so a view
// with several of them stays responsive while it fills up.
// ====================================================================

/** New tiles per frame, over all cards of the page. */
export const TILES_PER_FRAME = 8;

let remaining = TILES_PER_FRAME;
let frame: number | undefined;
/** Cards with missing tiles, in the order they asked. */
const waiting = new Set<() => void>();

function scheduleFrame(): void {
  frame ??= requestAnimationFrame(() => {
    frame = undefined;
    remaining = TILES_PER_FRAME;
    // A card that still misses tiles queues up again at the end, so a long group does not hold up the others.
    for (const callback of [...waiting]) {
      if (remaining === 0) break;
      waiting.delete(callback);
      callback();
    }
    if (waiting.size > 0) scheduleFrame();
  });
}

/**
 * Whether one more tile may be created in this frame. Otherwise `resume` runs
 * in a later frame; it has to place the missing tiles again.
 */
export function takeTileSlot(resume: () => void): boolean {
  scheduleFrame();
  if (remaining > 0) {
    remaining--;
    return true;
  }
  waiting.add(resume);
  return false;
}

export function cancelTileSlots(resume: () => void): void {
  waiting.delete(resume);
}
