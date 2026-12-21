// render.js — painted canvas scene: one room in a single frame, locks,
// clue chart in plain sight, mechanism panel and inventory strip.
import { W, H, SCENE, PANEL, PROP_X, PROP_Y, PROP_W, PROP_H, DOOR } from "./config.js";
import { ROOMS, CHAINS, SYMBOL_GLYPHS, TOTAL_PUZZLES, chainComponent, finalSequence } from "./rooms.js";

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r); c.closePath();
}
function text(c, s, x, y, size, color, align = "left", weight = "700") {
  c.fillStyle = color; c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y);
}
function wrap(c, s, x, y, maxW, size, color, lh = 21) {
  c.font = `400 ${size}px Georgia, serif`; c.fillStyle = color;
  c.textAlign = "left"; c.textBaseline = "middle";
  const words = s.split(" "); let line = "", yy = y;
  for (const w of words) {
    if (c.measureText(line + " " + w).width > maxW && line) { c.fillText(line, x, yy); yy += lh; line = w; }
    else line = line ? line + " " + w : w;
  }
  if (line) c.fillText(line, x, yy);
  return yy + lh;
}
function stars(c, x, y, w, h, seed) {
  let s = seed * 7919 + 13;
  for (let i = 0; i < 70; i++) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const sx = x + (s % w), sy = y + ((s >> 8) % h), r = 1 + (s % 3) * 0.7;
    c.fillStyle = `rgba(255,244,214,${0.35 + (s % 60) / 100})`;
    c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill();
  }
}
function drawProp(c, kind, x, y, w, h, accent, searched) {
  c.save();
  const wood = "#4a3220", dark = "#241708";
  if (kind === "shelf" || kind === "cabinet") {
    c.fillStyle = wood; rr(c, x, y, w, h, 6); c.fill();
    for (let rI = 0; rI < 3; rI++) {
      c.fillStyle = dark; c.fillRect(x + 10, y + 14 + rI * 62, w - 20, 48);
      for (let b = 0; b < 7; b++) {
        c.fillStyle = ["#7a3b2e", "#2e5a6b", "#6b5a2e", "#3e6b3a", "#5a2e6b"][(b + rI) % 5];
        c.fillRect(x + 16 + b * 23, y + 20 + rI * 62 + (b % 3) * 3, 17, 40 - (b % 3) * 3);
      }
    }
  } else if (kind === "plant") {
    c.fillStyle = "#5a3a22"; rr(c, x + 45, y + h - 62, w - 90, 56, 8); c.fill();
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.34, len = 95 + (i % 3) * 26;
      c.strokeStyle = "#2e7d46"; c.lineWidth = 7; c.beginPath();
      c.moveTo(x + w / 2, y + h - 58);
      c.quadraticCurveTo(x + w / 2 + Math.cos(a) * len * 0.5, y + h - 58 + Math.sin(a) * len * 0.6,
        x + w / 2 + Math.cos(a) * len, y + h - 58 + Math.sin(a) * len); c.stroke();
      c.fillStyle = i % 3 ? "#46b06a" : accent;
      c.beginPath(); c.arc(x + w / 2 + Math.cos(a) * len, y + h - 58 + Math.sin(a) * len, 13, 0, 7); c.fill();
    }
  } else if (kind === "gear" || kind === "clock") {
    c.fillStyle = "#6b5322"; c.beginPath(); c.arc(x + w / 2, y + 92, 72, 0, 7); c.fill();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      c.save(); c.translate(x + w / 2, y + 92); c.rotate(a);
      c.fillStyle = "#8a6d2f"; c.fillRect(-11, -92, 22, 30); c.restore();
    }
    c.fillStyle = "#f4e8c8"; c.beginPath(); c.arc(x + w / 2, y + 92, 54, 0, 7); c.fill();
    c.strokeStyle = "#33270f"; c.lineWidth = 6; c.beginPath();
    c.moveTo(x + w / 2, y + 92); c.lineTo(x + w / 2 + 30, y + 62);
    c.moveTo(x + w / 2, y + 92); c.lineTo(x + w / 2 - 14, y + 52); c.stroke();
    c.fillStyle = wood; c.fillRect(x + 30, y + h - 34, w - 60, 30);
  } else if (kind === "telescope" || kind === "antenna") {
    c.strokeStyle = "#8a6d2f"; c.lineWidth = 20; c.beginPath();
    c.moveTo(x + 26, y + 128); c.lineTo(x + w - 34, y + 30); c.stroke();
    c.strokeStyle = accent; c.lineWidth = 8; c.beginPath();
    c.moveTo(x + w - 58, y + 52); c.lineTo(x + w - 20, y + 16); c.stroke();
    c.strokeStyle = "#3a2c14"; c.lineWidth = 9;
    for (const dx of [-52, 0, 52]) { c.beginPath(); c.moveTo(x + w / 2, y + 108); c.lineTo(x + w / 2 + dx, y + h - 6); c.stroke(); }
    if (kind === "antenna") { c.strokeStyle = accent; c.lineWidth = 3;
      for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(x + w - 30, y + 24, i * 17, -0.6, 1.1); c.stroke(); } }
  } else if (kind === "radio" || kind === "console") {
    c.fillStyle = "#2c3844"; rr(c, x + 6, y + 40, w - 12, h - 70, 10); c.fill();
    c.strokeStyle = accent; c.lineWidth = 3; c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const px = x + 22 + i * (w - 44) / 40, py = y + 92 + Math.sin(i * 0.9) * 24 * Math.sin(i * 0.16);
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    } c.stroke();
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i % 2 ? accent : "#f4e8c8";
      c.beginPath(); c.arc(x + 40 + i * 38, y + 152, 13, 0, 7); c.fill();
      c.strokeStyle = "#10161d"; c.lineWidth = 3; c.beginPath();
      c.moveTo(x + 40 + i * 38, y + 152); c.lineTo(x + 40 + i * 38 + 8, y + 143); c.stroke();
    }
  } else if (kind === "chart") {
    c.fillStyle = "#e8dcc0"; rr(c, x + 14, y + 8, w - 28, h - 44, 4); c.fill();
    stars(c, x + 26, y + 20, w - 52, h - 90, 7);
    c.strokeStyle = "#7a6a45"; c.lineWidth = 2; c.beginPath();
    c.moveTo(x + 40, y + 130); c.lineTo(x + 82, y + 76); c.lineTo(x + 122, y + 104); c.lineTo(x + 150, y + 48); c.stroke();
    c.fillStyle = "#8a2e2e"; c.beginPath(); c.arc(x + 122, y + 104, 7, 0, 7); c.fill();
    c.fillStyle = wood; c.fillRect(x + 8, y + h - 30, w - 16, 14);
  } else if (kind === "furnace" || kind === "tank" || kind === "barrel") {
    c.fillStyle = kind === "barrel" ? "#5a4028" : "#3c4652";
    rr(c, x + 34, y + 26, w - 68, h - 40, 26); c.fill();
    c.strokeStyle = accent; c.lineWidth = 4;
    for (const fy of [0.3, 0.55, 0.8]) { c.beginPath(); c.moveTo(x + 34, y + h * fy); c.lineTo(x + w - 34, y + h * fy); c.stroke(); }
    c.fillStyle = kind === "furnace" ? "#ff8c42" : "#bfe6f5";
    c.beginPath(); c.arc(x + w / 2, y + 92, 26, 0, 7); c.fill();
  } else { // rack, chest, desk
    c.fillStyle = wood; rr(c, x + 10, y + 70, w - 20, h - 84, 8); c.fill();
    c.fillStyle = dark; c.fillRect(x + 10, y + 70, w - 20, 16);
    c.fillStyle = accent; rr(c, x + w / 2 - 20, y + 118, 40, 30, 6); c.fill();
    c.fillStyle = "#1a1206"; c.beginPath(); c.arc(x + w / 2, y + 130, 7, 0, 7); c.fill();
    c.fillRect(x + w / 2 - 3, y + 130, 6, 13);
    if (kind === "rack") for (let i = 0; i < 3; i++) {
      c.strokeStyle = "#c8b088"; c.lineWidth = 6; c.beginPath();
      c.moveTo(x + 44 + i * 52, y + 66); c.lineTo(x + 44 + i * 52, y + 22); c.stroke();
      c.fillStyle = ["#7a3b2e", "#2e5a6b", "#6b5a2e"][i];
      rr(c, x + 26 + i * 52, y + 18, 36, 52, 10); c.fill();
    }
  }
  if (searched) {
    c.fillStyle = "rgba(10,14,26,0.35)"; rr(c, x, y, w, h, 10); c.fill();
    text(c, "\u2713 SEARCHED", x + w / 2, y + 20, 17, "#aef0b2", "center");
  }
  c.restore();
}

