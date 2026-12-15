// Procedural picture-book art: every object in every scene is drawn here
// with canvas shapes. An item is { kind, x, y, s, color, color2, variant,
// flip } in the 560x420 picture space; paintItem dispatches on kind.
// No images, no fonts, nothing loaded — the same item always draws the same.

const OUTLINE = 'rgba(29,36,64,0.28)';

function shape(ctx, fill, draw, outline = true) {
  ctx.beginPath();
  draw();
  ctx.fillStyle = fill;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function circle(ctx, x, y, r, fill, outline = true) {
  shape(ctx, fill, () => ctx.arc(x, y, r, 0, Math.PI * 2), outline);
}

function box(ctx, x, y, w, h, fill, radius = 0) {
  shape(ctx, fill, () => ctx.roundRect(x, y, w, h, radius));
}

function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  shape(ctx, fill, () => {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
  });
}

function stroke(ctx, color, width, draw) {
  ctx.beginPath();
  draw();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/* ---------------- sky things ---------------- */

function paintSun(ctx, it) {
  const r = 30 * it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.fillStyle = it.color2 || '#ffd166';
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((i / 12) * Math.PI * 2);
    tri(ctx, -6 * it.s, -r - 4, 6 * it.s, -r - 4, 0, -r - 22 * it.s, it.color2 || '#ffd166');
    ctx.restore();
  }
  circle(ctx, 0, 0, r, it.color);
  if (it.variant === 'face') {
    circle(ctx, -10 * it.s, -4 * it.s, 3.4 * it.s, '#7a4a00', false);
    circle(ctx, 10 * it.s, -4 * it.s, 3.4 * it.s, '#7a4a00', false);
    stroke(ctx, '#7a4a00', 3 * it.s, () => ctx.arc(0, 4 * it.s, 12 * it.s, 0.25, Math.PI - 0.25));
    circle(ctx, -17 * it.s, 6 * it.s, 5 * it.s, 'rgba(255,120,90,0.55)', false);
    circle(ctx, 17 * it.s, 6 * it.s, 5 * it.s, 'rgba(255,120,90,0.55)', false);
  }
  ctx.restore();
}

function paintMoon(ctx, it) {
  const r = 26 * it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  if (it.variant === 'full') {
    circle(ctx, 0, 0, r, it.color);
    circle(ctx, -9 * it.s, -6 * it.s, 5 * it.s, 'rgba(160,150,110,0.5)', false);
    circle(ctx, 8 * it.s, 9 * it.s, 4 * it.s, 'rgba(160,150,110,0.5)', false);
    circle(ctx, 12 * it.s, -11 * it.s, 3 * it.s, 'rgba(160,150,110,0.5)', false);
  } else {
    shape(ctx, it.color, () => {
      ctx.arc(0, 0, r, Math.PI * 0.35, Math.PI * 1.65);
      ctx.arc(13 * it.s, -4 * it.s, r * 0.82, Math.PI * 1.55, Math.PI * 0.45, true);
      ctx.closePath();
    });
  }
  ctx.restore();
}

function paintCloud(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  const puffs = [[-34, 6, 20], [-12, -8, 26], [14, -6, 23], [34, 7, 17], [0, 10, 24]];
  for (const [px, py, pr] of puffs) circle(ctx, px * s, py * s, pr * s, it.color, false);
  shape(ctx, it.color, () => ctx.roundRect(-48 * s, 2 * s, 96 * s, 20 * s, 10 * s), false);
  ctx.restore();
}

function paintStar(ctx, it) {
  const r = 9 * it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  shape(ctx, it.color, () => {
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : r * 0.38;
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }, false);
  ctx.restore();
}

function paintBird(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  if (it.flip) ctx.scale(-1, 1);
  stroke(ctx, it.color, 3.4 * s, () => {
    ctx.moveTo(-16 * s, 2 * s);
    ctx.quadraticCurveTo(-7 * s, -8 * s, 0, 0);
    ctx.quadraticCurveTo(7 * s, -8 * s, 16 * s, 2 * s);
  });
  ctx.restore();
}

function paintKite(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.rotate(0.18);
  tri(ctx, 0, -26 * s, 17 * s, 0, 0, 30 * s, it.color);
  tri(ctx, 0, -26 * s, -17 * s, 0, 0, 30 * s, it.color2 || '#ffffff');
  stroke(ctx, 'rgba(29,36,64,0.5)', 1.6, () => {
    ctx.moveTo(0, 30 * s);
    ctx.quadraticCurveTo(10 * s, 52 * s, -4 * s, 74 * s);
  });
  for (let i = 0; i < 3; i++) {
    const bx = (i % 2 === 0 ? 6 : -6) * s;
    const by = (42 + i * 13) * s;
    tri(ctx, bx, by, bx + 9 * s, by - 4 * s, bx + 9 * s, by + 5 * s, i % 2 ? it.color : (it.color2 || '#fff'));
  }
  ctx.restore();
}

function paintBalloon(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  shape(ctx, it.color, () => ctx.ellipse(0, 0, 30 * s, 36 * s, 0, 0, Math.PI * 2));
  shape(ctx, it.color2 || '#ffffff', () => ctx.ellipse(0, 0, 13 * s, 36 * s, 0, 0, Math.PI * 2), false);
  stroke(ctx, 'rgba(29,36,64,0.55)', 1.8, () => {
    ctx.moveTo(-18 * s, 30 * s); ctx.lineTo(-9 * s, 52 * s);
    ctx.moveTo(18 * s, 30 * s); ctx.lineTo(9 * s, 52 * s);
  });
  box(ctx, -11 * s, 52 * s, 22 * s, 16 * s, '#a9713f', 3 * s);
  ctx.restore();
}

