// Senja Twins game loop: two painted twins, click where they quietly
// differ. Markers, streaks, hints and a clock that bites on mistakes.
import { LEVELS, PANEL_W, PANEL_H } from "./levels.js";
import { paintScene } from "./scene.js";
import { chimeFound, thudWrong, hintBell, fanfare, toggleMute, isMuted } from "./audio.js";

const $ = (id) => document.getElementById(id);
const canvases = [$("panelA"), $("panelB")];
const contexts = canvases.map((c) => c.getContext("2d"));

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  mistakes: 0,
  hintsLeft: 3,
  timeLeft: 0,
  playing: false,
  finished: false,
  hint: null,          // {x, y, until}
  wrongMarks: [],      // {x, y, side, until}
  sparks: [],          // {x, y, born, hue}
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2, side: 0, keyboard: false },
  hover: null,
  lastTick: performance.now(),
};
const level = () => LEVELS[state.levelIndex];
const remaining = () => level().diffs.length - state.found.size;

function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}
function say(text) { $("message").textContent = text; }

/* The dusk bar: the clock as a shrinking strip of sunset, so the time
   pressure is visible even when you are staring at the pictures. */
function paintTimeBar() {
  const fill = $("timeFill");
  if (!fill) return;
  const frac = Math.max(0, Math.min(1, state.timeLeft / level().seconds));
  fill.style.width = `${(frac * 100).toFixed(1)}%`;
  fill.classList.toggle("low", state.timeLeft <= 20 && state.playing);
}

function refreshHud() {
  $("levelName").textContent =
    `${level().name} · ${level().difficulty} — ${level().subtitle}`;
  paintTimeBar();
  $("remaining").textContent = remaining();
  $("versusCount").textContent = remaining();
  $("foundCount").textContent = `${state.found.size} / ${level().diffs.length}`;
  $("clock").textContent = fmtTime(state.timeLeft);
  $("clock").classList.toggle("low", state.timeLeft <= 20 && state.playing);
  $("score").textContent = state.score;
  $("streak").textContent = `×${1 + Math.min(state.streak, 5)}`;
  $("hintCount").textContent = `(${state.hintsLeft})`;
  $("hintBtn").disabled = state.hintsLeft <= 0 || !state.playing;
  const pips = $("pips");
  pips.innerHTML = "";
  level().diffs.forEach((d) => {
    const pip = document.createElement("span");
    pip.className = "pip" + (state.found.has(d.id) ? " done" : "");
    pip.textContent = "✓";
    pip.title = state.found.has(d.id) ? d.label : "Still hiding";
    pips.appendChild(pip);
  });
  document.querySelectorAll("#levelTabs button").forEach((b, i) =>
    b.classList.toggle("active", i === state.levelIndex));
}

function startLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.found = new Set();
  state.streak = 0;
  state.mistakes = 0;
  state.hintsLeft = level().hints;
  state.timeLeft = level().seconds;
  state.playing = true;
  state.finished = false;
  state.hint = null;
  state.wrongMarks = [];
  state.sparks = [];
  if (!keepScore) state.score = 0;
  $("overlay").hidden = true;
  say(`Scene ${index + 1} of ${LEVELS.length}: ${level().diffs.length} differences hide in ${level().name}. Click either picture.`);
  refreshHud();
}

function burst(x, y) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2, sp = 26 + (i % 5) * 13;
    state.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 18, born: performance.now() });
  }
}

function guess(x, y, side) {
  if (!state.playing || state.finished) return;
  const hit = level().diffs.find((d) =>
    !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6);
  if (hit) {
    state.found.add(hit.id);
    state.streak += 1;
    const gained = 100 * (1 + Math.min(state.streak - 1, 5)) + Math.ceil(state.timeLeft / 6);
    state.score += gained;
    if (state.hint && Math.hypot(state.hint.x - hit.x, state.hint.y - hit.y) < 4) state.hint = null;
    burst(hit.x, hit.y);
    chimeFound(state.streak);
    say(`${hit.label}. +${gained} — ${remaining()} still hiding.`);
    if (remaining() === 0) finishLevel(true);
  } else {
    const already = level().diffs.some((d) =>
      state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6);
    if (already) { say("That one is already ringed — the rest are still hiding."); return; }
    state.mistakes += 1;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMarks.push({ x, y, side, until: performance.now() + 650 });
    thudWrong();
    say(`Nothing differs there. −5 seconds, ${remaining()} still hiding.`);
    if (state.timeLeft <= 0) finishLevel(false);
  }
  refreshHud();
}

