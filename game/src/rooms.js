// rooms.js — the twelve rooms of the mountain observatory, four puzzle chains.
// Every room: 3 searchable props (tool, clue, keepsake), 1 mechanism lock,
// 1 door lock that needs the tool. 12 rooms x 5 puzzles = 60 puzzles,
// 24 locks, 36 inventory objects, 3 endings.
export const CHAINS = [
  "The Missing Index", "The Living Spectrum",
  "The Broken Signal", "The Silent Sky",
];
export const SYMBOLS = ["SUN", "MOON", "STAR", "BOLT"];
export const SYMBOL_GLYPHS = ["\u2600", "\u263E", "\u2605", "\u26A1"];

export const ROOMS = [
  { name: "Entry Hall", chain: 0, lock: "keypad", code: "314",
    wall: "#1d3550", accent: "#e8a33d", kind: ["rack", "chart", "chest"],
    props: ["Coat Rack", "Star Chart", "Travel Chest"],
    items: ["Brass Key", "Torn Star Chart", "Wooden Token"],
    story: "Snow seals the mountain door. The station log ends mid-sentence.",
    clue: "Chart margin, in pencil: the coat hooks count 3 - 1 - 4." },
  { name: "The Archive", chain: 0, lock: "dial", code: "271",
    wall: "#24382e", accent: "#d9c27a", kind: ["shelf", "desk", "cabinet"],
    props: ["Index Shelves", "Reading Desk", "Card Cabinet"],
    items: ["Archive Card", "Cipher Slip", "Silver Plate"],
    story: "Forty years of signal logs, one drawer deliberately emptied.",
    clue: "The missing index card is filed under 2 - 7 - 1." },
  { name: "Greenhouse", chain: 1, lock: "symbol", code: "102",
    wall: "#173d2a", accent: "#7fd08a", kind: ["plant", "plant", "tank"],
    props: ["Night Blooms", "Sun Bench", "Rain Tank"],
    items: ["Glass Prism", "Pressed Fern", "Copper Wire"],
    story: "Plants lean toward a light that is not the sun.", special: { item: "Glass Prism", why: "Hold the Glass Prism to the light: only its spectrum orders the blooms." },
    clue: "Blooms open in order: MOON, SUN, STAR." },
  { name: "Machine Room", chain: 2, lock: "sequence", code: "031",
    wall: "#3a2a1e", accent: "#e07b39", kind: ["gear", "furnace", "cabinet"],
    props: ["Drive Gears", "Cold Furnace", "Fuse Cabinet"],
    items: ["Gear Handle", "Soot Sketch", "Fuse"],
    story: "The generator was stopped by hand, gently, like a held breath.",
    clue: "Pressure lamps were lit in order: 1st, 4th, 2nd." },
  { name: "Darkroom", chain: 1, lock: "keypad", code: "608",
    wall: "#2c1e3e", accent: "#b18cff", kind: ["tank", "chart", "shelf"],
    props: ["Developing Trays", "Hanging Negatives", "Chemical Shelf"],
    items: ["UV Lamp", "Film Negative", "Red Filter"],
    story: "Photographs of a sky with one star too many.", special: { item: "UV Lamp", why: "The negative is blank in ordinary light. Select the UV Lamp first." },
    clue: "A negative, held to violet light, reads 6 - 0 - 8." },
  { name: "Signal Lab", chain: 2, lock: "dial", code: "884",
    wall: "#16303c", accent: "#57c7d4", kind: ["radio", "desk", "shelf"],
    props: ["Receiver Bank", "Waveform Desk", "Coil Shelf"],
    items: ["Signal Coil", "Frequency Card", "Tuning Fork"],
    story: "The receiver still hums at a frequency nobody assigned.",
    clue: "The waveform peaks repeat at 8 - 8 - 4." },
  { name: "Library of Hours", chain: 0, lock: "symbol", code: "320",
    wall: "#33241c", accent: "#e3b505", kind: ["shelf", "clock", "desk"],
    props: ["Clock Shelves", "Pendulum Clock", "Margin Desk"],
    items: ["Clock Winder", "Margin Note", "Blue Filter"],
    story: "Every clock stopped at a different minute of the same night.",
    clue: "Stopped hands point: BOLT, STAR, SUN." },
  { name: "Ice Cellar", chain: 1, lock: "sequence", code: "213",
    wall: "#1b3348", accent: "#9fd8ef", kind: ["barrel", "tank", "chest"],
    props: ["Ice Barrels", "Brine Tank", "Frozen Chest"],
    items: ["Ice Pick", "Frozen Letter", "Small Mirror"],
    story: "Something was frozen here on purpose, to be read later.",
    clue: "Drips fall in order: 3rd, 2nd, 4th barrel." },
  { name: "Observatory", chain: 3, lock: "dial", code: "517",
    wall: "#141c3a", accent: "#f2d492", kind: ["telescope", "chart", "desk"],
    props: ["Great Telescope", "Sky Dome Chart", "Lens Desk"],
    items: ["Spectral Lens", "Observatory Note", "Lens Cap"],
    story: "The telescope is aimed below the horizon, at the mountain itself.",
    clue: "Declination wheels rest at 5 - 1 - 7." },
  { name: "Clock Tower", chain: 3, lock: "keypad", code: "902",
    wall: "#2e2a20", accent: "#d4a017", kind: ["gear", "clock", "rack"],
    props: ["Tower Gears", "Bell Frame", "Rope Rack"],
    items: ["Bell Clapper Pin", "Tower Sketch", "Magnetic Strip"],
    story: "The bell was muffled with a coat, so the valley would not hear.", special: { item: "Observatory Note", why: "The rope knots mean nothing without the Observatory Note. Select it." },
    clue: "Rope knots, top to bottom: 9 - 0 - 2." },
  { name: "Antenna Roof", chain: 2, lock: "symbol", code: "213",
    wall: "#10283e", accent: "#ffcf6b", kind: ["antenna", "cabinet", "chest"],
    props: ["Antenna Mast", "Weather Cabinet", "Tool Chest"],
    items: ["Calibration Wrench", "Storm Chart", "Radio Dial"],
    story: "Wind writes the signal into the guy-wires, over and over.", special: { item: "Frequency Card", why: "The vanes answer the Signal Lab frequency. Select the Frequency Card." },
    clue: "Vanes settle in order: STAR, MOON, BOLT." },
  { name: "Transmission Vault", chain: 3, lock: "sequence", code: "120",
    wall: "#241430", accent: "#ff9e5e", kind: ["radio", "console", "cabinet"],
    props: ["Master Console", "Harmonic Panel", "Sealed Cabinet"],
    items: ["Master Module", "Final Recording", "Station Seal"],
    story: "The last frequency waits for someone who understood the station.", special: { item: "Master Module", why: "The harmonic lock needs the Master Module seated. Select it." },
    clue: "Four chains answer in order: 2nd, 3rd, 1st lamp." },
];
// Each chain yields one component of the final Vault sequence: the weighted
// digit sum (d1 + 2*d2 + 3*d3) of its three room codes, mod 4 (lamp 0-3).
// The Vault answer is computed from the four chains, never stored static.
export function chainComponent(chain) {
  return ROOMS.filter((r, i) => i < ROOMS.length - 1 && r.chain === chain) // Vault never feeds its own answer
    .reduce((sum, r) => sum + (+r.code[0]) + 2 * (+r.code[1]) + 3 * (+r.code[2]), 0) % 4;
}
export function finalSequence() {
  return [0, 1, 2, 3].map(chainComponent);
}
export const TOTAL_PUZZLES = ROOMS.length * 5;
export const TOTAL_LOCKS = ROOMS.length * 2;
export const TOTAL_OBJECTS = ROOMS.length * 3;