/* ---------------- harbor ---------------- */

function paintLighthouse(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  // light beams (variant 'lit')
  if (it.variant === 'lit') {
    ctx.fillStyle = 'rgba(255,240,170,0.5)';
    tri(ctx, 0, -118 * s, -120 * s, -150 * s, -120 * s, -92 * s, 'rgba(255,240,170,0.45)');
    tri(ctx, 0, -118 * s, 120 * s, -150 * s, 120 * s, -92 * s, 'rgba(255,240,170,0.45)');
  }
  // tapered striped tower
  const bands = 5;
  for (let i = 0; i < bands; i++) {
    const y0 = -i * 22 * s;
    const w0 = (30 - i * 2.4) * s;
    const w1 = (30 - (i + 1) * 2.4) * s;
    shape(ctx, i % 2 === 0 ? it.color : '#ffffff', () => {
      ctx.moveTo(-w0 / 2, y0);
      ctx.lineTo(w0 / 2, y0);
      ctx.lineTo(w1 / 2, y0 - 22 * s);
      ctx.lineTo(-w1 / 2, y0 - 22 * s);
      ctx.closePath();
    });
  }
  box(ctx, -8 * s, -26 * s, 16 * s, 26 * s, '#5b3a29', 6 * s); // door
  circle(ctx, 0, -66 * s, 5.5 * s, '#ffe9a8'); // window
  box(ctx, -17 * s, -118 * s, 34 * s, 8 * s, '#33415c', 3 * s); // gallery
  box(ctx, -11 * s, -136 * s, 22 * s, 19 * s, '#ffe9a8', 3 * s); // lamp room
  tri(ctx, -15 * s, -136 * s, 15 * s, -136 * s, 0, -156 * s, it.color);
  ctx.restore();
}

function paintBoat(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  if (it.flip) ctx.scale(-1, 1);
  // sails
  tri(ctx, 4 * s, -64 * s, 4 * s, -8 * s, 40 * s, -8 * s, it.color2 || '#ffffff');
  tri(ctx, -4 * s, -56 * s, -4 * s, -8 * s, -30 * s, -8 * s, it.color2 || '#ffffff');
  if (it.variant === 'striped') {
    stroke(ctx, it.color, 5 * s, () => { ctx.moveTo(8 * s, -40 * s); ctx.lineTo(26 * s, -10 * s); });
    stroke(ctx, it.color, 5 * s, () => { ctx.moveTo(-8 * s, -34 * s); ctx.lineTo(-20 * s, -10 * s); });
  }
  stroke(ctx, '#5b3a29', 4 * s, () => { ctx.moveTo(0, -70 * s); ctx.lineTo(0, 0); });
  // pennant flag
  tri(ctx, 0, -70 * s, 20 * s, -64 * s, 0, -57 * s, it.color);
  // hull
  shape(ctx, it.color, () => {
    ctx.moveTo(-46 * s, 0);
    ctx.lineTo(46 * s, 0);
    ctx.lineTo(32 * s, 20 * s);
    ctx.lineTo(-32 * s, 20 * s);
    ctx.closePath();
  });
  box(ctx, -46 * s, -5 * s, 92 * s, 7 * s, '#5b3a29', 3 * s);
  circle(ctx, -18 * s, 9 * s, 4.5 * s, '#ffffff');
  circle(ctx, 2 * s, 9 * s, 4.5 * s, '#ffffff');
  circle(ctx, 22 * s, 9 * s, 4.5 * s, '#ffffff');
  ctx.restore();
}

function paintHouse(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  box(ctx, -34 * s, -52 * s, 68 * s, 52 * s, it.color, 3 * s);
  tri(ctx, -42 * s, -52 * s, 42 * s, -52 * s, 0, -88 * s, it.color2 || '#b5523c');
  if (it.variant === 'chimney') {
    box(ctx, 18 * s, -92 * s, 12 * s, 26 * s, '#8d6e63', 2 * s);
    circle(ctx, 26 * s, -100 * s, 6 * s, 'rgba(255,255,255,0.85)', false);
    circle(ctx, 34 * s, -112 * s, 8 * s, 'rgba(255,255,255,0.7)', false);
  }
  box(ctx, -9 * s, -30 * s, 18 * s, 30 * s, '#5b3a29', 7 * s);
  circle(ctx, 4 * s, -15 * s, 2.2 * s, '#ffd166', false);
  box(ctx, -27 * s, -42 * s, 15 * s, 15 * s, '#bfe8ff', 2 * s);
  box(ctx, 13 * s, -42 * s, 15 * s, 15 * s, '#bfe8ff', 2 * s);
  stroke(ctx, OUTLINE, 1.6, () => {
    ctx.moveTo(-19.5 * s, -42 * s); ctx.lineTo(-19.5 * s, -27 * s);
    ctx.moveTo(20.5 * s, -42 * s); ctx.lineTo(20.5 * s, -27 * s);
  });
  ctx.restore();
}

