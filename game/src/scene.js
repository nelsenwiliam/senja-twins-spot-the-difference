// Scene painters for Senja Twins. Every picture is drawn twice from the
// same code: side 0 is the original, side 1 applies that level's list of
// quiet changes. Nothing here loads an image; it is all canvas shapes.
import { PANEL_W, PANEL_H } from "./levels.js";

function grad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function rrect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
}
function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x0, y0, x1, y1, colour, width = 2) {
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.stroke();
}
// Deterministic scatter so both twins share every star, cobble and leaf.
function scatter(seed, count, fn) {
  let s = seed >>> 0;
  const next = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < count; i++) fn(next(), next(), next(), i);
}
function stringLights(ctx, y, sag, bulbs, palette, seed) {
  ctx.beginPath(); ctx.moveTo(-6, y);
  ctx.quadraticCurveTo(PANEL_W / 2, y + sag * 2, PANEL_W + 6, y - 8);
  ctx.strokeStyle = "rgba(30,22,48,.65)"; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < bulbs; i++) {
    const t = (i + 0.5) / bulbs;
    const x = -6 + (PANEL_W + 12) * t;
    const yy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * (y - 8);
    const colour = palette[(i + seed) % palette.length];
    circle(ctx, x, yy + 9, 11, colour + "33");
    circle(ctx, x, yy + 9, 5, colour);
    circle(ctx, x - 1.5, yy + 7, 1.6, "#fff8e6");
  }
}
function person(ctx, x, y, s, skin, shirt, hair, flip = 1) {
  ellipse(ctx, x, y + 52 * s, 20 * s, 5 * s, "rgba(20,12,30,.25)");
  poly(ctx, [[x - 13 * s, y + 52 * s], [x - 9 * s, y + 14 * s], [x + 9 * s, y + 14 * s], [x + 13 * s, y + 52 * s]], shirt);
  line(ctx, x + 9 * s * flip, y + 22 * s, x + 20 * s * flip, y + 38 * s, shirt, 7 * s);
  circle(ctx, x, y, 11 * s, skin);
  ctx.beginPath(); ctx.arc(x, y - 2 * s, 11 * s, Math.PI * 1.02, Math.PI * 2.02);
  ctx.fillStyle = hair; ctx.fill();
  circle(ctx, x + 4 * s * flip, y + 1 * s, 1.4 * s, "#2b2135");
}
function crate(ctx, x, y, w, h, wood = "#9a6538") {
  rrect(ctx, x, y, w, h, 3, wood);
  ctx.strokeStyle = "rgba(60,36,18,.55)"; ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  line(ctx, x + 2, y + h / 2, x + w - 2, y + h / 2, "rgba(60,36,18,.45)", 2);
}
function fruitPile(ctx, x, y, colours, seed) {
  scatter(seed, 15, (a, b, c) => {
    circle(ctx, x + (a - 0.5) * 56, y - b * 16, 7 + c * 3, colours[Math.floor(c * colours.length) % colours.length]);
  });
}
function awning(ctx, x, y, w, colourA, colourB) {
  const stripes = 7, sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    poly(ctx, [[x + i * sw, y + 26], [x + i * sw + 8, y], [x + (i + 1) * sw + 8, y], [x + (i + 1) * sw, y + 26]],
      i % 2 ? colourB : colourA);
    ctx.beginPath(); ctx.arc(x + i * sw + sw / 2, y + 26, sw / 2, 0, Math.PI);
    ctx.fillStyle = i % 2 ? colourB : colourA; ctx.fill();
  }
}
function lantern(ctx, x, y, r, colour) {
  line(ctx, x, y - r - 26, x, y - r, "rgba(30,22,48,.7)", 2);
  circle(ctx, x, y, r + 9, colour + "2e");
  ellipse(ctx, x, y, r * 0.82, r, colour);
  ctx.strokeStyle = "rgba(90,30,20,.35)"; ctx.lineWidth = 1.6;
  for (const k of [-0.55, 0, 0.55]) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(r * 0.82 * k) + 2, r, 0, 0, Math.PI * 2); ctx.stroke();
  }
  rrect(ctx, x - 7, y - r - 4, 14, 6, 2, "#5b3a24");
  line(ctx, x, y + r, x, y + r + 13, "#e8b34b", 3);
  circle(ctx, x, y + r + 15, 3, "#e8b34b");
}
function stall(ctx, x, y, w, awnA, awnB, goods) {
  line(ctx, x + 8, y + 20, x + 8, y + 118, "#6e4a2c", 6);
  line(ctx, x + w - 8, y + 20, x + w - 8, y + 118, "#6e4a2c", 6);
  rrect(ctx, x + 2, y + 34, w - 4, 84, 4, "#3d2c4e");
  awning(ctx, x - 6, y, w + 12, awnA, awnB);
  rrect(ctx, x - 2, y + 104, w + 4, 14, 3, "#7c5230");
  goods();
}