// drawBackdrop — each room family gets its own architecture, so twelve
// rooms do not read as one room recoloured: glasshouse panes, machine
// pipes, darkroom safelight, open antenna roof, ice, dome slit.
function drawBackdrop(c, st, room) {
  const i = st.room;
  if (i === 2) { // Greenhouse: glass panes + hanging vines
    c.strokeStyle = "rgba(190,240,210,0.35)"; c.lineWidth = 3;
    for (let x = 60; x < 840; x += 104) { c.beginPath(); c.moveTo(x, 76); c.lineTo(x + 60, 470); c.stroke(); }
    for (let y = 120; y < 470; y += 88) { c.beginPath(); c.moveTo(24, y); c.lineTo(856, y - 30); c.stroke(); }
    for (let v = 0; v < 7; v++) {
      c.strokeStyle = "#2e7d46"; c.lineWidth = 4; c.beginPath();
      c.moveTo(90 + v * 118, 76); c.quadraticCurveTo(70 + v * 118, 190, 104 + v * 118, 268); c.stroke();
      c.fillStyle = "#46b06a"; c.beginPath(); c.arc(104 + v * 118, 272, 11, 0, 7); c.fill();
    }
  } else if (i === 3 || i === 9) { // Machine Room / Clock Tower: pipes + big gears
    c.strokeStyle = "#7a5a34"; c.lineWidth = 22;
    c.beginPath(); c.moveTo(24, 150); c.lineTo(856, 150); c.stroke();
    c.beginPath(); c.moveTo(700, 76); c.lineTo(700, 330); c.stroke();
    c.strokeStyle = "#9a743f"; c.lineWidth = 6;
    c.beginPath(); c.moveTo(24, 150); c.lineTo(856, 150); c.stroke();
    for (const [gx, gy, gr] of [[150, 240, 62], [262, 196, 42], [640, 250, 54]]) {
      c.fillStyle = "rgba(138,109,47,0.55)"; c.beginPath(); c.arc(gx, gy, gr, 0, 7); c.fill();
      c.fillStyle = room.wall; c.beginPath(); c.arc(gx, gy, gr * 0.45, 0, 7); c.fill();
    }
  } else if (i === 4) { // Darkroom: red safelight + hanging photographs
    const rg = c.createRadialGradient(440, 130, 10, 440, 130, 420);
    rg.addColorStop(0, "rgba(255,70,60,0.4)"); rg.addColorStop(1, "rgba(255,70,60,0)");
    c.fillStyle = rg; c.fillRect(SCENE.x, SCENE.y, SCENE.w, SCENE.h);
    c.strokeStyle = "rgba(240,230,210,0.6)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(60, 250); c.lineTo(820, 226); c.stroke();
    for (let f = 0; f < 6; f++) {
      c.fillStyle = f % 2 ? "#d8cbb2" : "#8f86a8";
      c.save(); c.translate(110 + f * 128, 246 - f * 4); c.rotate((f % 3 - 1) * 0.05);
      c.fillRect(-34, 0, 68, 54); c.fillStyle = "#241a30"; c.fillRect(-26, 8, 52, 34); c.restore();
    }
  } else if (i === 10) { // Antenna Roof: open sky, horizon, guy-wires
    const sky = c.createLinearGradient(0, 76, 0, 470);
    sky.addColorStop(0, "#0a1a38"); sky.addColorStop(0.75, "#274a6b"); sky.addColorStop(1, "#c96f3b");
    c.fillStyle = sky; c.fillRect(SCENE.x, SCENE.y, SCENE.w, 394);
    stars(c, 40, 90, 800, 240, 31);
    c.fillStyle = "#16283c";
    c.beginPath(); c.moveTo(24, 470); c.lineTo(240, 372); c.lineTo(470, 446); c.lineTo(660, 384); c.lineTo(856, 452); c.lineTo(856, 470); c.closePath(); c.fill();
    c.strokeStyle = "rgba(255,233,184,0.5)"; c.lineWidth = 2;
    for (const gx of [120, 760]) { c.beginPath(); c.moveTo(440, 120); c.lineTo(gx, 470); c.stroke(); }
  } else if (i === 7) { // Ice Cellar: icicles + frost
    c.fillStyle = "rgba(190,230,250,0.85)";
    for (let k = 0; k < 14; k++) {
      const x = 50 + k * 58, len = 42 + (k % 4) * 26;
      c.beginPath(); c.moveTo(x, 76); c.lineTo(x + 16, 76); c.lineTo(x + 8, 76 + len); c.closePath(); c.fill();
    }
  } else if (i === 8) { // Observatory: dome slit with beam
    c.strokeStyle = "rgba(242,212,146,0.5)"; c.lineWidth = 5;
    c.beginPath(); c.arc(440, 470, 380, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    c.fillStyle = "rgba(255,240,190,0.13)";
    c.beginPath(); c.moveTo(470, 96); c.lineTo(540, 96); c.lineTo(700, 470); c.lineTo(520, 470); c.closePath(); c.fill();
  } else if (i === 5 || i === 11) { // Signal Lab / Vault: waveform wall
    c.strokeStyle = "rgba(87,199,212,0.4)"; c.lineWidth = 3; c.beginPath();
    for (let x = 0; x <= 832; x += 8) {
      const y = 250 + Math.sin(x * 0.045) * 52 * Math.sin(x * 0.006);
      x ? c.lineTo(24 + x, y) : c.moveTo(24 + x, y);
    } c.stroke();
  }
}

export function drawGame(c, st, buttons) {
  const room = ROOMS[st.room];
  c.fillStyle = "#0a0e1a"; c.fillRect(0, 0, W, H);
  // HUD
  text(c, "THE OBSERVATORY BELOW", 24, 30, 27, "#f4e8c8");
  text(c, "12 rooms \u00B7 60 puzzles \u00B7 24 locks \u00B7 36 objects \u00B7 3 endings", 24, 57, 16, "#9fb4c8", "left", "400");
  const mm = String(Math.floor(st.time / 60)).padStart(2, "0"), ss = String(Math.floor(st.time % 60)).padStart(2, "0");
  text(c, `${room.name.toUpperCase()}  ${st.room + 1}/12`, 640, 30, 22, room.accent, "center");
  text(c, `Score ${st.score}   Time ${mm}:${ss}   Puzzles ${st.solved}/${TOTAL_PUZZLES}   Hints ${st.hints}`, 640, 57, 16, "#cfe0ee", "center", "400");
  text(c, st.difficulty.toUpperCase() + (st.muted ? "  MUTED" : ""), 1256, 30, 18, "#9fb4c8", "right");
  text(c, "H hint \u00B7 S save \u00B7 M mute \u00B7 Tab+Enter", 1256, 57, 15, "#7d92a8", "right", "400");

  // Scene: one room, single frame
  const g = c.createLinearGradient(0, SCENE.y, 0, SCENE.y + SCENE.h);
  g.addColorStop(0, room.wall); g.addColorStop(0.72, room.wall); g.addColorStop(1, "#120d08");
  c.fillStyle = g; rr(c, SCENE.x, SCENE.y, SCENE.w, SCENE.h, 14); c.fill();
  c.save(); rr(c, SCENE.x, SCENE.y, SCENE.w, SCENE.h, 14); c.clip();
  // arched window with night sky
  c.fillStyle = "#0d1830"; rr(c, 356, 104, 168, 196, 80); c.fill();
  stars(c, 366, 116, 148, 170, st.room + 3);
  c.fillStyle = "#f6ecd2"; c.beginPath(); c.arc(478, 152, 24, 0, 7); c.fill();
  c.fillStyle = "#0d1830"; c.beginPath(); c.arc(490, 144, 21, 0, 7); c.fill();
  c.strokeStyle = "#5a4326"; c.lineWidth = 8; rr(c, 356, 104, 168, 196, 80); c.stroke();
  c.beginPath(); c.moveTo(440, 104); c.lineTo(440, 300); c.stroke();
  // wall panels + floor
  c.strokeStyle = "rgba(255,255,255,0.07)"; c.lineWidth = 2;
  for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(SCENE.x + i * 138, SCENE.y); c.lineTo(SCENE.x + i * 138, 470); c.stroke(); }
  c.fillStyle = "#2a1c10"; c.fillRect(SCENE.x, 470, SCENE.w, 118);
  c.strokeStyle = "rgba(0,0,0,0.5)";
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(SCENE.x + i * 104, 470); c.lineTo(SCENE.x + i * 104 - 40, 588); c.stroke(); }
  c.fillStyle = "rgba(122,44,52,0.85)"; rr(c, 210, 520, 430, 52, 24); c.fill();
  c.strokeStyle = room.accent; c.lineWidth = 2; rr(c, 224, 528, 402, 36, 18); c.stroke();
  // hanging lamp glow
  const lg = c.createRadialGradient(440, 150, 8, 440, 150, 330);
  lg.addColorStop(0, "rgba(255,205,120,0.34)"); lg.addColorStop(1, "rgba(255,205,120,0)");
  c.fillStyle = lg; c.fillRect(SCENE.x, SCENE.y, SCENE.w, SCENE.h);
  c.strokeStyle = "#111"; c.lineWidth = 4; c.beginPath(); c.moveTo(440, 76); c.lineTo(440, 128); c.stroke();
  c.fillStyle = "#ffcf6b"; c.beginPath(); c.arc(440, 140, 15, 0, 7); c.fill();
  drawBackdrop(c, st, room);
  // clue plaque in plain sight (wall, left) — digits among star markings
  c.fillStyle = "#e8dcc0"; rr(c, 52, 112, 196, 128, 6); c.fill();
  c.strokeStyle = "#7a6a45"; c.lineWidth = 3; rr(c, 52, 112, 196, 128, 6); c.stroke();
  text(c, "STATION PLAQUE", 150, 128, 14, "#5a4326", "center");
  stars(c, 62, 140, 176, 84, st.room + 11);
  const clueGlyph = st.room === 11
    ? "\u25CF \u25CF \u25CF \u25CF" // Vault plaque never prints the answer; lamps are deduced per chain
    : room.lock === "symbol"
    ? room.code.split("").map(d => SYMBOL_GLYPHS[+d % 4]).join("  ")
    : room.lock === "sequence"
      ? room.code.split("").map(d => ["\u25CF", "\u25CF", "\u25CF", "\u25CF"][+d]).join(" ") + "  " + room.code.split("").map(d => +d + 1).join("-")
      : room.code.split("").join(" - ");
  text(c, st.searched[st.room].includes(1) ? clueGlyph : "? - ? - ?", 150, 176, 30, "#8a2e2e", "center");
  text(c, CHAINS[room.chain], 150, 214, 16, "#5a4326", "center", "400");
  // story plaque
  c.fillStyle = "rgba(8,10,18,0.72)"; rr(c, 556, 112, 272, 86, 10); c.fill();
  wrap(c, room.story, 570, 132, 246, 16, "#e8dcc0", 20);
  // props (hotspots)
  room.props.forEach((p, i) => {
    const x = PROP_X[i], searched = st.searched[st.room].includes(i);
    if (st.focus === i) { c.strokeStyle = "#ffe28a"; c.lineWidth = 4; rr(c, x - 6, PROP_Y - 6, PROP_W + 12, PROP_H + 40, 12); c.stroke(); }
    drawProp(c, room.kind[i], x, PROP_Y, PROP_W, PROP_H, room.accent, searched);
    c.fillStyle = "rgba(8,10,18,0.82)"; rr(c, x + 8, PROP_Y + PROP_H + 4, PROP_W - 16, 30, 8); c.fill();
    text(c, p.toUpperCase(), x + PROP_W / 2, PROP_Y + PROP_H + 19, 16, searched ? "#8fae94" : "#ffe9b8", "center");
    buttons.push({ id: "prop" + i, x, y: PROP_Y, w: PROP_W, h: PROP_H + 36 });
  });
  // door with padlock (lock 2)
  const doorOpen = st.doorSolved[st.room];
  c.fillStyle = doorOpen ? "#0d2a1a" : "#3d2812"; rr(c, DOOR.x, DOOR.y, DOOR.w, DOOR.h, 10); c.fill();
  c.strokeStyle = room.accent; c.lineWidth = 4; rr(c, DOOR.x, DOOR.y, DOOR.w, DOOR.h, 10); c.stroke();
  if (!doorOpen) {
    c.strokeStyle = "#d9c27a"; c.lineWidth = 7; c.beginPath();
    c.arc(DOOR.x + 46, DOOR.y + 138, 20, Math.PI, 0); c.stroke();
    c.fillStyle = "#d9c27a"; rr(c, DOOR.x + 22, DOOR.y + 136, 48, 44, 8); c.fill();
    c.fillStyle = "#241708"; c.beginPath(); c.arc(DOOR.x + 46, DOOR.y + 154, 8, 0, 7); c.fill();
    c.fillRect(DOOR.x + 43, DOOR.y + 154, 6, 16);
  } else text(c, "OPEN \u2192", DOOR.x + 46, DOOR.y + 160, 22, "#aef0b2", "center");
  text(c, st.room === 11 ? "FINAL" : "DOOR", DOOR.x + 46, DOOR.y + 24, 17, "#ffe9b8", "center");
  text(c, "LOCK", DOOR.x + 46, DOOR.y + 46, 17, "#ffe9b8", "center");
  text(c, "needs", DOOR.x + 46, DOOR.y + DOOR.h - 44, 14, "#cfe0ee", "center", "400");
  wrap(c, room.items[0], DOOR.x + 8, DOOR.y + DOOR.h - 24, 78, 14, "#ffe9b8", 16);
  if (st.focus === 3) { c.strokeStyle = "#ffe28a"; c.lineWidth = 4; rr(c, DOOR.x - 6, DOOR.y - 6, DOOR.w + 12, DOOR.h + 12, 12); c.stroke(); }
  buttons.push({ id: "door", x: DOOR.x, y: DOOR.y, w: DOOR.w, h: DOOR.h });
  c.restore();

  drawPanel(c, st, buttons, room);
  drawInventory(c, st, buttons);
}