function paintBuoy(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  shape(ctx, it.color, () => {
    ctx.moveTo(-13 * s, 10 * s);
    ctx.lineTo(13 * s, 10 * s);
    ctx.lineTo(7 * s, -14 * s);
    ctx.lineTo(-7 * s, -14 * s);
    ctx.closePath();
  });
  box(ctx, -11 * s, -4 * s, 22 * s, 7 * s, '#ffffff', 2 * s);
  circle(ctx, 0, -20 * s, 5 * s, it.color2 || '#ffd166');
  ctx.restore();
}

function paintBunting(ctx, it) {
  // A sagging string of triangle flags; color2 cycles as the second colour.
  const s = it.s;
  const w = (it.w || 150) * s;
  ctx.save();
  ctx.translate(it.x, it.y);
  stroke(ctx, 'rgba(29,36,64,0.6)', 2, () => {
    ctx.moveTo(-w / 2, 0);
    ctx.quadraticCurveTo(0, 30 * s, w / 2, 0);
  });
  const flags = 7;
  for (let i = 0; i < flags; i++) {
    const t = (i + 0.5) / flags;
    const fx = -w / 2 + t * w;
    const fy = 2 * 30 * s * t * (1 - t) * 2 * 0.5 + 4 * s;
    const col = i % 2 === 0 ? it.color : (it.color2 || '#ffffff');
    tri(ctx, fx - 9 * s, fy, fx + 9 * s, fy, fx, fy + 18 * s, col);
  }
  ctx.restore();
}

/* ---------------- land & forest ---------------- */

function paintMountain(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  tri(ctx, -95 * s, 0, 95 * s, 0, 0, -130 * s, it.color);
  tri(ctx, 0, -130 * s, 95 * s, 0, 18 * s, 0, 'rgba(29,36,64,0.16)');
  if (it.variant !== 'bare') {
    shape(ctx, '#ffffff', () => {
      ctx.moveTo(-24 * s, -97 * s);
      ctx.lineTo(0, -130 * s);
      ctx.lineTo(24 * s, -97 * s);
      ctx.lineTo(12 * s, -88 * s);
      ctx.lineTo(2 * s, -97 * s);
      ctx.lineTo(-9 * s, -87 * s);
      ctx.closePath();
    }, false);
  }
  ctx.restore();
}

function paintPine(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  box(ctx, -4 * s, -14 * s, 8 * s, 14 * s, '#6b4632', 2 * s);
  const tiers = [[30, -12], [24, -38], [17, -62]];
  for (const [half, base] of tiers) {
    tri(ctx, -half * s, base * s, half * s, base * s, 0, (base - 34) * s, it.color);
  }
  if (it.variant === 'snowy') {
    tri(ctx, -10 * s, -84 * s, 10 * s, -84 * s, 0, -96 * s, '#ffffff');
    box(ctx, -22 * s, -40 * s, 44 * s, 5 * s, 'rgba(255,255,255,0.85)', 2 * s);
  }
  if (it.variant === 'baubles') {
    const dots = [[-12, -30, '#ff5d47'], [10, -44, '#ffd166'], [-6, -58, '#4cc9f0'], [8, -24, '#ff8fab'], [0, -74, '#ffd166']];
    for (const [dx, dy, col] of dots) circle(ctx, dx * s, dy * s, 3.6 * s, col, false);
    paintStar(ctx, { x: 0, y: -100 * s, s: 0.8 * s, color: '#ffd166' });
  }
  ctx.restore();
}

function paintCabin(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  box(ctx, -52 * s, -56 * s, 104 * s, 56 * s, it.color, 4 * s);
  for (let i = 1; i < 4; i++) {
    stroke(ctx, 'rgba(60,35,20,0.35)', 2.4 * s, () => {
      ctx.moveTo(-52 * s, -56 * s + i * 14 * s);
      ctx.lineTo(52 * s, -56 * s + i * 14 * s);
    });
  }
  tri(ctx, -64 * s, -56 * s, 64 * s, -56 * s, 0, -98 * s, it.color2 || '#7a4a2b');
  tri(ctx, -64 * s, -56 * s, 64 * s, -56 * s, 0, -98 * s, 'rgba(255,255,255,0.0)');
  shape(ctx, '#ffffff', () => {
    ctx.moveTo(-64 * s, -56 * s);
    ctx.lineTo(0, -98 * s);
    ctx.lineTo(64 * s, -56 * s);
    ctx.lineTo(50 * s, -56 * s);
    ctx.lineTo(0, -88 * s);
    ctx.lineTo(-50 * s, -56 * s);
    ctx.closePath();
  }, false);
  box(ctx, 30 * s, -96 * s, 13 * s, 28 * s, '#8d6e63', 2 * s);
  if (it.variant === 'smoke') {
    circle(ctx, 40 * s, -106 * s, 7 * s, 'rgba(255,255,255,0.9)', false);
    circle(ctx, 50 * s, -120 * s, 9 * s, 'rgba(255,255,255,0.75)', false);
    circle(ctx, 63 * s, -136 * s, 11 * s, 'rgba(255,255,255,0.55)', false);
  }
  box(ctx, -11 * s, -36 * s, 22 * s, 36 * s, '#4a2f1d', 8 * s);
  if (it.variant === 'wreath') {
    ctx.beginPath();
    ctx.arc(0, -26 * s, 8 * s, 0, Math.PI * 2);
    ctx.strokeStyle = '#2e7d4f';
    ctx.lineWidth = 5 * s;
    ctx.stroke();
    circle(ctx, 0, -18 * s, 3 * s, '#ff5d47', false);
  }
  box(ctx, -42 * s, -44 * s, 18 * s, 18 * s, '#ffd97a', 2 * s);
  box(ctx, 24 * s, -44 * s, 18 * s, 18 * s, '#ffd97a', 2 * s);
  ctx.restore();
}

