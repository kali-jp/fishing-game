/** Rectangles the pointer and the drawings share, so a button is where it looks. */

export const LURE_PILL = { x: 28, y: 56, w: 268, h: 36 };
export const BTN_HOUR = { x: 860, y: 56, w: 184, h: 36 };
export const BTN_HOUSE = { x: 1056, y: 56, w: 196, h: 36 };

export const TITLE_CARD = { x: 330, y: 118, w: 620, h: 490 };
export const BEGIN_BTN = { x: 455, y: 524, w: 370, h: 58 };

export const CATCH_CARD = { x: 180, y: 64, w: 920, h: 590 };
export const KEEP_BTN = { x: 430, y: 568, w: 300, h: 62 };
export const RELEASE_BTN = { x: 750, y: 568, w: 300, h: 62 };

export const LEDGER = { x: 64, y: 28, w: 1152, h: 664 };
export const SELL_BTN = { x: LEDGER.x + 36, y: LEDGER.y + 600, w: 320, h: 46 };
export const BACK_BTN = { x: LEDGER.x + 780, y: LEDGER.y + 600, w: 336, h: 46 };
export const SLEEP_BTN = { x: LEDGER.x + 720, y: LEDGER.y + 600, w: 396, h: 46 };

export const CAST_METER = { x: 46, y: 390, w: 20, h: 150 };
export const TENSION_PLATE = { x: 230, y: 624, w: 820, h: 84 };

export function shopHitRows() {
  const rows = [];
  for (let i = 0; i < 8; i += 1) {
    rows.push({
      x: LEDGER.x + 610,
      y: LEDGER.y + 156 + i * 50,
      w: 500,
      h: 46,
    });
  }
  return rows;
}

export function keptHit(index) {
  return {
    x: LEDGER.x + 28,
    y: LEDGER.y + 164 + index * 46,
    w: 550,
    h: 44,
  };
}
