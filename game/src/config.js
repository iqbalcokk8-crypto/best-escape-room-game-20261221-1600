// config.js — canvas layout shared by render and input.
export const W = 1280, H = 720;
export const SCENE = { x: 24, y: 76, w: 832, h: 512 };
export const PANEL = { x: 872, y: 76, w: 384, h: 512 };
export const PROP_X = [70, 300, 530];
export const PROP_Y = 330, PROP_W = 190, PROP_H = 210;
export const DOOR = { x: 742, y: 210, w: 92, h: 330 };
export const DIFFICULTIES = {
  story:  { label: "STORY",  hintCost: 0,   wrongCost: 0,  timeLimit: 0 },
  normal: { label: "NORMAL", hintCost: 50,  wrongCost: 10, timeLimit: 0 },
  expert: { label: "EXPERT", hintCost: 150, wrongCost: 30, timeLimit: 2700 },
};