function paintSnowman(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  circle(ctx, 0, -18 * s, 24 * s, '#ffffff');
  circle(ctx, 0, -52 * s, 17 * s, '#ffffff');
  circle(ctx, 0, -78 * s, 12.5 * s, '#ffffff');
  circle(ctx, -4.5 * s, -81 * s, 1.9 * s, '#1d2440', false);
  circle(ctx, 4.5 * s, -81 * s, 1.9 * s, '#1d2440', false);
  tri(ctx, 0, -77 * s, 15 * s, -74.5 * s, 0, -72 * s, '#f4842c');
  circle(ctx, 0, -56 * s, 2.4 * s, '#1d2440', false);
  circle(ctx, 0, -47 * s, 2.4 * s, '#1d2440', false);
  // scarf + hat in the accent colour
  box(ctx, -13 * s, -68 * s, 26 * s, 7 * s, it.color, 3 * s);
  box(ctx, 6 * s, -62 * s, 8 * s, 18 * s, it.color, 3 * s);
  box(ctx, -14 * s, -92 * s, 28 * s, 5 * s, '#33415c', 2 * s);
  box(ctx, -9.5 * s, -110 * s, 19 * s, 19 * s, '#33415c', 2 * s);
  box(ctx, -9.5 * s, -97 * s, 19 * s, 5 * s, it.color, 1 * s);
  stroke(ctx, '#6b4632', 3.4 * s, () => {
    ctx.moveTo(-15 * s, -54 * s); ctx.lineTo(-38 * s, -70 * s);
    ctx.moveTo(15 * s, -54 * s); ctx.lineTo(38 * s, -66 * s);
  });
  ctx.restore();
}

function paintFlower(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  stroke(ctx, '#2e7d4f', 3 * s, () => {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(2 * s, -14 * s, 0, -26 * s);
  });
  shape(ctx, '#3fae6a', () => ctx.ellipse(-7 * s, -10 * s, 8 * s, 3.6 * s, -0.6, 0, Math.PI * 2), false);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    circle(ctx, Math.cos(a) * 8 * s, -32 * s + Math.sin(a) * 8 * s, 6.5 * s, it.color, false);
  }
  circle(ctx, 0, -32 * s, 5.5 * s, it.color2 || '#ffd166', false);
  ctx.restore();
}

function paintMushroom(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  box(ctx, -7 * s, -18 * s, 14 * s, 18 * s, '#fff3e0', 5 * s);
  shape(ctx, it.color, () => ctx.arc(0, -16 * s, 22 * s, Math.PI, 0));
  circle(ctx, -10 * s, -27 * s, 4 * s, '#ffffff', false);
  circle(ctx, 7 * s, -32 * s, 5 * s, '#ffffff', false);
  circle(ctx, 14 * s, -21 * s, 3 * s, '#ffffff', false);
  ctx.restore();
}

function paintButterfly(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  if (it.flip) ctx.scale(-1, 1);
  shape(ctx, it.color, () => ctx.ellipse(-11 * s, -7 * s, 12 * s, 8 * s, -0.6, 0, Math.PI * 2));
  shape(ctx, it.color, () => ctx.ellipse(11 * s, -7 * s, 12 * s, 8 * s, 0.6, 0, Math.PI * 2));
  shape(ctx, it.color2 || it.color, () => ctx.ellipse(-9 * s, 7 * s, 9 * s, 6.5 * s, 0.6, 0, Math.PI * 2));
  shape(ctx, it.color2 || it.color, () => ctx.ellipse(9 * s, 7 * s, 9 * s, 6.5 * s, -0.6, 0, Math.PI * 2));
  shape(ctx, '#1d2440', () => ctx.ellipse(0, 0, 3.4 * s, 11 * s, 0, 0, Math.PI * 2), false);
  stroke(ctx, '#1d2440', 1.8 * s, () => {
    ctx.moveTo(0, -10 * s); ctx.quadraticCurveTo(-7 * s, -19 * s, -11 * s, -20 * s);
    ctx.moveTo(0, -10 * s); ctx.quadraticCurveTo(7 * s, -19 * s, 11 * s, -20 * s);
  });
  ctx.restore();
}

/* ---------------- market ---------------- */

function paintLantern(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  stroke(ctx, 'rgba(20,16,40,0.7)', 2, () => { ctx.moveTo(0, -34 * s); ctx.lineTo(0, -16 * s); });
  shape(ctx, it.color, () => ctx.ellipse(0, 0, 15 * s, 17 * s, 0, 0, Math.PI * 2));
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 15 * s, 17 * s, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(-4 * s, -17 * s, 8 * s, 34 * s);
  ctx.restore();
  box(ctx, -7 * s, -20 * s, 14 * s, 5 * s, '#8a5a2b', 2 * s);
  box(ctx, -7 * s, 15 * s, 14 * s, 5 * s, '#8a5a2b', 2 * s);
  stroke(ctx, it.color2 || '#ffd166', 2.4 * s, () => { ctx.moveTo(0, 20 * s); ctx.lineTo(0, 30 * s); });
  circle(ctx, 0, 33 * s, 3 * s, it.color2 || '#ffd166', false);
  ctx.restore();
}

