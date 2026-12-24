// Keyboard, mouse and touch: one small object the loop reads each fixed step.
import { VIEW } from './config.js';

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let mouseAim = null;
  let clicked = false;
  let touchMove = null;

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseAim = {
      x: ((e.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((e.clientY - rect.top) / rect.height) * VIEW.height,
    };
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') {
      touchMove = { id: e.pointerId, startX: e.clientX, startY: e.clientY, x: 0, y: 0 };
    } else clicked = true;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (touchMove && e.pointerId === touchMove.id) {
      const dx = e.clientX - touchMove.startX;
      const dy = e.clientY - touchMove.startY;
      const mag = Math.hypot(dx, dy);
      touchMove.x = mag > 14 ? dx / Math.max(mag, 60) : 0;
      touchMove.y = mag > 14 ? dy / Math.max(mag, 60) : 0;
    }
  });
  const endTouch = (e) => { if (touchMove && e.pointerId === touchMove.id) touchMove = null; };
  canvas.addEventListener('pointerup', endTouch);
  canvas.addEventListener('pointercancel', endTouch);

  return {
    direction() {
      let x = 0; let y = 0;
      if (keys.has('a') || keys.has('arrowleft')) x -= 1;
      if (keys.has('d') || keys.has('arrowright')) x += 1;
      if (keys.has('w') || keys.has('arrowup')) y -= 1;
      if (keys.has('s') || keys.has('arrowdown')) y += 1;
      if (touchMove && (touchMove.x || touchMove.y)) { x = touchMove.x; y = touchMove.y; }
      return { x, y, sprint: keys.has('shift') };
    },
    takePressed() {
      const out = new Set(pressed);
      pressed.clear();
      if (clicked) { out.add('click'); clicked = false; }
      return out;
    },
    aimAngle() {
      if (!mouseAim) return null;
      return Math.atan2(mouseAim.y - VIEW.height / 2, mouseAim.x - VIEW.width / 2);
    },
  };
}