function drawPanel(c, st, buttons, room) {
  c.fillStyle = "#141c2c"; rr(c, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14); c.fill();
  c.strokeStyle = room.accent; c.lineWidth = 2; rr(c, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14); c.stroke();
  const px = PANEL.x + 20;
  text(c, "LOCKS IN THIS ROOM", px, PANEL.y + 28, 18, "#f4e8c8");
  const mech = st.mechSolved[st.room], door = st.doorSolved[st.room];
  const lockLine = (y, label, done) => {
    text(c, done ? "\u2713" : "\uD83D\uDD12", px + 4, y, 20, done ? "#aef0b2" : "#ffcf6b");
    text(c, label, px + 38, y, 18, done ? "#aef0b2" : "#e8eef5");
    text(c, done ? "OPEN" : "LOCKED", PANEL.x + PANEL.w - 20, y, 16, done ? "#aef0b2" : "#ff9e5e", "right");
  };
  lockLine(PANEL.y + 62, `1. ${room.lock.toUpperCase()} lock`, mech);
  lockLine(PANEL.y + 94, `2. Door lock (${room.items[0]})`, door);
  const comp = [0, 1, 2, 3].map(ch => {
    const done = ROOMS.every((r, i) => i === ROOMS.length - 1 || r.chain !== ch || st.doorSolved[i]);
    return done ? "\u2713" : "\u00B7";
  }).join(" ");
  text(c, `Chain: ${CHAINS[room.chain]}   Chains done: ${comp}`, px, PANEL.y + 120, 15, "#9fb4c8", "left", "400");

  // mechanism UI
  const my = PANEL.y + 162;
  c.fillStyle = "#0d1420"; rr(c, px - 6, my - 24, PANEL.w - 28, 216, 12); c.fill();
  if (mech) {
    text(c, "\u2713 MECHANISM OPEN", PANEL.x + PANEL.w / 2, my + 60, 26, "#aef0b2", "center");
    wrap(c, st.doorSolved[st.room] ? "Both locks open. The way onward is yours." : "Now use the " + room.items[0] + " on the door lock.", px + 12, my + 104, PANEL.w - 64, 17, "#cfe0ee");
  } else if (room.lock === "keypad") {
    text(c, "KEYPAD", PANEL.x + PANEL.w / 2, my + 2, 20, room.accent, "center");
    c.fillStyle = "#071018"; rr(c, PANEL.x + 92, my + 18, 200, 36, 8); c.fill();
    text(c, (st.entry + "___").slice(0, 3).split("").join(" "), PANEL.x + PANEL.w / 2, my + 37, 28, "#7df0c8", "center");
    "123456789C0\u2713".split("").forEach((d, i) => {
      const bx = PANEL.x + 92 + (i % 3) * 70, by = my + 62 + Math.floor(i / 3) * 32;
      c.fillStyle = "#22314a"; rr(c, bx, by, 60, 28, 8); c.fill();
      text(c, d, bx + 30, by + 15, 19, "#e8eef5", "center");
      buttons.push({ id: "key" + d, x: bx, y: by, w: 60, h: 28 });
    });
  } else if (room.lock === "dial") {
    text(c, "ROTATING DIALS — click to turn", PANEL.x + PANEL.w / 2, my + 2, 19, room.accent, "center");
    st.dial.forEach((v, i) => {
      const cx = PANEL.x + 92 + i * 100, cy = my + 78;
      c.fillStyle = "#6b5322"; c.beginPath(); c.arc(cx, cy, 42, 0, 7); c.fill();
      c.fillStyle = "#f4e8c8"; c.beginPath(); c.arc(cx, cy, 32, 0, 7); c.fill();
      const a = -Math.PI / 2 + v * Math.PI / 5;
      c.strokeStyle = "#8a2e2e"; c.lineWidth = 5; c.beginPath();
      c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 27, cy + Math.sin(a) * 27); c.stroke();
      text(c, String(v), cx, cy + 58, 24, "#ffe9b8", "center");
      buttons.push({ id: "dial" + i, x: cx - 44, y: cy - 44, w: 88, h: 110 });
    });
    c.fillStyle = "#2e6b3a"; rr(c, PANEL.x + 112, my + 150, 160, 36, 10); c.fill();
    text(c, "TRY DIALS \u2713", PANEL.x + PANEL.w / 2, my + 169, 19, "#eaffea", "center");
    buttons.push({ id: "dialTry", x: PANEL.x + 112, y: my + 150, w: 160, h: 36 });
  } else if (room.lock === "symbol") {
    text(c, "SYMBOL LOCK — tap in clue order", PANEL.x + PANEL.w / 2, my + 2, 19, room.accent, "center");
    text(c, "Progress: " + "\u25CF ".repeat(st.symProgress) + "\u25CB ".repeat(3 - st.symProgress), PANEL.x + PANEL.w / 2, my + 34, 20, "#cfe0ee", "center");
    SYMBOL_GLYPHS.forEach((glyph, i) => {
      const bx = PANEL.x + 36 + i * 84, by = my + 62;
      c.fillStyle = "#22314a"; rr(c, bx, by, 72, 84, 12); c.fill();
      c.strokeStyle = room.accent; c.lineWidth = 2; rr(c, bx, by, 72, 84, 12); c.stroke();
      text(c, glyph, bx + 36, by + 36, 40, "#ffe9b8", "center");
      text(c, ["SUN", "MOON", "STAR", "BOLT"][i], bx + 36, by + 68, 14, "#9fb4c8", "center");
      buttons.push({ id: "sym" + i, x: bx, y: by, w: 72, h: 84 });
    });
  } else {
    text(c, st.room === 11 ? "VAULT LAMPS — one per finished chain" : "SEQUENCE LAMPS — tap in clue order", PANEL.x + PANEL.w / 2, my + 2, 18, room.accent, "center");
    text(c, "Progress: " + "\u25CF ".repeat(st.seqProgress) + "\u25CB ".repeat((st.room === 11 ? 4 : 3) - st.seqProgress), PANEL.x + PANEL.w / 2, my + 34, 20, "#cfe0ee", "center");
    ["#ff6b6b", "#ffd93d", "#6bcbff", "#95e06c"].forEach((col, i) => {
      const cx = PANEL.x + 66 + i * 84, cy = my + 104;
      const glow = c.createRadialGradient(cx, cy, 4, cx, cy, 46);
      glow.addColorStop(0, col); glow.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = glow; c.beginPath(); c.arc(cx, cy, 46, 0, 7); c.fill();
      c.fillStyle = col; c.beginPath(); c.arc(cx, cy, 30, 0, 7); c.fill();
      text(c, String(i + 1), cx, cy, 24, "#10161d", "center");
      buttons.push({ id: "lamp" + i, x: cx - 38, y: cy - 38, w: 76, h: 76 });
    });
  }
  // room map dots
  text(c, "STATION MAP — click an unlocked room", px, PANEL.y + 374, 15, "#9fb4c8");
  ROOMS.forEach((r, i) => {
    const bx = px + i * 29, by = PANEL.y + 388;
    c.fillStyle = i === st.room ? room.accent : st.doorSolved[i] ? "#2e6b3a" : i <= st.unlocked ? "#22314a" : "#161e2c";
    rr(c, bx, by, 25, 28, 7); c.fill();
    text(c, String(i + 1), bx + 12, by + 15, 14, i === st.room ? "#10161d" : "#cfe0ee", "center");
    if (i <= st.unlocked) buttons.push({ id: "room" + i, x: bx, y: by, w: 25, h: 28 });
  });
  // message
  c.fillStyle = "rgba(255,207,107,0.12)"; rr(c, px - 6, PANEL.y + 424, PANEL.w - 28, 80, 10); c.fill();
  wrap(c, st.message, px + 6, PANEL.y + 442, PANEL.w - 52, 16, "#ffe9b8", 20);
}