function paintStall(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  // posts and counter
  box(ctx, -52 * s, -78 * s, 6 * s, 78 * s, '#6b4632', 2 * s);
  box(ctx, 46 * s, -78 * s, 6 * s, 78 * s, '#6b4632', 2 * s);
  box(ctx, -56 * s, -34 * s, 112 * s, 34 * s, '#a9713f', 3 * s);
  box(ctx, -56 * s, -40 * s, 112 * s, 8 * s, '#8a5a2b', 3 * s);
  // goods: rows of round fruit in two colours
  const rows = [
    [-38, it.color2 || '#ffb703'], [-18, it.color], [2, it.color2 || '#ffb703'], [22, it.color], [40, it.color2 || '#ffb703'],
  ];
  for (const [dx, col] of rows) {
    circle(ctx, dx * s, -48 * s, 9 * s, col);
    circle(ctx, (dx + 8) * s, -57 * s, 8 * s, col);
  }
  // striped awning
  const awningY = -104 * s;
  for (let i = 0; i < 6; i++) {
    const x0 = -62 * s + i * 21 * s;
    shape(ctx, i % 2 === 0 ? it.color : '#fff6e5', () => {
      ctx.moveTo(x0, -78 * s);
      ctx.lineTo(x0 + 21 * s, -78 * s);
      ctx.lineTo(x0 + 16 * s, awningY);
      ctx.lineTo(x0 + 5 * s, awningY);
      ctx.closePath();
    });
  }
  for (let i = 0; i < 6; i++) {
    circle(ctx, (-51 + i * 21) * s, -78 * s, 10.5 * s, i % 2 === 0 ? it.color : '#fff6e5', false);
  }
  ctx.restore();
}

function paintCat(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  if (it.flip) ctx.scale(-1, 1);
  // tail
  stroke(ctx, it.color, 7 * s, () => {
    ctx.moveTo(-16 * s, -4 * s);
    ctx.quadraticCurveTo(-34 * s, -8 * s, -30 * s, -30 * s);
  });
  shape(ctx, it.color, () => ctx.ellipse(0, -16 * s, 17 * s, 18 * s, 0, 0, Math.PI * 2));
  circle(ctx, 4 * s, -42 * s, 13 * s, it.color);
  tri(ctx, -6 * s, -50 * s, -8 * s, -64 * s, 2 * s, -55 * s, it.color);
  tri(ctx, 8 * s, -55 * s, 16 * s, -64 * s, 16 * s, -49 * s, it.color);
  circle(ctx, 0, -43 * s, 1.9 * s, '#1d2440', false);
  circle(ctx, 9 * s, -43 * s, 1.9 * s, '#1d2440', false);
  tri(ctx, 3.4 * s, -38 * s, 6.4 * s, -38 * s, 4.9 * s, -35.6 * s, '#ff8fab');
  if (it.variant === 'collar') {
    stroke(ctx, '#ff5d47', 4.4 * s, () => ctx.arc(4 * s, -33 * s, 10 * s, 0.3, Math.PI - 0.3));
    circle(ctx, 4 * s, -24 * s, 3.4 * s, '#ffd166', false);
  }
  ctx.restore();
}

function paintSignpost(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  box(ctx, -3.5 * s, -78 * s, 7 * s, 78 * s, '#6b4632', 2 * s);
  shape(ctx, it.color, () => {
    ctx.moveTo(-6 * s, -78 * s);
    ctx.lineTo(34 * s, -78 * s);
    ctx.lineTo(44 * s, -70 * s);
    ctx.lineTo(34 * s, -62 * s);
    ctx.lineTo(-6 * s, -62 * s);
    ctx.closePath();
  });
  shape(ctx, it.color2 || '#4cc9f0', () => {
    ctx.moveTo(6 * s, -58 * s);
    ctx.lineTo(-32 * s, -58 * s);
    ctx.lineTo(-42 * s, -50 * s);
    ctx.lineTo(-32 * s, -42 * s);
    ctx.lineTo(6 * s, -42 * s);
    ctx.closePath();
  });
  circle(ctx, 0, -84 * s, 5 * s, '#ffd166');
  ctx.restore();
}

/* ---------------- reef ---------------- */

function paintFish(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  if (it.flip) ctx.scale(-1, 1);
  tri(ctx, -18 * s, 0, -34 * s, -13 * s, -34 * s, 13 * s, it.color2 || it.color);
  shape(ctx, it.color, () => ctx.ellipse(0, 0, 24 * s, 14 * s, 0, 0, Math.PI * 2));
  if (it.variant === 'stripes') {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 24 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-8 * s, -15 * s, 7 * s, 30 * s);
    ctx.fillRect(6 * s, -15 * s, 7 * s, 30 * s);
    ctx.restore();
  }
  shape(ctx, it.color2 || it.color, () => ctx.ellipse(-2 * s, 6 * s, 9 * s, 5 * s, 0.5, 0, Math.PI * 2), false);
  circle(ctx, 13 * s, -4 * s, 3.2 * s, '#ffffff', false);
  circle(ctx, 14 * s, -4 * s, 1.8 * s, '#1d2440', false);
  ctx.restore();
}