function finishLevel(won) {
  state.playing = false;
  state.finished = true;
  const last = state.levelIndex === LEVELS.length - 1;
  if (won) {
    const bonus = Math.ceil(state.timeLeft) * 4;
    state.score += bonus;
    fanfare();
    $("overlayTitle").textContent = last ? "All three twins solved" : `${level().name} solved`;
    $("overlayText").textContent =
      `Every difference ringed with ${fmtTime(state.timeLeft)} to spare (+${bonus} time bonus), ` +
      `${state.mistakes} wrong guess${state.mistakes === 1 ? "" : "es"}. Score ${state.score}.`;
    $("overlayBtn").textContent = last ? "Play again from Pasar Senja" : `Next scene: ${LEVELS[state.levelIndex + 1].name}`;
  } else {
    thudWrong();
    $("overlayTitle").textContent = "The lamps went out";
    $("overlayText").textContent =
      `${remaining()} difference${remaining() === 1 ? "" : "s"} stayed hidden in ${level().name}. ` +
      `Score ${state.score}. Look again — they are fair, just quiet.`;
    $("overlayBtn").textContent = `Retry ${level().name}`;
  }
  $("overlay").hidden = false;
  refreshHud();
}

function useHint() {
  if (!state.playing || state.hintsLeft <= 0) return;
  const hidden = level().diffs.filter((d) => !state.found.has(d.id));
  if (!hidden.length) return;
  const pick = hidden[Math.floor(Math.random() * hidden.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 40);
  state.hint = { x: pick.x, y: pick.y, until: performance.now() + 2600 };
  hintBell();
  say("A bell rings somewhere near a hiding difference… (−40)");
  refreshHud();
}

/* ------------------------------ drawing ------------------------------ */
function drawMarker(ctx, d, now) {
  const pulse = 1 + Math.sin(now / 320 + d.x) * 0.05;
  ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,217,138,.95)"; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "#2a9d8f"; ctx.lineWidth = 2.6; ctx.stroke();
  const bx = d.x + d.r * 0.72, by = d.y - d.r * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2);
  ctx.fillStyle = "#2a9d8f"; ctx.fill();
  ctx.strokeStyle = "#eafffa"; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 4.5, by); ctx.lineTo(bx - 1, by + 4); ctx.lineTo(bx + 5, by - 4.5);
  ctx.strokeStyle = "#eafffa"; ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.stroke();
}
function drawFrame(now) {
  contexts.forEach((ctx, side) => {
    paintScene(ctx, level(), side);
    for (const d of level().diffs) if (state.found.has(d.id)) drawMarker(ctx, d, now);
    if (state.hint && now < state.hint.until) {
      const t = Math.max(0, Math.min(1, (state.hint.until - now) / 2600));
      const r = Math.max(10, 34 + (1 - t) * 46 + Math.sin(now / 130) * 5);
      ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.arc(state.hint.x, state.hint.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(43,33,53,.55)"; ctx.lineWidth = 7; ctx.stroke();
      ctx.beginPath(); ctx.arc(state.hint.x, state.hint.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,209,102,${0.45 + t * 0.55})`; ctx.lineWidth = 4;
      ctx.stroke(); ctx.setLineDash([]);
    }
    for (const w of state.wrongMarks) {
      if (w.side !== side || now > w.until) continue;
      ctx.strokeStyle = "#ff5d73"; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(w.x - 11, w.y - 11); ctx.lineTo(w.x + 11, w.y + 11);
      ctx.moveTo(w.x + 11, w.y - 11); ctx.lineTo(w.x - 11, w.y + 11);
      ctx.stroke();
    }
    state.sparks = state.sparks.filter((s) => now - s.born < 750);
    for (const s of state.sparks) {
      const age = (now - s.born) / 1000;
      const x = s.x + s.vx * age, y = s.y + s.vy * age + 90 * age * age;
      ctx.beginPath(); ctx.arc(x, y, 3.2 - age * 2.4, 0, Math.PI * 2);
      ctx.fillStyle = age < 0.35 ? "#ffd166" : "#7bd3c9"; ctx.fill();
    }
    const aim = state.cursor.keyboard && state.cursor.side === side ? state.cursor
      : state.hover && state.hover.side === side ? state.hover : null;
    if (aim && state.playing) {
      ctx.beginPath(); ctx.arc(aim.x, aim.y, 17, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,246,227,.9)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(aim.x, aim.y, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,246,227,.95)"; ctx.fill();
      for (const [dx, dy] of [[0, -24], [0, 24], [-24, 0], [24, 0]]) {
        ctx.beginPath();
        ctx.moveTo(aim.x + dx * 0.72, aim.y + dy * 0.72);
        ctx.lineTo(aim.x + dx, aim.y + dy);
        ctx.strokeStyle = "rgba(255,246,227,.75)"; ctx.lineWidth = 2; ctx.stroke();
      }
    }
  });
}
function loop(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.playing && !state.shot) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; finishLevel(false); }
    $("clock").textContent = fmtTime(state.timeLeft);
    $("clock").classList.toggle("low", state.timeLeft <= 20);
    paintTimeBar();
  }
  drawFrame(now);
  requestAnimationFrame(loop);
}

/* ------------------------------ input ------------------------------ */
function panelPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}
canvases.forEach((canvas, side) => {
  canvas.addEventListener("click", (event) => {
    const p = panelPoint(event, canvas);
    state.cursor = { ...p, side, keyboard: false };
    guess(p.x, p.y, side);
  });
  canvas.addEventListener("mousemove", (event) => {
    state.hover = { ...panelPoint(event, canvas), side };
  });
  canvas.addEventListener("mouseleave", () => { state.hover = null; });
});
$("hintBtn").addEventListener("click", useHint);
$("restartBtn").addEventListener("click", () => startLevel(state.levelIndex));
$("muteBtn").addEventListener("click", () => {
  $("muteBtn").textContent = toggleMute() ? "Sound off" : "Sound on";
});
$("overlayBtn").addEventListener("click", () => {
  const last = state.levelIndex === LEVELS.length - 1;
  if (state.finished && remaining() === 0 && !last) startLevel(state.levelIndex + 1);
  else if (state.finished && remaining() === 0 && last) startLevel(0, false);
  else startLevel(state.levelIndex);
});
LEVELS.forEach((l, i) => {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = `${i + 1}. ${l.name}`; b.setAttribute("role", "tab");
  b.addEventListener("click", () => startLevel(i));
  $("levelTabs").appendChild(b);
});
window.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 26 : 11;
  const cur = state.cursor;
  if (event.key.startsWith("Arrow")) {
    cur.keyboard = true;
    if (event.key === "ArrowLeft") cur.x = Math.max(0, cur.x - step);
    if (event.key === "ArrowRight") cur.x = Math.min(PANEL_W, cur.x + step);
    if (event.key === "ArrowUp") cur.y = Math.max(0, cur.y - step);
    if (event.key === "ArrowDown") cur.y = Math.min(PANEL_H, cur.y + step);
    event.preventDefault();
  } else if (event.key === "Tab") {
    cur.side = cur.side === 0 ? 1 : 0; cur.keyboard = true; event.preventDefault();
  } else if (event.key === "Enter" || event.key === " ") {
    // A focused button keeps its own Enter/Space; only aim-mark otherwise.
    if (event.target && event.target.tagName === "BUTTON") return;
    guess(cur.x, cur.y, cur.side); event.preventDefault();
  } else if (event.key === "h" || event.key === "H") useHint();
  else if (event.key === "r" || event.key === "R") startLevel(state.levelIndex);
  else if (event.key === "m" || event.key === "M") $("muteBtn").click();
  else if (["1", "2", "3"].includes(event.key)) startLevel(Number(event.key) - 1);
});

/* Screenshot presets: real gameplay states, several differences still
   hiding in every frame, frozen clock so the render is reproducible. */
function applyShot(name) {
  const presets = {
    cover:   { level: 0, found: ["moon", "awning", "cat"], time: 104, score: 385, streak: 3, hints: 3 },
    harbour: { level: 1, found: ["sail", "buoy", "flag"], time: 121, score: 940, streak: 2, hints: 2 },
    glass:   { level: 2, found: ["butterfly", "sunflower", "can", "bird"], time: 88, score: 1510, streak: 4, hints: 2 },
    hint:    { level: 0, found: ["kite", "lantern", "jars", "sign"], time: 57, score: 720, streak: 1, hints: 2, hintAt: "balloons" },
  };
  const p = presets[name];
  if (!p) return false;
  startLevel(p.level, false);
  state.found = new Set(p.found);
  state.timeLeft = p.time;
  state.score = p.score;
  state.streak = p.streak;
  state.hintsLeft = p.hints;
  state.shot = true;
  if (p.hintAt) {
    const d = level().diffs.find((x) => x.id === p.hintAt);
    state.hint = { x: d.x, y: d.y, until: Infinity };
  }
  say(`${state.found.size} ringed — ${remaining()} still hiding in ${level().name}.`);
  refreshHud();
  return true;
}

const params = new URLSearchParams(location.search);
if (!applyShot(params.get("shot"))) startLevel(0, false);
requestAnimationFrame(loop);