function drawInventory(c, st, buttons) {
  c.fillStyle = "#101827"; rr(c, 24, 600, 1232, 104, 14); c.fill();
  c.strokeStyle = "#33465e"; c.lineWidth = 2; rr(c, 24, 600, 1232, 104, 14); c.stroke();
  text(c, `INVENTORY  ${st.inventory.length}/36`, 44, 620, 18, "#f4e8c8");
  text(c, st.selected ? "Selected: " + st.selected + "  (every object stays selectable)" : "Click an object to select it", 330, 620, 15, "#9fb4c8", "left", "400");
  // All 36 objects in two rows of 18, so cross-room tools never scroll away.
  st.inventory.forEach((item, i) => {
    const bx = 44 + (i % 18) * 66, by = 634 + Math.floor(i / 18) * 34;
    c.fillStyle = st.selected === item ? "#6b5322" : "#1d2a3f";
    rr(c, bx, by, 62, 30, 8); c.fill();
    c.strokeStyle = st.selected === item ? "#ffe28a" : "#3a4f6b"; c.lineWidth = 2;
    rr(c, bx, by, 62, 30, 8); c.stroke();
    const icon = /Key|Card|Winder|Pick|Lens|Pin|Wrench|Module/.test(item) ? "\uD83D\uDD11"
      : /Chart|Note|Letter|Sketch|Slip|Recording/.test(item) ? "\uD83D\uDCDC"
      : /Lamp|Prism|Mirror|Filter/.test(item) ? "\u2728" : "\u25C6";
    text(c, icon, bx + 12, by + 16, 13, "#ffe9b8", "center");
    const label = item.split(" ").map(w => w[0]).join("") + " " + item.split(" ").slice(-1)[0].slice(0, 6);
    text(c, label, bx + 38, by + 16, 10, "#e8eef5", "center");
    buttons.push({ id: "inv:" + item, x: bx, y: by, w: 62, h: 30 });
  });
  if (!st.inventory.length) text(c, "(empty — search the three props)", 44, 660, 17, "#7d92a8", "left", "400");
}