function paintTurtle(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  if (it.flip) ctx.scale(-1, 1);
  shape(ctx, '#7fb069', () => ctx.ellipse(-24 * s, 12 * s, 13 * s, 6 * s, 0.7, 0, Math.PI * 2));
  shape(ctx, '#7fb069', () => ctx.ellipse(26 * s, 13 * s, 13 * s, 6 * s, -0.6, 0, Math.PI * 2));
  shape(ctx, it.color, () => ctx.ellipse(0, 0, 36 * s, 24 * s, 0, 0, Math.PI * 2));
  shape(ctx, it.color2 || '#588157', () => ctx.ellipse(0, -3 * s, 24 * s, 15 * s, 0, 0, Math.PI * 2), false);
  for (const [dx, dy] of [[-14, -8], [2, -12], [15, -4], [-4, 3]]) {
    shape(ctx, 'rgba(255,255,255,0.35)', () => ctx.ellipse(dx * s, dy * s, 6 * s, 4.4 * s, 0, 0, Math.PI * 2), false);
  }
  circle(ctx, 42 * s, -6 * s, 10 * s, '#7fb069');
  circle(ctx, 45 * s, -9 * s, 2 * s, '#1d2440', false);
  stroke(ctx, '#3d5a40', 2 * s, () => ctx.arc(44 * s, -3 * s, 5 * s, 0.2, 1.6));
  ctx.restore();
}

function paintCoral(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  const branch = (x, y, len, angle, width, depth) => {
    const x2 = x + Math.sin(angle) * len;
    const y2 = y - Math.cos(angle) * len;
    stroke(ctx, it.color, width, () => { ctx.moveTo(x, y); ctx.lineTo(x2, y2); });
    circle(ctx, x2, y2, width * 0.62, it.color, false);
    if (depth === 0) return;
    branch(x2, y2, len * 0.72, angle - 0.5, width * 0.72, depth - 1);
    branch(x2, y2, len * 0.72, angle + 0.45, width * 0.72, depth - 1);
  };
  branch(0, 0, 30 * s, 0, 10 * s, 3);
  ctx.restore();
}

function paintSeaweed(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  for (const [dx, h, sway] of [[-10, 62, -8], [0, 84, 7], [11, 54, 12]]) {
    stroke(ctx, it.color, 7 * s, () => {
      ctx.moveTo(dx * s, 0);
      ctx.bezierCurveTo((dx + sway) * s, -h * 0.35 * s, (dx - sway) * s, -h * 0.7 * s, (dx + sway * 0.6) * s, -h * s);
    });
  }
  ctx.restore();
}

