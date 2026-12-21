export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const sign = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function segmentIntersectsRect(x1, y1, x2, y2, r) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let start = 0;
  let end = 1;
  const clips = [
    [-dx, x1 - r.x],
    [dx, r.x + r.w - x1],
    [-dy, y1 - r.y],
    [dy, r.y + r.h - y1],
  ];
  for (const [p, q] of clips) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const t = q / p;
    if (p < 0) {
      if (t > end) return false;
      if (t > start) start = t;
    } else {
      if (t < start) return false;
      if (t < end) end = t;
    }
  }
  return true;
}
