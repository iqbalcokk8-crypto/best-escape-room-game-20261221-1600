// main.js — game state, puzzle logic, input (mouse, touch, keyboard),
// hints, timer, score, save/load, difficulty, endings, screenshot staging.
import { W, H, DIFFICULTIES } from "./config.js";
import { ROOMS, SYMBOLS, CHAINS, chainComponent, finalSequence } from "./rooms.js";
import { drawGame, drawTitle, drawEnding } from "./render.js";
import { sfx, toggleMute } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const SAVE_KEY = "last-frequency-save-v1";

function freshState() {
  return {
    screen: "title", room: 0, unlocked: 0, difficulty: "normal",
    searched: ROOMS.map(() => []), mechSolved: ROOMS.map(() => false),
    doorSolved: ROOMS.map(() => false), inventory: [], selected: null,
    entry: "", dial: [0, 0, 0], symProgress: 0, seqProgress: 0,
    score: 0, time: 0, hints: 0, hintLevel: 0, solved: 0, focus: -1,
    message: "Search the three props. One holds a tool, one a clue, one a keepsake.",
    ending: null, muted: false, startedAt: 0,
  };
}
let st = freshState();
let buttons = [];
const params = new URLSearchParams(location.search);

function say(msg) { st.message = msg; statusEl.textContent = msg; }
function room() { return ROOMS[st.room]; }
function addScore(n) { st.score = Math.max(0, st.score + n); }
function wrong(msg) {
  sfx.wrong(); addScore(-DIFFICULTIES[st.difficulty].wrongCost);
  if (st.difficulty === "expert") st.time += 30;
  say(msg);
}
function resetMechanism() { st.entry = ""; st.dial = [0, 0, 0]; st.symProgress = 0; st.seqProgress = 0; st.hintLevel = 0; }