function paintBubble(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.beginPath();
  ctx.arc(0, 0, 10 * s, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(210,240,255,0.35)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(230,250,255,0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();
  circle(ctx, -3.5 * s, -4 * s, 2.6 * s, 'rgba(255,255,255,0.95)', false);
  ctx.restore();
}

function paintStarfish(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.rotate(it.flip ? 0.5 : -0.2);
  shape(ctx, it.color, () => {
    for (let i = 0; i < 10; i++) {
      const rad = (i % 2 === 0 ? 20 : 9) * s;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  });
  for (const [dx, dy] of [[0, 0], [-7, 4], [7, 4], [0, -9]]) {
    circle(ctx, dx * s, dy * s, 2 * s, 'rgba(255,255,255,0.75)', false);
  }
  ctx.restore();
}

function paintShell(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  shape(ctx, it.color, () => {
    ctx.moveTo(0, 8 * s);
    ctx.arc(0, 8 * s, 18 * s, Math.PI, 0);
    ctx.closePath();
  });
  for (let i = -2; i <= 2; i++) {
    stroke(ctx, 'rgba(160,80,90,0.45)', 2 * s, () => {
      ctx.moveTo(0, 8 * s);
      ctx.lineTo(i * 7.5 * s, -8 * s + Math.abs(i) * 2.4 * s);
    });
  }
  ctx.restore();
}

/* ---------------- desert ---------------- */

function paintCactus(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  box(ctx, -11 * s, -92 * s, 22 * s, 92 * s, it.color, 11 * s);
  // arms
  stroke(ctx, it.color, 15 * s, () => {
    ctx.moveTo(-11 * s, -52 * s);
    ctx.lineTo(-28 * s, -52 * s);
    ctx.lineTo(-28 * s, -76 * s);
  });
  if (it.variant !== 'one-arm') {
    stroke(ctx, it.color, 15 * s, () => {
      ctx.moveTo(11 * s, -40 * s);
      ctx.lineTo(28 * s, -40 * s);
      ctx.lineTo(28 * s, -62 * s);
    });
  }
  stroke(ctx, 'rgba(255,255,255,0.35)', 2.4 * s, () => {
    ctx.moveTo(-4 * s, -86 * s); ctx.lineTo(-4 * s, -8 * s);
    ctx.moveTo(5 * s, -86 * s); ctx.lineTo(5 * s, -8 * s);
  });
  if (it.variant === 'flower' || it.variant === 'one-arm') {
    paintFlower(ctx, { x: 0, y: -96 * s, s: 0.62 * s, color: '#ff8fab', color2: '#ffd166' });
  }
  ctx.restore();
}

function paintPalm(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  if (it.flip) ctx.scale(-1, 1);
  stroke(ctx, '#8a5a2b', 11 * s, () => {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(8 * s, -52 * s, 26 * s, -92 * s);
  });
  const topX = 26 * s;
  const topY = -92 * s;
  for (const a of [-2.75, -2.15, -1.55, -0.95, -0.35]) {
    const ex = topX + Math.cos(a) * 52 * s;
    const ey = topY + Math.sin(a) * 30 * s + 18 * s;
    stroke(ctx, it.color, 7 * s, () => {
      ctx.moveTo(topX, topY);
      ctx.quadraticCurveTo(topX + Math.cos(a) * 34 * s, topY + Math.sin(a) * 30 * s - 8 * s, ex, ey);
    });
  }
  circle(ctx, topX - 6 * s, topY + 8 * s, 6 * s, '#6b4632');
  circle(ctx, topX + 7 * s, topY + 9 * s, 6 * s, '#6b4632');
  if (it.variant === 'coconuts') circle(ctx, topX, topY + 14 * s, 6 * s, '#6b4632');
  ctx.restore();
}

function paintCamel(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  if (it.flip) ctx.scale(-1, 1);
  // legs
  for (const dx of [-30, -18, 22, 34]) box(ctx, dx * s, -34 * s, 8 * s, 34 * s, it.color, 3 * s);
  // body with two humps
  shape(ctx, it.color, () => {
    ctx.moveTo(-44 * s, -34 * s);
    ctx.quadraticCurveTo(-46 * s, -62 * s, -26 * s, -64 * s);
    ctx.quadraticCurveTo(-20 * s, -82 * s, -8 * s, -80 * s);
    ctx.quadraticCurveTo(0, -66 * s, 8 * s, -80 * s);
    ctx.quadraticCurveTo(20 * s, -82 * s, 26 * s, -64 * s);
    ctx.quadraticCurveTo(46 * s, -62 * s, 44 * s, -34 * s);
    ctx.closePath();
  });
  // saddle blanket
  box(ctx, -14 * s, -76 * s, 28 * s, 20 * s, it.color2 || '#c1121f', 4 * s);
  box(ctx, -14 * s, -62 * s, 28 * s, 5 * s, '#ffd166', 2 * s);
  // neck and head
  stroke(ctx, it.color, 15 * s, () => {
    ctx.moveTo(40 * s, -58 * s);
    ctx.quadraticCurveTo(58 * s, -78 * s, 60 * s, -98 * s);
  });
  shape(ctx, it.color, () => ctx.ellipse(68 * s, -100 * s, 15 * s, 9 * s, 0.25, 0, Math.PI * 2));
  tri(ctx, 56 * s, -108 * s, 60 * s, -118 * s, 64 * s, -107 * s, it.color);
  circle(ctx, 64 * s, -103 * s, 2.2 * s, '#1d2440', false);
  // tail
  stroke(ctx, it.color, 5 * s, () => {
    ctx.moveTo(-44 * s, -56 * s);
    ctx.quadraticCurveTo(-54 * s, -40 * s, -50 * s, -24 * s);
  });
  ctx.restore();
}

function paintTent(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  tri(ctx, -58 * s, 0, 58 * s, 0, 0, -72 * s, it.color);
  tri(ctx, 0, -72 * s, 58 * s, 0, 14 * s, 0, 'rgba(29,36,64,0.14)');
  tri(ctx, -17 * s, 0, 17 * s, 0, 0, -42 * s, '#4a2f1d');
  stroke(ctx, it.color2 || '#ffd166', 4 * s, () => {
    ctx.moveTo(-40 * s, -25 * s); ctx.lineTo(40 * s, -25 * s);
  });
  stroke(ctx, '#6b4632', 3.4 * s, () => { ctx.moveTo(0, -72 * s); ctx.lineTo(0, -90 * s); });
  tri(ctx, 0, -90 * s, 22 * s, -84 * s, 0, -77 * s, it.color2 || '#ffd166');
  ctx.restore();
}

function paintJar(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  shape(ctx, it.color, () => {
    ctx.moveTo(-9 * s, -34 * s);
    ctx.lineTo(9 * s, -34 * s);
    ctx.quadraticCurveTo(20 * s, -20 * s, 16 * s, -4 * s);
    ctx.quadraticCurveTo(12 * s, 4 * s, 0, 4 * s);
    ctx.quadraticCurveTo(-12 * s, 4 * s, -16 * s, -4 * s);
    ctx.quadraticCurveTo(-20 * s, -20 * s, -9 * s, -34 * s);
    ctx.closePath();
  });
  box(ctx, -11 * s, -40 * s, 22 * s, 7 * s, it.color2 || '#8a5a2b', 3 * s);
  stroke(ctx, 'rgba(255,255,255,0.6)', 3 * s, () => {
    ctx.moveTo(-15 * s, -14 * s);
    ctx.quadraticCurveTo(0, -8 * s, 15 * s, -14 * s);
  });
  ctx.restore();
}

/* ---------------- city rooftops ---------------- */

function paintBuilding(ctx, it) {
  const s = it.s;
  const w = (it.w || 92) * s;
  const h = (it.h || 190) * s;
  ctx.save();
  ctx.translate(it.x, it.y);
  box(ctx, -w / 2, -h, w, h, it.color, 3 * s);
  box(ctx, -w / 2 - 4 * s, -h - 8 * s, w + 8 * s, 10 * s, 'rgba(29,36,64,0.35)', 3 * s);
  // deterministic window grid; variant 'dark' turns most windows off
  const cols = Math.max(2, Math.floor(w / (26 * s)));
  const rows = Math.max(3, Math.floor(h / (34 * s)));
  let seed = Math.round(it.x * 7 + it.y * 13);
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = it.variant === 'dark' ? rand() < 0.12 : rand() < 0.62;
      const wx = -w / 2 + 10 * s + c * ((w - 20 * s) / cols);
      const wy = -h + 14 * s + r * ((h - 26 * s) / rows);
      box(ctx, wx, wy, 13 * s, 17 * s, lit ? '#ffd97a' : 'rgba(20,26,52,0.55)', 2 * s);
    }
  }
  ctx.restore();
}

function paintWaterTower(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  stroke(ctx, '#4a3b2c', 6 * s, () => {
    ctx.moveTo(-24 * s, 0); ctx.lineTo(-16 * s, -52 * s);
    ctx.moveTo(24 * s, 0); ctx.lineTo(16 * s, -52 * s);
    ctx.moveTo(-21 * s, -26 * s); ctx.lineTo(21 * s, -26 * s);
  });
  box(ctx, -30 * s, -104 * s, 60 * s, 54 * s, it.color, 8 * s);
  for (let i = 1; i < 4; i++) {
    stroke(ctx, 'rgba(60,35,20,0.4)', 2.6 * s, () => {
      ctx.moveTo(-30 * s, -104 * s + i * 13.5 * s);
      ctx.lineTo(30 * s, -104 * s + i * 13.5 * s);
    });
  }
  tri(ctx, -36 * s, -104 * s, 36 * s, -104 * s, 0, -134 * s, it.color2 || '#7a4a2b');
  ctx.restore();
}

function paintAntenna(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  stroke(ctx, '#2b3350', 3.4 * s, () => { ctx.moveTo(0, 0); ctx.lineTo(0, -74 * s); });
  for (let i = 0; i < 3; i++) {
    const w = (30 - i * 7) * s;
    const y = (-56 - i * 9) * s;
    stroke(ctx, '#2b3350', 3 * s, () => { ctx.moveTo(-w / 2, y); ctx.lineTo(w / 2, y); });
  }
  if (it.variant === 'beacon') circle(ctx, 0, -80 * s, 5.5 * s, '#ff5d47');
  ctx.restore();
}

function paintPigeon(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  if (it.flip) ctx.scale(-1, 1);
  shape(ctx, it.color, () => ctx.ellipse(0, -12 * s, 17 * s, 12 * s, -0.25, 0, Math.PI * 2));
  shape(ctx, it.color2 || '#7d8597', () => ctx.ellipse(-3 * s, -14 * s, 11 * s, 7 * s, -0.35, 0, Math.PI * 2), false);
  tri(ctx, -14 * s, -16 * s, -30 * s, -22 * s, -27 * s, -9 * s, it.color);
  circle(ctx, 15 * s, -24 * s, 8 * s, it.color);
  shape(ctx, '#2ec4b6', () => ctx.ellipse(11 * s, -19 * s, 5.5 * s, 6.5 * s, 0.4, 0, Math.PI * 2), false);
  tri(ctx, 22 * s, -25 * s, 30 * s, -22.5 * s, 22 * s, -20.5 * s, '#f4842c');
  circle(ctx, 17 * s, -26 * s, 1.9 * s, '#1d2440', false);
  stroke(ctx, '#e76f51', 2.6 * s, () => {
    ctx.moveTo(-3 * s, -2 * s); ctx.lineTo(-3 * s, 4 * s);
    ctx.moveTo(5 * s, -2 * s); ctx.lineTo(5 * s, 4 * s);
  });
  ctx.restore();
}

function paintPlanter(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  shape(ctx, it.color, () => {
    ctx.moveTo(-20 * s, -22 * s);
    ctx.lineTo(20 * s, -22 * s);
    ctx.lineTo(14 * s, 0);
    ctx.lineTo(-14 * s, 0);
    ctx.closePath();
  });
  box(ctx, -23 * s, -28 * s, 46 * s, 8 * s, it.color, 3 * s);
  for (const [dx, dy, r] of [[-13, -38, 11], [0, -46, 13], [13, -38, 11]]) {
    circle(ctx, dx * s, dy * s, r * s, '#3fae6a');
  }
  for (const [dx, dy] of [[-13, -42], [2, -50], [13, -40]]) {
    circle(ctx, dx * s, dy * s, 4 * s, it.color2 || '#ff8fab', false);
  }
  ctx.restore();
}

/* ---------------- dispatch ---------------- */

const PAINTERS = {
  sun: paintSun,
  moon: paintMoon,
  cloud: paintCloud,
  star: paintStar,
  bird: paintBird,
  kite: paintKite,
  balloon: paintBalloon,
  lighthouse: paintLighthouse,
  boat: paintBoat,
  house: paintHouse,
  buoy: paintBuoy,
  bunting: paintBunting,
  mountain: paintMountain,
  pine: paintPine,
  cabin: paintCabin,
  snowman: paintSnowman,
  flower: paintFlower,
  mushroom: paintMushroom,
  butterfly: paintButterfly,
  lantern: paintLantern,
  stall: paintStall,
  cat: paintCat,
  signpost: paintSignpost,
  fish: paintFish,
  turtle: paintTurtle,
  coral: paintCoral,
  seaweed: paintSeaweed,
  bubble: paintBubble,
  starfish: paintStarfish,
  shell: paintShell,
  cactus: paintCactus,
  palm: paintPalm,
  camel: paintCamel,
  tent: paintTent,
  jar: paintJar,
  building: paintBuilding,
  waterTower: paintWaterTower,
  antenna: paintAntenna,
  pigeon: paintPigeon,
  planter: paintPlanter,
};

/** Draw one scene item. Unknown kinds are skipped, never fatal. */
export function paintItem(ctx, item) {
  const painter = PAINTERS[item.kind];
  if (painter) painter(ctx, item);
}
