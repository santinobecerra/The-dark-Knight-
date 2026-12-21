export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const sign = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}