function searchProp(i) {
  const r = room();
  if (st.searched[st.room].includes(i)) { say(`The ${r.props[i]} has given up its secret already.`); sfx.click(); return; }
  st.searched[st.room].push(i); st.solved++; addScore(40); sfx.pickup();
  const item = r.items[i];
  if (!st.inventory.includes(item)) st.inventory.push(item);
  if (i === 0) { st.selected = item; say(`Found the ${item}. It fits this room's door lock — select it, open the ${r.lock} lock, then use the door.`); }
  else if (i === 1) say(`Clue found — ${r.clue} (kept as the ${item})`);
  else say(`Found the ${item}. A keepsake of ${r.name}; the station remembers.`);
}
function specialGate() {
  const sp = room().special;
  if (!sp || st.selected === sp.item) return true;
  wrong(sp.why + (st.inventory.includes(sp.item) ? "" : " (You have not found it yet — it waits in an earlier room.)"));
  return false;
}
function solveMechanism() {
  if (st.mechSolved[st.room]) return;
  st.mechSolved[st.room] = true; st.solved++; addScore(150); sfx.unlock();
  say(`${room().lock.toUpperCase()} lock open. Now select the ${room().items[0]} and click the door.`);
}
function tryKeypad() {
  if (!specialGate()) return;
  if (st.entry === room().code) solveMechanism();
  else { wrong(`The keypad rejects ${st.entry || "nothing"}. The clue is hidden in plain sight — search the middle prop.`); st.entry = ""; }
}
function tryDial() {
  if (!specialGate()) return;
  if (st.dial.join("") === room().code) solveMechanism();
  else wrong(`The dials grind and refuse (${st.dial.join("-")}). Re-read the clue.`);
}
function tapSymbol(i) {
  if (!specialGate()) return;
  const want = +room().code[st.symProgress] % 4;
  if (i === want) {
    st.symProgress++; sfx.click();
    if (st.symProgress >= 3) solveMechanism();
    else say(`${SYMBOLS[i]} clicks into place. ${3 - st.symProgress} more.`);
  } else { st.symProgress = 0; wrong(`Wrong symbol — the lock resets. The clue names the order.`); }
}
function lampSequence() {
  // The Vault has no static code: its four lamps are the four chain
  // components, in chain order, earned by finishing each chain's rooms.
  return st.room === ROOMS.length - 1 ? finalSequence() : room().code.split("").map(Number);
}
function chainComplete(chain) {
  return ROOMS.every((r, i) => i === ROOMS.length - 1 || r.chain !== chain || st.doorSolved[i]);
}
function tapLamp(i) {
  if (!specialGate()) return;
  const seq = lampSequence();
  if (st.room === ROOMS.length - 1 && ![0, 1, 2, 3].every(chainComplete)) {
    wrong("The Vault is silent: a chain is unfinished, so its component is missing.");
    return;
  }
  const want = seq[st.seqProgress];
  if (i === want) {
    st.seqProgress++; sfx.click();
    if (st.seqProgress >= seq.length) solveMechanism();
    else say(`Lamp ${i + 1} holds its light. ${seq.length - st.seqProgress} more.`);
  } else { st.seqProgress = 0; wrong(st.room === ROOMS.length - 1
    ? "The lamps go dark. Each lamp is one chain's component, in chain order."
    : "The lamps go dark and reset. The clue gives the order."); }
}
function useDoor() {
  const r = room();
  if (st.doorSolved[st.room]) { advance(); return; }
  if (!st.mechSolved[st.room]) { wrong(`The door is held by the ${r.lock} lock first. Two locks, in order.`); return; }
  if (!st.inventory.includes(r.items[0])) { wrong(`The door wants the ${r.items[0]}. Search this room's props.`); return; }
  if (st.selected !== r.items[0]) { st.selected = r.items[0]; say(`You raise the ${r.items[0]}. Click the door again to turn it.`); sfx.click(); return; }
  st.doorSolved[st.room] = true; st.solved++; addScore(200); sfx.door();
  if (st.room === ROOMS.length - 1) { st.screen = "ending"; sfx.win(); return; }
  st.unlocked = Math.max(st.unlocked, st.room + 1);
  if (chainComplete(r.chain)) {
    say(`Chain complete — ${CHAINS[r.chain]} yields Vault component lamp ${chainComponent(r.chain) + 1}. Click the open door.`);
    return;
  }
  say(`The ${r.items[0]} turns. ${ROOMS[st.room + 1].name} waits beyond. Click the open door.`);
}
function advance() {
  if (st.room < ROOMS.length - 1) {
    st.room++; resetMechanism(); sfx.door();
    say(`${room().name}. ${room().story}`);
  }
}
function hint() {
  const r = room(); st.hints++; addScore(-DIFFICULTIES[st.difficulty].hintCost); st.hintLevel++;
  const lvl = Math.min(3, st.hintLevel);
  if (lvl === 1) say(`Hint 1/3: look closer at the ${r.props[1]} — this room hides its clue in plain sight.`);
  else if (lvl === 2) say(`Hint 2/3: the ${r.props[1]} clue drives the ${r.lock} lock; the ${r.items[0]} then opens the door.${r.special ? " One object must be selected first: " + r.special.item + "." : ""}`);
  else say(`Hint 3/3: ${r.clue} Enter that on the ${r.lock} lock, select the ${r.items[0]}, click the door.`);
  sfx.click();
}
function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...st, screen: "game" }));
    say("Saved. The station will remember where you stood (S).");
  } catch { say("Save is unavailable in this browser."); }
}
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!Array.isArray(data.searched) || data.searched.length !== ROOMS.length) return false;
    st = { ...freshState(), ...data, screen: "game" };
    say(`Welcome back to ${room().name}.`);
    return true;
  } catch { return false; }
}
function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; } }

function activate(id) {
  if (id.startsWith("diff:")) { st.difficulty = id.slice(5); sfx.click(); return; }
  if (id === "begin") { const d = st.difficulty; st = freshState(); st.difficulty = d; st.screen = "game"; st.startedAt = performance.now(); say(st.message); sfx.door(); return; }
  if (id === "continue") { load(); return; }
  if (id === "again") { const d = st.difficulty; st = freshState(); st.difficulty = d; st.screen = "title"; return; }
  if (id.startsWith("end:")) { st.ending = id.slice(4); addScore(500); sfx.win(); return; }
  if (st.screen !== "game") return;
  if (id.startsWith("prop")) searchProp(+id.slice(4));
  else if (id === "door") useDoor();
  else if (id.startsWith("key")) {
    const k = id.slice(3);
    if (k === "C") st.entry = "";
    else if (k === "\u2713") tryKeypad();
    else if (st.entry.length < 3) { st.entry += k; sfx.click(); if (st.entry.length === 3) tryKeypad(); }
  }
  else if (id.startsWith("dial") && id !== "dialTry") { const i = +id.slice(4); st.dial[i] = (st.dial[i] + 1) % 10; sfx.click(); }
  else if (id === "dialTry") tryDial();
  else if (id.startsWith("sym")) tapSymbol(+id.slice(3));
  else if (id.startsWith("lamp")) tapLamp(+id.slice(4));
  else if (id.startsWith("room")) { const i = +id.slice(4); if (i <= st.unlocked) { st.room = i; resetMechanism(); say(`${room().name}. ${room().story}`); sfx.click(); } }
  else if (id.startsWith("inv:")) { st.selected = id.slice(4); say(`Selected the ${st.selected}.`); sfx.click(); }
}

