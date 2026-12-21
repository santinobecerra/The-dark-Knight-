import { overlaps } from '../core/math.js';

/**
 * Movimiento de cuerpos AABB contra solids (bloques) y platforms (one-way).
 * body: { x, y, w, h, vx, vy } mutado in-place.
 * Devuelve body con flags grounded / hitWall.
 */
export function moveBody(body, solids, platforms, dt, { dropThrough = false } = {}) {
  body.hitWall = false;
  body.hitWallDir = 0;

  body.x += body.vx * dt;
  for (const s of solids) {
    if (!overlaps(body, s)) continue;
    if (body.vx > 0) body.x = s.x - body.w;
    else if (body.vx < 0) body.x = s.x + s.w;
    body.hitWallDir = body.vx > 0 ? 1 : body.vx < 0 ? -1 : 0;
    body.vx = 0;
    body.hitWall = true;
  }

  const prevBottom = body.y + body.h;
  body.y += body.vy * dt;
  body.grounded = false;

  for (const s of solids) {
    if (!overlaps(body, s)) continue;
    if (body.vy > 0) {
      body.y = s.y - body.h;
      body.grounded = true;
    } else if (body.vy < 0) {
      body.y = s.y + s.h;
    }
    body.vy = 0;
  }

  if (!dropThrough && body.vy >= 0) {
    for (const p of platforms) {
      if (body.x + body.w <= p.x || body.x >= p.x + p.w) continue;
      const bottom = body.y + body.h;
      if (prevBottom <= p.y && bottom >= p.y) {
        body.y = p.y - body.h;
        body.vy = 0;
        body.grounded = true;
      }
    }
  }

  if (body.vy >= 0) {
    const restingOn = (r) =>
      body.x + body.w > r.x && body.x < r.x + r.w && body.y + body.h === r.y;
    if (!body.grounded && solids.some(restingOn)) body.grounded = true;
    if (!body.grounded && !dropThrough && platforms.some(restingOn)) body.grounded = true;
  }

  return body;
}