export function drawTitle(c, st, buttons, hasSave) {
  c.fillStyle = "#0a0e1a"; c.fillRect(0, 0, W, H);
  stars(c, 0, 0, W, 460, 42);
  const g = c.createLinearGradient(0, 380, 0, H);
  g.addColorStop(0, "rgba(20,28,58,0)"); g.addColorStop(1, "#141c3a");
  c.fillStyle = g; c.fillRect(0, 380, W, 340);
  c.fillStyle = "#f6ecd2"; c.beginPath(); c.arc(1090, 120, 46, 0, 7); c.fill();
  c.fillStyle = "#0a0e1a"; c.beginPath(); c.arc(1112, 106, 40, 0, 7); c.fill();
  // observatory silhouette
  c.fillStyle = "#131c30";
  c.fillRect(470, 430, 340, 190);
  c.beginPath(); c.arc(640, 430, 170, Math.PI, 0); c.fill();
  c.save(); c.translate(640, 400); c.rotate(-0.6); c.fillRect(-18, -190, 36, 200); c.restore();
  c.fillStyle = "#ffcf6b";
  for (const [wx, wy] of [[530, 500], [610, 540], [700, 500], [640, 470]]) c.fillRect(wx, wy, 26, 34);
  text(c, "THE OBSERVATORY BELOW", 640, 128, 64, "#f4e8c8", "center");
  text(c, "12 rooms \u00B7 60 puzzles \u00B7 24 locks \u00B7 36 objects \u00B7 4 chains \u00B7 3 endings", 640, 182, 24, "#ffcf6b", "center");
  wrap(c, "An abandoned mountain observatory. A signal that should not exist. Search every room, read the clue hidden in plain sight, open keypad, dial, symbol and sequence locks, and carry each tool to its door.", 340, 226, 600, 19, "#cfe0ee", 26);
  const diffs = [["story", "STORY — gentle hints"], ["normal", "NORMAL — scored"], ["expert", "EXPERT — 45:00 countdown"]];
  diffs.forEach(([id, label], i) => {
    const bx = 290 + i * 250, by = 640;
    c.fillStyle = st.difficulty === id ? "#6b5322" : "#1d2a3f"; rr(c, bx, by, 230, 46, 12); c.fill();
    c.strokeStyle = "#ffcf6b"; c.lineWidth = 2; rr(c, bx, by, 230, 46, 12); c.stroke();
    text(c, label, bx + 115, by + 24, 17, "#ffe9b8", "center");
    buttons.push({ id: "diff:" + id, x: bx, y: by, w: 230, h: 46 });
  });
  c.fillStyle = "#2e6b3a"; rr(c, 490, 548, 300, 62, 14); c.fill();
  text(c, "\u25B6  BEGIN THE ESCAPE", 640, 580, 26, "#eaffea", "center");
  buttons.push({ id: "begin", x: 490, y: 548, w: 300, h: 62 });
  if (hasSave) {
    c.fillStyle = "#22314a"; rr(c, 820, 548, 210, 62, 14); c.fill();
    text(c, "CONTINUE", 925, 580, 22, "#cfe0ee", "center");
    buttons.push({ id: "continue", x: 820, y: 548, w: 210, h: 62 });
  }
  text(c, "Mouse / touch / Tab + Enter \u00B7 H hint \u00B7 S save \u00B7 M mute", 640, 706, 16, "#7d92a8", "center", "400");
}