function toGameCoords(e) {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * W / rect.width;
  const y = (e.clientY - rect.top) * H / rect.height;
  return { x, y };
}
canvas.addEventListener("pointerdown", (e) => {
  const { x, y } = toGameCoords(e);
  const hit = [...buttons].reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (hit) activate(hit.id);
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Tab") {
    e.preventDefault();
    st.focus = (st.focus + 1) % 4;
    say(["First prop", "Clue prop", "Third prop", "Door lock"][st.focus] + " focused — Enter to use.");
    return;
  }
  if (st.screen === "title" && (e.key === "Enter" || e.key === " ")) { activate("begin"); return; }
  if (st.screen === "ending" && st.ending && (e.key === "r" || e.key === "R")) { activate("again"); return; }
  if (st.screen !== "game") return;
  if (e.key === "Enter" && st.focus >= 0) activate(st.focus === 3 ? "door" : "prop" + st.focus);
  else if (/^[0-9]$/.test(e.key) && room().lock === "keypad" && !st.mechSolved[st.room]) activate("key" + e.key);
  else if (e.key === "h" || e.key === "H") hint();
  else if (e.key === "s" || e.key === "S") save();
  else if (e.key === "m" || e.key === "M") { st.muted = toggleMute(); say(st.muted ? "Sound off." : "Sound on."); }
  else if (e.key.startsWith("Arrow")) {
    e.preventDefault();
    st.focus = Math.max(0, Math.min(3, (st.focus < 0 ? 0 : st.focus) + (e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0)));
  }
});

// Screenshot staging: deterministic mid-game states, real game rendering.
function stageShot(name) {
  st = freshState(); st.screen = "game"; st.difficulty = "normal";
  const gotoRoom = (idx, searchedCount, mech) => {
    st.room = idx; st.unlocked = idx;
    for (let i = 0; i < idx; i++) {
      st.searched[i] = [0, 1, 2]; st.mechSolved[i] = true; st.doorSolved[i] = true;
      st.inventory.push(...ROOMS[i].items);
    }
    st.searched[idx] = [0, 1, 2].slice(0, searchedCount);
    st.inventory.push(...ROOMS[idx].items.slice(0, searchedCount));
    st.selected = ROOMS[idx].items[0];
    st.mechSolved[idx] = !!mech;
    st.solved = idx * 5 + searchedCount + (mech ? 1 : 0);
    st.score = 400 + idx * 390; st.time = 240 + idx * 310; st.hints = 1;
  };
  if (name === "cover") { gotoRoom(1, 3, false); st.dial = [2, 7, 0]; say("Clue found — the missing index card is filed under 2 - 7 - 1. Turn the dials."); }
  else if (name === "greenhouse") { gotoRoom(2, 3, false); st.symProgress = 1; st.selected = "Glass Prism"; say("Through the Glass Prism the blooms order themselves: MOON, SUN, STAR."); }
  else if (name === "observatory") { gotoRoom(8, 3, true); say("DIAL lock open. Select the Spectral Lens and click the door."); }
  else if (name === "vault") { gotoRoom(11, 3, true); st.doorSolved[11] = true; st.solved = 60; st.score = 6140; say("ENDING — FULL TRANSMISSION. All 60 puzzles solved, 24 locks open, the valley hears the signal."); }
  else if (name === "ending") { gotoRoom(11, 3, true); st.doorSolved[11] = true; st.solved = 60; st.screen = "ending"; }
  else { st.screen = "title"; }
  window.__shotReady = true;
}
if (params.has("shot")) stageShot(params.get("shot"));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (st.screen === "game" && !params.has("shot")) {
    st.time += dt;
    const limit = DIFFICULTIES[st.difficulty].timeLimit;
    if (limit && st.time > limit) { st.time = limit; say("Expert countdown spent — the snow wins this time. Press R on the ending screen, or keep exploring in Story."); st.difficulty = "story"; }
  }
  buttons = [];
  if (st.screen === "title") drawTitle(ctx, st, buttons, hasSave());
  else if (st.screen === "ending") drawEnding(ctx, st, buttons);
  else drawGame(ctx, st, buttons);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__frequency = { get state() { return st; }, ROOMS, CHAINS, chainComponent, finalSequence, activate, searchProp, useDoor, hint };
window.__shotReady = true;
