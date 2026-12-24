// Embervale tuning: one logical 1280x720 view onto a 4800x3600 world of nine districts.

export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 4800, height: 3600, districtW: 1600, districtH: 1200 };
export const STEP = 1 / 60;
export const DAY_SECONDS = 480; // a full day-night cycle in eight minutes of play

export const PLAYER = {
  walkSpeed: 235, sprintSpeed: 355, radius: 16,
  maxHp: 100, maxStamina: 100, swingSeconds: 0.34, swingRange: 86,
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const INK = {
  panel: 'rgba(16,18,30,0.82)', panelEdge: 'rgba(255,196,110,0.55)',
  text: '#fff6e3', muted: '#cfd6e8', gold: '#ffc46e', ember: '#ff9a3d',
  hp: '#ff6b6b', stamina: '#7ee2a0', route: '#ffd166', routeDead: 'rgba(245,248,255,0.6)',
};

export const SAVE_KEY = 'embervale.save.v1';
export const START = { x: 2400, y: 1960 }; // Ember Meadow crossroads, beside the first great lantern