export function drawEnding(c, st, buttons) {
  c.fillStyle = "#0a0e1a"; c.fillRect(0, 0, W, H);
  stars(c, 0, 0, W, 500, 99);
  if (!st.ending) {
    text(c, "THE VAULT IS OPEN", 640, 150, 52, "#f4e8c8", "center");
    wrap(c, "The final recording plays once. The station asks what kind of listener you are. Choose — each choice is a different ending.", 340, 216, 600, 20, "#cfe0ee", 27);
    const choices = [
      ["transmit", "TRANSMIT EVERYTHING", "Send the whole recording to the valley below."],
      ["leave", "LEAVE WITH A PARTIAL SIGNAL", "Walk down the mountain before the snow returns."],
      ["keep", "KEEP THE FREQUENCY SECRET", "You understood it. That is enough. Seal the vault."],
    ];
    choices.forEach(([id, label, sub], i) => {
      const by = 300 + i * 104;
      c.fillStyle = "#1d2a3f"; rr(c, 340, by, 600, 86, 14); c.fill();
      c.strokeStyle = "#ffcf6b"; c.lineWidth = 2; rr(c, 340, by, 600, 86, 14); c.stroke();
      text(c, label, 640, by + 30, 25, "#ffe9b8", "center");
      text(c, sub, 640, by + 60, 17, "#9fb4c8", "center", "400");
      buttons.push({ id: "end:" + id, x: 340, y: by, w: 600, h: 86 });
    });
  } else {
    const titles = { transmit: "ENDING 1/3 — FULL TRANSMISSION", leave: "ENDING 2/3 — PARTIAL SIGNAL", keep: "ENDING 3/3 — THE OBSERVATORY BELOW" };
    const bodies = {
      transmit: "Every radio in the valley wakes at once. By dawn, the mountain is famous and the signal, understood at last, finally stops.",
      leave: "You reach the treeline as snow covers your tracks. Some nights, a frequency you almost know hums behind the weather.",
      keep: "You seal the vault and leave the station exactly as quiet as you found it. The last frequency keeps its listener.",
    };
    text(c, titles[st.ending], 640, 190, 42, "#f4e8c8", "center");
    wrap(c, bodies[st.ending], 340, 262, 600, 21, "#cfe0ee", 29);
    const mm = String(Math.floor(st.time / 60)).padStart(2, "0"), ss = String(Math.floor(st.time % 60)).padStart(2, "0");
    text(c, `Score ${st.score} \u00B7 Time ${mm}:${ss} \u00B7 Puzzles ${st.solved}/${TOTAL_PUZZLES} \u00B7 Objects ${st.inventory.length}/36 \u00B7 Hints ${st.hints}`, 640, 380, 23, "#ffcf6b", "center");
    text(c, "12 rooms escaped \u00B7 24 locks opened \u00B7 4 chains understood", 640, 424, 19, "#9fb4c8", "center", "400");
    c.fillStyle = "#2e6b3a"; rr(c, 490, 500, 300, 60, 14); c.fill();
    text(c, "PLAY AGAIN (R)", 640, 531, 24, "#eaffea", "center");
    buttons.push({ id: "again", x: 490, y: 500, w: 300, h: 60 });
  }
}
