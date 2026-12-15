// Drawing one picture: sky, seeded background scatter, ground, the scene
// items, then the game layer — found markers, hint rings, click effects and
// the keyboard magnifier. Both panels share this code; only the item list
// (original vs changed) differs.

import { paintItem } from './painters.js';

export const PICTURE_W = 560;
export const PICTURE_H = 420;

function paintSky(ctx, level) {
  const grad = ctx.createLinearGradient(0, 0, 0, PICTURE_H);
  grad.addColorStop(0, level.sky[0]);
  grad.addColorStop(1, level.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PICTURE_W, PICTURE_H);
}

/** Seeded background scatter, identical in both pictures. */
function paintScatter(ctx, level, scatter, now) {
  for (const dot of scatter) {
    if (level.decor === 'stars') {
      if (dot.y > level.ground.y - 30) continue;
      const twinkle = 0.45 + 0.4 * Math.sin(now / 700 + dot.tw);
      ctx.fillStyle = `rgba(255,244,200,${twinkle.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
      ctx.fill();
    } else if (level.decor === 'snowfall') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.r + 0.7, 0, Math.PI * 2);
      ctx.fill();
    } else if (level.decor === 'bubbles') {
      if (dot.y > level.ground.y) continue;
      ctx.strokeStyle = 'rgba(220,245,255,0.4)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.r + 2.2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // sparkle: faint glints in sky and water
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.r * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintGround(ctx, level) {
  const { y, kind, color, color2 } = level.ground;
  ctx.fillStyle = color;
  ctx.fillRect(0, y, PICTURE_W, PICTURE_H - y);
  ctx.fillStyle = color2;
  ctx.fillRect(0, y, PICTURE_W, 5);

  if (kind === 'sea') {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let row = 0; row < 4; row++) {
      const wy = y + 22 + row * 26;
      for (let i = 0; i < 7; i++) {
        const wx = 26 + i * 80 + (row % 2) * 36;
        ctx.beginPath();
        ctx.arc(wx, wy, 15, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      }
    }
  } else if (kind === 'street') {
    ctx.fillStyle = 'rgba(255,214,140,0.16)';
    for (const [px, pw] of [[90, 130], [300, 110], [470, 120]]) {
      ctx.beginPath();
      ctx.ellipse(px, y + 52, pw / 2, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.ellipse(26 + i * 48, y + 26 + (i % 2) * 30, 20, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (kind === 'snow') {
    ctx.fillStyle = color2;
    for (const [dx, dw] of [[70, 190], [300, 230], [500, 170]]) {
      ctx.beginPath();
      ctx.ellipse(dx, y + 34, dw / 2, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(140,190,235,0.5)';
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      ctx.arc(18 + (i * 67) % 530, y + 14 + (i * 29) % 88, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'reef') {
    ctx.fillStyle = color2;
    for (let i = 0; i < 30; i++) {
      ctx.beginPath();
      ctx.ellipse(14 + (i * 53) % 536, y + 10 + (i * 23) % 34, 7, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // god rays through the water
    ctx.fillStyle = 'rgba(255,255,220,0.10)';
    for (const rx of [60, 210, 380]) {
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 56, 0);
      ctx.lineTo(rx + 130, y);
      ctx.lineTo(rx + 30, y);
      ctx.closePath();
      ctx.fill();
    }
  } else if (kind === 'sand') {
    ctx.fillStyle = color2;
    ctx.beginPath();
    ctx.ellipse(110, y + 30, 220, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(470, y + 44, 200, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    // the oasis pond in the foreground
    ctx.fillStyle = '#2ec4b6';
    ctx.beginPath();
    ctx.ellipse(178, 400, 96, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(150, 396, 42, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'roof') {
    ctx.fillStyle = color2;
    ctx.fillRect(0, y, PICTURE_W, 12);
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 44, y + 12);
      ctx.lineTo(i * 44 - 16, PICTURE_H);
      ctx.stroke();
    }
  }
}

/** The green ring + tick badge drawn on a found difference, on both pictures. */
function paintFoundMarker(ctx, diff, ageMs) {
  const pop = ageMs < 320 ? 1 + 0.35 * Math.sin((ageMs / 320) * Math.PI) : 1;
  const r = Math.max(21, diff.r * 0.74) * pop;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#1fa971';
  ctx.lineWidth = 5.5;
  ctx.stroke();
  // tick badge
  const bx = diff.x + r * 0.74;
  const by = diff.y - r * 0.74;
  ctx.beginPath();
  ctx.arc(bx, by, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#1fa971';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 5.5, by + 0.5);
  ctx.lineTo(bx - 1.5, by + 4.5);
  ctx.lineTo(bx + 6, by - 4.5);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/** The pulsing amber ring a hint throws around an unfound difference. */
function paintHintRing(ctx, diff, now) {
  const pulse = 1 + 0.14 * Math.sin(now / 130);
  const r = Math.max(26, diff.r * 0.85) * pulse;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,183,3,0.95)';
  ctx.lineWidth = 6;
  ctx.setLineDash([12, 8]);
  ctx.lineDashOffset = -now / 28;
  ctx.stroke();
  ctx.setLineDash([]);
}

/** Click feedback: a particle burst for a find, a red X for a miss. */
function paintEffect(ctx, effect, now) {
  const age = now - effect.at;
  if (effect.kind === 'burst') {
    const t = age / 650;
    if (t > 1) return;
    const colours = ['#1fa971', '#ffd166', '#ff5d47', '#4cc9f0'];
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2 + effect.seed;
      const dist = 12 + t * 52;
      const px = effect.x + Math.cos(angle) * dist;
      const py = effect.y + Math.sin(angle) * dist + t * t * 26;
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = colours[i % colours.length];
      ctx.beginPath();
      ctx.arc(px, py, 4.4 * (1 - t * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (effect.kind === 'miss') {
    const t = age / 700;
    if (t > 1) return;
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    const r = 15;
    ctx.beginPath();
    ctx.moveTo(effect.x - r, effect.y - r);
    ctx.lineTo(effect.x + r, effect.y + r);
    ctx.moveTo(effect.x + r, effect.y - r);
    ctx.lineTo(effect.x - r, effect.y + r);
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (effect.kind === 'floater') {
    const t = age / 1100;
    if (t > 1) return;
    ctx.globalAlpha = 1 - t * t;
    ctx.font = '700 24px "Noto Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(29,36,64,0.85)';
    const fy = effect.y - 30 - t * 44;
    ctx.strokeText(effect.text, effect.x, fy);
    ctx.fillStyle = effect.colour;
    ctx.fillText(effect.text, effect.x, fy);
    ctx.globalAlpha = 1;
  }
}

/** The keyboard magnifier, mirrored on both pictures at the same spot. */
function paintCursor(ctx, cursor, now) {
  const bob = Math.sin(now / 300) * 1.6;
  const { x, y } = cursor;
  ctx.beginPath();
  ctx.arc(x, y + bob, 27, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  ctx.strokeStyle = '#1d2440';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y + bob, 27, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 19, y + bob + 19);
  ctx.lineTo(x + 34, y + bob + 34);
  ctx.strokeStyle = '#1d2440';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.fillStyle = '#ff5d47';
  ctx.beginPath();
  ctx.arc(x, y + bob, 3.6, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draw one whole picture.
 * view: { found: Map<id, foundAtMs>, effects, cursor|null, hintDiffs, now }
 * hintDiffs holds the one difference a hint is ringing, or every unfound
 * difference when time ran out and the game reveals them.
 */
export function drawPicture(ctx, built, items, view) {
  const { level, scatter, differences } = built;
  paintSky(ctx, level);
  paintScatter(ctx, level, scatter, view.now);
  paintGround(ctx, level);
  for (const it of items) paintItem(ctx, it);
  for (const diff of differences) {
    const foundAt = view.found.get(diff.id);
    if (foundAt !== undefined) paintFoundMarker(ctx, diff, view.now - foundAt);
  }
  for (const diff of view.hintDiffs) paintHintRing(ctx, diff, view.now);
  for (const effect of view.effects) paintEffect(ctx, effect, view.now);
  if (view.cursor) paintCursor(ctx, view.cursor, view.now);
}
