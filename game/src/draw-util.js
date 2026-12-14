/** Fonts and rounded shapes used by every drawing. */

export const SERIF = 'Fraunces, "Palatino Linotype", Palatino, Georgia, serif';
export const SANS = 'Outfit, "Avenir Next", "Segoe UI", sans-serif';

export function font(ctx, weight, size, family = SANS) {
  ctx.font = `${weight} ${size}px ${family}`;
}

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function fillRound(ctx, x, y, w, h, r, color) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export function text(ctx, value, x, y, { weight = 500, size = 18, family = SANS, color = '#f4efe4', align = 'left', baseline = 'alphabetic', shadow = true } = {}) {
  ctx.save();
  font(ctx, weight, size, family);
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillStyle = color;
  if (shadow) {
    ctx.shadowColor = 'rgba(12, 10, 8, 0.45)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 1;
  }
  ctx.fillText(value, x, y);
  ctx.restore();
}