/* ---------------- Level 1: Pasar Senja, the dusk market ---------------- */
function paintMarket(ctx, changed) {
  ctx.fillStyle = grad(ctx, 0, PANEL_H, [[0, "#2c2a5e"], [0.42, "#7a3f6d"], [0.72, "#e2703a"], [1, "#f2a65a"]]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  scatter(41, 70, (a, b, c) => { if (b < 0.55) circle(ctx, a * PANEL_W, b * 190, 0.8 + c * 1.3, "rgba(255,244,214,.8)"); });
  // Moon: crescent in the original, full with craters in the twin.
  circle(ctx, 514, 56, 24, "#f7e7bd");
  if (changed("moon")) {
    circle(ctx, 506, 48, 5, "#e3cd96"); circle(ctx, 522, 64, 4, "#e3cd96"); circle(ctx, 516, 44, 3, "#e3cd96");
  } else {
    circle(ctx, 526, 46, 21, "#45356b");
  }
  // Kite with a ribbon tail (gone in the twin).
  if (!changed("kite")) {
    poly(ctx, [[122, 48], [148, 80], [122, 114], [96, 80]], "#e84f6f");
    poly(ctx, [[122, 48], [148, 80], [122, 80]], "#f2a65a");
    poly(ctx, [[122, 80], [96, 80], [122, 114]], "#2a9d8f");
    ctx.beginPath(); ctx.moveTo(122, 114);
    ctx.quadraticCurveTo(104, 140, 126, 162); ctx.quadraticCurveTo(142, 178, 128, 196);
    ctx.strokeStyle = "rgba(255,240,210,.75)"; ctx.lineWidth = 1.6; ctx.stroke();
    for (const [bx, by, bc] of [[114, 138, "#ffd166"], [128, 160, "#7bd3c9"], [132, 182, "#ff8fab"]])
      poly(ctx, [[bx - 7, by], [bx + 7, by], [bx, by + 8]], bc);
  }
  // Rooftop silhouette.
  ctx.fillStyle = "#33254f";
  ctx.beginPath(); ctx.moveTo(0, 196);
  for (const [x, y] of [[52, 158], [104, 196], [168, 146], [232, 196], [306, 154], [372, 196], [438, 148], [506, 196], [556, 162], [600, 196]])
    ctx.lineTo(x, y);
  ctx.lineTo(600, 240); ctx.lineTo(0, 240); ctx.closePath(); ctx.fill();
  scatter(97, 26, (a, b) => rrect(ctx, 14 + a * 560, 196 + b * 26, 9, 12, 2, b > 0.4 ? "#ffd98a" : "#4a3866"));
  stringLights(ctx, 96, 26, 15, ["#ffd166", "#ff8fab", "#7bd3c9", "#f4f1de"], 0);
  stringLights(ctx, 140, 20, 13, ["#7bd3c9", "#ffd166", "#ff8fab"], 2);
  // Ground and cobbles.
  ctx.fillStyle = grad(ctx, 330, 450, [[0, "#5b3a54"], [1, "#33223f"]]);
  ctx.fillRect(0, 330, PANEL_W, 120);
  scatter(7, 90, (a, b, c) => ellipse(ctx, a * PANEL_W, 340 + b * 104, 12 + c * 14, 4 + c * 3, "rgba(255,205,150,.10)"));
  ellipse(ctx, 316, 424, 74, 10, "rgba(255,170,90,.22)");
  ellipse(ctx, 316, 424, 46, 6, "rgba(255,220,170,.28)");
  // Left stall: fruit. Its awning is re-dyed in the twin.
  stall(ctx, 26, 176, 172, changed("awning") ? "#e4572e" : "#2a9d8f", "#f4ead5", () => {
    fruitPile(ctx, 72, 272, ["#f2994a", "#e2703a", "#ffb35c"], 11);
    fruitPile(ctx, 140, 272, ["#d6455b", "#b83a5e", "#e86a7a"], 23);
    crate(ctx, 40, 278, 64, 34); crate(ctx, 112, 278, 64, 34, "#8a5a34");
    person(ctx, 112, 238, 0.92, "#c98a5e", "#f2c14e", "#2b2135");
  });
  // Centre stall: jars and bottles under the market sign.
  stall(ctx, 224, 196, 168, "#7a3f6d", "#f4ead5", () => {
    rrect(ctx, 238, 300, 140, 8, 3, "#7c5230");
    const jarColours = ["#7bd3c9", "#ffd166", "#ff8fab", "#a7c957", "#f2994a"];
    jarColours.forEach((colour, i) => {
      if (changed("jars") && i === 2) return;
      const jx = 252 + i * 28;
      rrect(ctx, jx, 268, 20, 32, 6, colour);
      rrect(ctx, jx + 3, 262, 14, 8, 3, "#5b3a24");
      circle(ctx, jx + 7, 278, 3, "rgba(255,255,255,.55)");
    });
    person(ctx, 308, 262, 0.9, "#8a5a3b", "#2a9d8f", "#171221", -1);
    crate(ctx, 246, 312, 56, 30, "#8a5a34"); crate(ctx, 318, 312, 56, 30);
    fruitPile(ctx, 274, 310, ["#a7c957", "#7fb069", "#cde08a"], 31);
  });
  // Sign board with a star emblem (a crescent in the twin).
  rrect(ctx, 238, 104, 124, 44, 10, "#402b52");
  ctx.strokeStyle = "#e8b34b"; ctx.lineWidth = 3; ctx.strokeRect(244, 110, 112, 32);
  ctx.fillStyle = "#ffe9b8"; ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center"; ctx.fillText("PASAR SENJA", 300, 140);
  if (changed("sign")) {
    circle(ctx, 300, 120, 7, "#ffd166"); circle(ctx, 304, 117, 6, "#402b52");
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 3.6 : 8;
      const px = 300 + Math.cos(a) * r, py = 120 + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = "#ffd166"; ctx.fill();
  }
  // Right stall: textiles, plus the lantern that changes colour.
  stall(ctx, 418, 184, 156, "#31517d", "#f4ead5", () => {
    const cloth = ["#e84f6f", "#f2a65a", "#2a9d8f", "#7a5ea8", "#ffd166"];
    cloth.forEach((colour, i) => {
      const cx = 436 + i * 27;
      poly(ctx, [[cx, 232], [cx + 20, 232], [cx + 16, 292], [cx + 4, 292]], colour);
      line(ctx, cx + 4, 250, cx + 17, 250, "rgba(255,255,255,.4)", 2);
      line(ctx, cx + 5, 270, cx + 16, 270, "rgba(255,255,255,.4)", 2);
    });
    person(ctx, 496, 250, 0.9, "#e0aa7e", "#31517d", "#3a2a1c");
  });
  lantern(ctx, 466, 176, 17, changed("lantern") ? "#2a9d8f" : "#e84f3d");
  lantern(ctx, 52, 150, 13, "#f2994a");
  lantern(ctx, 392, 158, 12, "#ffd166");
  // Balloon bunch: four balloons, three in the twin.
  const balloons = [[530, 224, "#e84f6f"], [556, 212, "#ffd166"], [566, 242, "#2a9d8f"], [540, 252, "#7a5ea8"]];
  balloons.forEach(([bx, by, colour], i) => {
    if (changed("balloons") && i === 1) return;
    ctx.beginPath(); ctx.moveTo(bx, by + 18);
    ctx.quadraticCurveTo(bx - 6, by + 52, 548, 322);
    ctx.strokeStyle = "rgba(255,240,210,.6)"; ctx.lineWidth = 1.4; ctx.stroke();
    ellipse(ctx, bx, by, 15, 19, colour);
    ellipse(ctx, bx - 5, by - 7, 4, 7, "rgba(255,255,255,.45)", -0.4);
  });
  person(ctx, 548, 330, 0.95, "#c98a5e", "#e84f6f", "#171221", -1);
  person(ctx, 168, 330, 1.0, "#8a5a3b", "#31517d", "#171221");
  person(ctx, 428, 342, 0.88, "#e0aa7e", "#a7c957", "#5b3a24", -1);
  // The crate cat: ginger in one picture, grey in the other.
  crate(ctx, 168, 378, 70, 36, "#7c5230");
  const cat = changed("cat") ? "#9aa3ad" : "#e8893a";
  ellipse(ctx, 202, 366, 24, 15, cat);
  circle(ctx, 222, 352, 13, cat);
  poly(ctx, [[212, 344], [214, 330], [222, 341]], cat);
  poly(ctx, [[226, 341], [234, 330], [235, 345]], cat);
  ctx.beginPath(); ctx.moveTo(180, 362);
  ctx.quadraticCurveTo(158, 348, 164, 326);
  ctx.strokeStyle = cat; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.stroke();
  circle(ctx, 226, 352, 1.8, "#2b2135"); circle(ctx, 218, 352, 1.8, "#2b2135");
  line(ctx, 214, 360, 230, 360, "#c94f6d", 4);
  circle(ctx, 222, 364, 3, "#ffd166");
  // Bicycle leaning by the centre stall.
  ctx.strokeStyle = "#d9d4e8"; ctx.lineWidth = 3;
  for (const wx of [356, 404]) { ctx.beginPath(); ctx.arc(wx, 402, 17, 0, Math.PI * 2); ctx.stroke(); }
  line(ctx, 356, 402, 380, 372, "#d9d4e8", 3); line(ctx, 380, 372, 404, 402, "#d9d4e8", 3);
  line(ctx, 380, 372, 398, 368, "#d9d4e8", 3); line(ctx, 372, 366, 386, 366, "#5b3a24", 4);
  // Potted plants along the front.
  for (const px of [36, 262, 492]) {
    poly(ctx, [[px, 414], [px + 30, 414], [px + 25, 442], [px + 5, 442]], "#b85c38");
    scatter(px, 9, (a, b) => ellipse(ctx, px + 4 + a * 24, 404 - b * 16, 5, 9, b > 0.5 ? "#3e7d4e" : "#57a05e", a - 0.5));
  }
}

/* ---------------- Level 2: Pelabuhan Fajar, the dawn harbour ---------------- */
function paintHarbour(ctx, changed) {
  ctx.fillStyle = grad(ctx, 0, 300, [[0, "#8ec9e8"], [0.55, "#cde9f2"], [1, "#ffe3b3"]]);
  ctx.fillRect(0, 0, PANEL_W, 300);
  circle(ctx, 92, 66, 30, "#ffd98a"); circle(ctx, 92, 66, 42, "rgba(255,217,138,.30)");
  for (const [cx, cy, s] of [[210, 58, 1], [400, 44, 0.8], [500, 120, 0.7], [150, 118, 0.65]]) {
    ellipse(ctx, cx, cy, 42 * s, 15 * s, "rgba(255,255,255,.92)");
    ellipse(ctx, cx + 26 * s, cy + 5 * s, 30 * s, 12 * s, "rgba(255,255,255,.85)");
    ellipse(ctx, cx - 28 * s, cy + 6 * s, 26 * s, 11 * s, "rgba(255,255,255,.8)");
  }
  // Gulls: one of the flock is missing in the twin.
  const gulls = [[118, 78], [158, 58], [196, 88], [452, 70], [486, 96]];
  gulls.forEach(([gx, gy], i) => {
    if (changed("gull") && i === 0) return;
    ctx.beginPath();
    ctx.arc(gx - 9, gy, 9, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(gx + 9, gy, 9, Math.PI * 1.05, Math.PI * 1.85);
    ctx.strokeStyle = "#33506b"; ctx.lineWidth = 2.4; ctx.stroke();
  });
  // Distant headland and sea.
  poly(ctx, [[0, 252], [120, 214], [240, 252], [240, 300], [0, 300]], "#6f9a8d");
  poly(ctx, [[0, 252], [120, 214], [240, 252]], "#87b3a2");
  ctx.fillStyle = grad(ctx, 262, 450, [[0, "#3f8fae"], [1, "#1f5f7d"]]);
  ctx.fillRect(0, 262, PANEL_W, 188);
  scatter(53, 70, (a, b, c) => {
    ctx.beginPath(); ctx.arc(a * PANEL_W, 276 + b * 158, 8 + c * 12, Math.PI * 1.08, Math.PI * 1.55);
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2; ctx.stroke();
  });
  scatter(61, 26, (a, b) => ellipse(ctx, 60 + a * 70, 282 + b * 130, 16, 3, "rgba(255,217,138,.45)"));
  // Lighthouse on its rock; lamp and paint both change in the twin.
  poly(ctx, [[478, 300], [566, 300], [548, 262], [496, 262]], "#5d6b7a");
  const stripe = changed("lighthouse") ? "#2a9d8f" : "#d64541";
  for (let i = 0; i < 4; i++) {
    const y = 128 + i * 34, w = 30 + i * 4;
    poly(ctx, [[522 - w / 2, y + 34], [522 - w / 2 + 3, y], [522 + w / 2 - 3, y], [522 + w / 2, y + 34]],
      i % 2 ? "#f7f3e8" : stripe);
  }
  rrect(ctx, 506, 108, 32, 22, 3, "#33506b");
  circle(ctx, 522, 94, 13, changed("lamp") ? "#8fa6b5" : "#ffe9a3");
  if (!changed("lamp")) {
    circle(ctx, 522, 94, 24, "rgba(255,233,163,.35)");
    poly(ctx, [[522, 94], [420, 70], [420, 122]], "rgba(255,233,163,.16)");
  }
  poly(ctx, [[502, 84], [542, 84], [522, 64]], "#33506b");
  rrect(ctx, 514, 226, 16, 26, 7, "#33506b");
  // Big fishing boat with the emblem sail.
  line(ctx, 212, 118, 212, 318, "#6e4a2c", 5);
  poly(ctx, [[218, 126], [218, 292], [292, 292]], "#f7f3e8");
  poly(ctx, [[206, 140], [206, 292], [142, 292]], "#f2e3c2");
  if (changed("sail")) {
    circle(ctx, 238, 206, 17, "#2a9d8f"); circle(ctx, 238, 206, 9, "#f7f3e8");
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 8 : 19;
      const px = 238 + Math.cos(a) * r, py = 206 + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = "#d64541"; ctx.fill();
  }
  poly(ctx, [[128, 300], [306, 300], [282, 344], [152, 344]], "#8a4b32");
  // Hull stripe sits high in one picture, low in the other.
  const stripeY = changed("hull") ? 330 : 310;
  poly(ctx, [[140, stripeY], [296, stripeY], [290, stripeY + 9], [146, stripeY + 9]], "#ffd166");
  for (let i = 0; i < 4; i++) circle(ctx, 180 + i * 30, 322, 6, "#f7f3e8");
  person(ctx, 262, 272, 0.85, "#8a5a3b", "#d64541", "#171221", -1);
  ellipse(ctx, 216, 352, 96, 8, "rgba(255,255,255,.28)");
  // Small boat with the pennant.
  line(ctx, 344, 176, 344, 300, "#6e4a2c", 4);
  poly(ctx, [[344, 124], [344, 146], [374, 135]], changed("flag") ? "#2a9d8f" : "#e84f6f");
  line(ctx, 344, 146, 344, 176, "#6e4a2c", 3);
  poly(ctx, [[350, 190], [350, 292], [398, 292]], "#fdfaf2");
  poly(ctx, [[338, 202], [338, 292], [302, 292]], "#ffe3b3");
  poly(ctx, [[292, 300], [412, 300], [394, 332], [310, 332]], "#31517d");
  poly(ctx, [[300, 312], [404, 312], [400, 320], [304, 320]], "#f7f3e8");
  person(ctx, 352, 272, 0.8, "#c98a5e", "#ffd166", "#3a2a1c");
  ellipse(ctx, 352, 340, 62, 7, "rgba(255,255,255,.25)");
  // Buoy bobbing in the foreground.
  ellipse(ctx, 88, 376, 34, 7, "rgba(255,255,255,.3)");
  poly(ctx, [[68, 368], [108, 368], [98, 336], [78, 336]], changed("buoy") ? "#f2c14e" : "#d64541");
  poly(ctx, [[73, 356], [103, 356], [100, 346], [76, 346]], "#f7f3e8");
  circle(ctx, 88, 330, 6, "#33506b");
  // Pier, crates, barrels (one barrel gone in the twin) and nets.
  ctx.fillStyle = "#7c5a3a"; ctx.fillRect(0, 404, PANEL_W, 46);
  for (let x = 0; x < PANEL_W; x += 46) line(ctx, x, 404, x - 12, 450, "rgba(60,38,20,.5)", 3);
  line(ctx, 0, 404, PANEL_W, 404, "#5b3f27", 5);
  crate(ctx, 130, 372, 58, 34); crate(ctx, 140, 342, 48, 32, "#8a5a34");
  fruitPile(ctx, 164, 342, ["#f2994a", "#ffb35c", "#e2703a"], 17);
  const barrelAt = (x, colour) => {
    rrect(ctx, x, 356, 34, 50, 8, colour);
    line(ctx, x, 370, x + 34, 370, "rgba(40,26,14,.5)", 4);
    line(ctx, x, 392, x + 34, 392, "rgba(40,26,14,.5)", 4);
    ellipse(ctx, x + 17, 357, 16, 5, "#c9a06a");
  };
  barrelAt(420, "#9a6538");
  if (!changed("barrels")) barrelAt(458, "#8a5a34");
  barrelAt(494, "#a06a3c");
  ctx.strokeStyle = "rgba(240,230,200,.55)"; ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) {
    line(ctx, 238 + i * 14, 378, 252 + i * 14, 406, "rgba(240,230,200,.5)", 1.4);
    line(ctx, 238, 380 + i * 6, 306, 380 + i * 6, "rgba(240,230,200,.4)", 1.4);
  }
  person(ctx, 330, 362, 0.95, "#e0aa7e", "#2a9d8f", "#171221");
  lantern(ctx, 36, 368, 11, "#ffd166");
}

/* ---------------- Level 3: Rumah Kaca, the glasshouse ---------------- */
function paintGlasshouse(ctx, changed) {
  ctx.fillStyle = grad(ctx, 0, PANEL_H, [[0, "#fdf0d0"], [0.5, "#e8f3d8"], [1, "#cfe6bd"]]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // Glass panes and arched ribs.
  ctx.strokeStyle = "rgba(110,160,150,.45)"; ctx.lineWidth = 3;
  for (let x = 40; x < PANEL_W; x += 80) line(ctx, x, 0, x, 330, "rgba(110,160,150,.4)", 3);
  for (let y = 60; y < 340; y += 70) line(ctx, 0, y, PANEL_W, y, "rgba(110,160,150,.35)", 3);
  ctx.beginPath(); ctx.arc(300, 330, 300, Math.PI, Math.PI * 2);
  ctx.strokeStyle = "rgba(84,130,120,.6)"; ctx.lineWidth = 6; ctx.stroke();
  circle(ctx, 84, 62, 26, "rgba(255,205,92,.85)"); circle(ctx, 84, 62, 40, "rgba(255,205,92,.25)");
  scatter(29, 40, (a, b) => circle(ctx, a * PANEL_W, b * 260, 2.2, "rgba(255,255,255,.5)"));
  // Wall clock: ten past ten, or twenty to four in the twin.
  circle(ctx, 300, 78, 27, "#fdfaf2");
  ctx.beginPath(); ctx.arc(300, 78, 27, 0, Math.PI * 2);
  ctx.strokeStyle = "#5b7a5e"; ctx.lineWidth = 5; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    line(ctx, 300 + Math.cos(a) * 20, 78 + Math.sin(a) * 20, 300 + Math.cos(a) * 24, 78 + Math.sin(a) * 24, "#5b7a5e", 2);
  }
  const hands = changed("clock") ? [[300, 62], [314, 88]] : [[286, 66], [314, 66]];
  line(ctx, 300, 78, hands[0][0], hands[0][1], "#33503a", 4);
  line(ctx, 300, 78, hands[1][0], hands[1][1], "#33503a", 3);
  circle(ctx, 300, 78, 3.5, "#d6455b");
  // Floor: stone path between planted beds.
  ctx.fillStyle = "#8fae72"; ctx.fillRect(0, 330, PANEL_W, 120);
  poly(ctx, [[252, 450], [348, 450], [322, 330], [278, 330]], "#e6d7b8");
  scatter(37, 22, (a, b, c) => ellipse(ctx, 262 + a * 76, 342 + b * 100, 12 + c * 8, 5, "rgba(160,135,95,.4)"));
  scatter(43, 60, (a, b, c) => {
    const x = a * PANEL_W; if (x > 240 && x < 360) return;
    ellipse(ctx, x, 340 + b * 104, 4, 9 + c * 8, b > 0.5 ? "#5d8a4e" : "#74a45e", a - 0.5);
  });
  // Hanging planters; the right one blooms pink instead of violet.
  for (const [hx, bloom] of [[108, "#f2994a"], [472, changed("planter") ? "#ff8fab" : "#9b7ed9"]]) {
    line(ctx, hx - 22, 40, hx, 84, "rgba(70,90,70,.7)", 2);
    line(ctx, hx + 22, 40, hx, 84, "rgba(70,90,70,.7)", 2);
    poly(ctx, [[hx - 30, 84], [hx + 30, 84], [hx + 18, 116], [hx - 18, 116]], "#b85c38");
    scatter(hx, 16, (a, b, c) => {
      ellipse(ctx, hx - 30 + a * 60, 78 - b * 18, 6, 10, b > 0.45 ? "#4e7d46" : "#67975a", a - 0.5);
      if (c > 0.55) circle(ctx, hx - 28 + a * 56, 66 - b * 14, 5, bloom);
    });
    for (let v = -1; v <= 1; v++) {
      ctx.beginPath(); ctx.moveTo(hx + v * 18, 112);
      ctx.quadraticCurveTo(hx + v * 26, 140, hx + v * 16, 162);
      ctx.strokeStyle = "#4e7d46"; ctx.lineWidth = 3; ctx.stroke();
      circle(ctx, hx + v * 16, 164, 5, "#67975a");
    }
  }
  // Tall sunflower; its face turns russet in the twin.
  line(ctx, 252, 330, 252, 252, "#4e7d46", 7);
  ellipse(ctx, 226, 296, 22, 10, "#5d8a4e", -0.5);
  ellipse(ctx, 280, 282, 22, 10, "#67975a", 0.5);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    ellipse(ctx, 252 + Math.cos(a) * 30, 228 + Math.sin(a) * 30, 15, 7, "#f2b63c", a);
  }
  circle(ctx, 252, 228, 24, changed("sunflower") ? "#a8542e" : "#6e4a26");
  scatter(19, 20, (a, b) => circle(ctx, 238 + a * 28, 214 + b * 28, 2, "rgba(40,24,10,.55)"));
  // Leafy shrubs and flower beds either side.
  const shrub = (x, y, s, seed) => scatter(seed, 26, (a, b, c) =>
    circle(ctx, x + (a - 0.5) * 110 * s, y - b * 56 * s, (12 + c * 14) * s, b > 0.5 ? "#4e7d46" : "#67975a"));
  shrub(96, 322, 1, 71); shrub(500, 322, 1, 83); shrub(392, 330, 0.8, 97);
  const bed = (x, seed, palette) => scatter(seed, 24, (a, b, c) => {
    const fx = x + (a - 0.5) * 130, fy = 356 + b * 44;
    line(ctx, fx, fy + 12, fx, fy, "#4e7d46", 2);
    circle(ctx, fx, fy, 5 + c * 3, palette[Math.floor(c * palette.length) % palette.length]);
    circle(ctx, fx, fy, 2, "#fff3c9");
  });
  bed(104, 101, ["#e84f6f", "#ffd166", "#ff8fab"]);
  bed(492, 113, ["#9b7ed9", "#f2994a", "#e84f6f"]);
  // Butterfly: amber wings, or blue in the twin.
  const wing = changed("butterfly") ? "#4a90d9" : "#f2994a";
  ellipse(ctx, 124, 104, 15, 10, wing, -0.6);
  ellipse(ctx, 152, 104, 15, 10, wing, 0.6);
  ellipse(ctx, 127, 120, 11, 8, wing, 0.5);
  ellipse(ctx, 149, 120, 11, 8, wing, -0.5);
  circle(ctx, 124, 104, 3, "#fff3c9"); circle(ctx, 152, 104, 3, "#fff3c9");
  ellipse(ctx, 138, 112, 4, 13, "#3a2e28");
  line(ctx, 138, 100, 128, 88, "#3a2e28", 2); line(ctx, 138, 100, 148, 88, "#3a2e28", 2);
  // Branch with a bird whose coat changes.
  ctx.beginPath(); ctx.moveTo(600, 168);
  ctx.quadraticCurveTo(540, 182, 492, 210);
  ctx.strokeStyle = "#6e4a2c"; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.stroke();
  scatter(127, 12, (a, b) => ellipse(ctx, 500 + a * 96, 162 + b * 40, 7, 12, b > 0.5 ? "#4e7d46" : "#67975a", a - 0.5));
  const bird = changed("bird") ? "#d6455b" : "#3f8fae";
  ellipse(ctx, 524, 196, 17, 13, bird, -0.25);
  circle(ctx, 538, 184, 10, bird);
  ellipse(ctx, 530, 202, 10, 7, "#fdf6e0", -0.3);
  poly(ctx, [[547, 184], [560, 188], [547, 192]], "#f2994a");
  poly(ctx, [[510, 202], [492, 216], [508, 214]], bird);
  circle(ctx, 541, 182, 2, "#22301f");
  line(ctx, 522, 208, 522, 216, "#8a6a3a", 2); line(ctx, 530, 208, 530, 215, "#8a6a3a", 2);
  // Big leaf with (or without) its snail.
  ellipse(ctx, 338, 318, 52, 20, "#5d8a4e", -0.18);
  line(ctx, 292, 326, 384, 308, "#41663a", 3);
  if (!changed("snail")) {
    ellipse(ctx, 338, 306, 17, 8, "#c9b48a");
    circle(ctx, 330, 296, 12, "#e07a4f");
    ctx.beginPath(); ctx.arc(330, 296, 7, 0, Math.PI * 2);
    ctx.strokeStyle = "#a8542e"; ctx.lineWidth = 3; ctx.stroke();
    circle(ctx, 330, 296, 3, "#a8542e");
    line(ctx, 352, 300, 358, 288, "#c9b48a", 3); line(ctx, 348, 300, 350, 287, "#c9b48a", 3);
    circle(ctx, 358, 287, 2.6, "#3a2e28"); circle(ctx, 350, 286, 2.6, "#3a2e28");
  }
  // Watering can, repainted in the twin.
  const can = changed("can") ? "#d6455b" : "#3f8fae";
  rrect(ctx, 72, 348, 52, 40, 9, can);
  poly(ctx, [[72, 360], [44, 338], [52, 330], [76, 350]], can);
  circle(ctx, 48, 334, 8, can);
  ctx.beginPath(); ctx.arc(98, 348, 20, Math.PI, Math.PI * 2);
  ctx.strokeStyle = can; ctx.lineWidth = 6; ctx.stroke();
  ellipse(ctx, 98, 392, 34, 5, "rgba(60,90,50,.3)");
  // Flowerpot that loses its painted stripe.
  poly(ctx, [[404, 350], [464, 350], [454, 404], [414, 404]], "#c96f45");
  rrect(ctx, 400, 340, 68, 14, 4, "#b85c38");
  if (!changed("pot")) rrect(ctx, 410, 368, 48, 9, 4, "#fdf0d0");
  scatter(139, 14, (a, b, c) => {
    ellipse(ctx, 408 + a * 52, 332 - b * 26, 6, 11, b > 0.5 ? "#4e7d46" : "#67975a", a - 0.5);
    if (c > 0.6) circle(ctx, 410 + a * 48, 318 - b * 18, 5, "#ffd166");
  });
  // Mushrooms by the path: three, or two in the twin.
  const mushroom = (x, y, s) => {
    rrect(ctx, x - 4 * s, y, 8 * s, 16 * s, 3, "#fdf0d0");
    ctx.beginPath(); ctx.arc(x, y + 2 * s, 13 * s, Math.PI, Math.PI * 2);
    ctx.fillStyle = "#d64541"; ctx.fill();
    circle(ctx, x - 5 * s, y - 6 * s, 2.4 * s, "#fdf0d0");
    circle(ctx, x + 5 * s, y - 4 * s, 2 * s, "#fdf0d0");
  };
  mushroom(172, 402, 1.15);
  if (!changed("mushrooms")) mushroom(198, 410, 0.9);
  mushroom(220, 404, 0.7);
  // Bench tucked into the shrubs, terracotta pots and a coiled hose.
  rrect(ctx, 452, 286, 92, 10, 4, "#8a5a34");
  rrect(ctx, 452, 262, 92, 9, 4, "#9a6538");
  line(ctx, 462, 296, 462, 322, "#5b3f27", 6); line(ctx, 534, 296, 534, 322, "#5b3f27", 6);
  for (const px of [150, 356]) {
    poly(ctx, [[px, 300], [px + 34, 300], [px + 28, 332], [px + 6, 332]], "#b85c38");
    scatter(px + 5, 10, (a, b) => ellipse(ctx, px + 4 + a * 28, 292 - b * 20, 6, 11, b > 0.5 ? "#4e7d46" : "#74a45e", a - 0.5));
  }
  ctx.beginPath(); ctx.arc(168, 262, 17, 0, Math.PI * 2);
  ctx.strokeStyle = "#3e7d6b"; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.arc(168, 262, 8, 0, Math.PI * 2); ctx.stroke();
  // Bunting strung under the arch and tall leaves in the corners.
  stringLights(ctx, 128, 18, 11, ["#ffd166", "#ff8fab", "#7bd3c9"], 1);
  for (const [lx, flip] of [[18, 1], [582, -1]]) {
    for (let i = 0; i < 5; i++)
      ellipse(ctx, lx + flip * i * 9, 300 - i * 26, 12, 34, i % 2 ? "#4e7d46" : "#67975a", flip * (0.35 + i * 0.12));
  }
}

const PAINTERS = { "pasar-senja": paintMarket, "pelabuhan-fajar": paintHarbour, "rumah-kaca": paintGlasshouse };

export function paintScene(ctx, level, side) {
  ctx.save();
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  const changed = (id) => side === 1 && level.diffs.some((d) => d.id === id);
  PAINTERS[level.id](ctx, changed);
  ctx.restore();
}
