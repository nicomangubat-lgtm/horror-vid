// Hotel painters (Canvas2D, deterministic). Same flat-with-dark-seams style as paint.js.
import { rng } from './paint.js';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
const SERIF = 'Georgia, "DejaVu Serif", "Liberation Serif", serif';
const SANS = '"DejaVu Sans", "Liberation Sans", Arial, sans-serif';
const HAND = '"Comic Sans MS", "Chalkboard SE", "DejaVu Sans", cursive';

export function wallpaper(seed = 1, hue = 18, sat = 26, lig = 34) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = hsl(hue, sat, lig); g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = hsl(hue, sat - 6, lig - 7, 0.9); g.fillRect(i * 64 + 22, 0, 20, 512); }
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const x = i * 64 + 32, y = j * 64 + (i % 2 ? 32 : 0) + 16; g.fillStyle = hsl(hue + 12, sat + 8, lig + 14, 0.8);
    g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 7, y); g.lineTo(x, y + 10); g.lineTo(x - 7, y); g.closePath(); g.fill();
  }
  for (let k = 0; k < 14; k++) { // water stains
    const x = r() * 512, y = r() * 512, rad = 20 + r() * 60, gr = g.createRadialGradient(x, y, 2, x, y, rad);
    gr.addColorStop(0, hsl(hue + 6, 30, lig - 14, 0.32)); gr.addColorStop(1, hsl(hue, 20, lig - 8, 0)); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.fillStyle = 'rgba(25,14,10,.9)'; g.fillRect(0, 0, 3, 512);
  return c;
}
export function carpet(seed = 2) { // red runner with gold border, tiles along the long axis
  const [c, g] = cv(256, 512), r = rng(seed);
  g.fillStyle = '#6b1f27'; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#c8a24a'; g.fillRect(14, 0, 8, 512); g.fillRect(234, 0, 8, 512);
  g.fillStyle = '#2a0f13'; g.fillRect(26, 0, 4, 512); g.fillRect(226, 0, 4, 512);
  for (let j = 0; j < 4; j++) { const y = j * 128 + 64; g.fillStyle = '#8f3037'; g.beginPath(); g.moveTo(128, y - 54); g.lineTo(186, y); g.lineTo(128, y + 54); g.lineTo(70, y); g.closePath(); g.fill();
    g.strokeStyle = '#c8a24a'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#3a141a'; g.beginPath(); g.arc(128, y, 14, 0, 7); g.fill(); }
  for (let k = 0; k < 600; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.16})`; g.fillRect(r() * 256, r() * 512, 2, 2); }
  return c;
}
export function rug(seed = 3) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#4b2a2a'; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#b79552'; g.fillRect(18, 18, 476, 476); g.fillStyle = '#5d2d2f'; g.fillRect(34, 34, 444, 444);
  g.fillStyle = '#2b4a52'; g.beginPath(); g.moveTo(256, 80); g.lineTo(432, 256); g.lineTo(256, 432); g.lineTo(80, 256); g.closePath(); g.fill();
  g.strokeStyle = '#b79552'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#8a3c3c'; g.beginPath(); g.arc(256, 256, 58, 0, 7); g.fill(); g.stroke();
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.15})`; g.fillRect(r() * 512, r() * 512, 3, 3); }
  return c;
}
export function curtain(seed = 4, hue = 350) {
  const [c, g] = cv(256, 256), r = rng(seed);
  for (let i = 0; i < 8; i++) { const gr = g.createLinearGradient(i * 32, 0, i * 32 + 32, 0); gr.addColorStop(0, hsl(hue, 38, 26)); gr.addColorStop(0.5, hsl(hue, 40, 40)); gr.addColorStop(1, hsl(hue, 38, 22)); g.fillStyle = gr; g.fillRect(i * 32, 0, 32, 256); }
  for (let k = 0; k < 200; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.1})`; g.fillRect(r() * 256, r() * 256, 1, 8); }
  return c;
}
export function siding(seed = 5, hue = 95, sat = 10, lig = 36) { // weathered clapboard
  const [c, g] = cv(512, 512), r = rng(seed), n = 16, h = 512 / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = hsl(hue + r() * 8, sat, lig + r() * 6); g.fillRect(0, i * h, 512, h);
    g.fillStyle = 'rgba(10,12,10,.85)'; g.fillRect(0, i * h + h - 3, 512, 3); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(0, i * h + 1, 512, 3);
    for (let k = 0; k < 6; k++) { g.fillStyle = hsl(40, 10, 60, 0.5); g.beginPath(); g.ellipse(r() * 512, i * h + r() * h, 6 + r() * 20, 2 + r() * 3, 0, 0, 7); g.fill(); }
  }
  for (let k = 0; k < 30; k++) { const x = r() * 512, y = r() * 512; g.fillStyle = 'rgba(30,24,18,.25)'; g.fillRect(x, y, 2 + r() * 3, 20 + r() * 50); }
  return c;
}
export function asphalt(seed = 6) { // wet road; centre dashes repeat along x (texture u)
  const [c, g] = cv(512, 128), r = rng(seed);
  g.fillStyle = '#23262b'; g.fillRect(0, 0, 512, 128);
  for (let k = 0; k < 700; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.07})`; g.fillRect(r() * 512, r() * 128, 2 + r() * 3, 2); }
  g.fillStyle = '#9a8f55'; g.fillRect(40, 60, 170, 8); g.fillRect(296, 60, 170, 8);
  g.fillStyle = 'rgba(210,225,255,.07)'; for (let k = 0; k < 6; k++) g.fillRect(r() * 512, r() * 128, 60 + r() * 90, 5); // puddle sheen
  g.fillStyle = 'rgba(0,0,0,.9)'; g.fillRect(0, 0, 512, 3); g.fillRect(0, 125, 512, 3);
  return c;
}
export function groundWet(seed = 7) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#243229'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 500; k++) { g.fillStyle = hsl(110 + r() * 30, 20, 14 + r() * 12, 0.7); g.fillRect(r() * 256, r() * 256, 2, 4 + r() * 6); }
  return c;
}
export function signBoard() { // hanging sign, both sides identical
  const [c, g] = cv(512, 192);
  g.fillStyle = '#4b2f1e'; g.fillRect(0, 0, 512, 192);
  g.strokeStyle = '#c9b27a'; g.lineWidth = 8; g.strokeRect(14, 14, 484, 164);
  g.fillStyle = '#e8dcc0'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `bold 78px ${SERIF}`; g.fillText('ALDER HOTEL', 256, 82);
  g.font = `italic 30px ${SERIF}`; g.fillText('Rooms · Meals · Rest', 256, 144);
  for (let k = 0; k < 90; k++) { g.fillStyle = 'rgba(20,10,6,.35)'; g.fillRect(Math.random() * 0 + (k * 97) % 512, (k * 53) % 192, 3, 2); }
  return c;
}
export function neon(on = 1) { // VACANCY neon in a window
  const [c, g] = cv(256, 96);
  g.fillStyle = '#10080c'; g.fillRect(0, 0, 256, 96);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold 52px ${SANS}`;
  g.fillStyle = on ? '#ff5a78' : '#3a1820'; g.shadowColor = on ? '#ff2a58' : 'transparent'; g.shadowBlur = on ? 18 : 0; g.fillText('VACANCY', 128, 50);
  g.strokeStyle = on ? '#ff9ab0' : '#2a1218'; g.lineWidth = 2; g.strokeRect(10, 10, 236, 76);
  return c;
}
export function clockFace(seed = 8) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#6a4a2a'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.fillStyle = '#efe6cf'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill();
  g.strokeStyle = '#1c1612'; g.lineWidth = 6;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, l = i % 3 === 0 ? 22 : 12; g.lineWidth = i % 3 === 0 ? 8 : 4; g.beginPath(); g.moveTo(128 + Math.sin(a) * (104 - l), 128 - Math.cos(a) * (104 - l)); g.lineTo(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104); g.stroke(); }
  for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(90,60,30,${r() * 0.2})`; g.beginPath(); g.arc(r() * 256, r() * 256, 2 + r() * 6, 0, 7); g.fill(); }
  return c;
}
/** guest book spread (two pages in one canvas). mode: 'blank' | 'crossed'. strike 0..1 progress of the crossing-out. wet: last line pen ink */
export function drawLedger(c, { mode = 'blank', strike = 1, wet = 0, sign = 0, seed = 9 } = {}) {
  const g = c.getContext('2d'), r = rng(seed), W = c.width, H = c.height;
  g.fillStyle = '#e9dfc4'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(120,90,50,.08)'; for (let k = 0; k < 250; k++) g.fillRect(r() * W, r() * H, 3, 3);
  g.fillStyle = 'rgba(60,40,20,.55)'; g.fillRect(W / 2 - 3, 0, 6, H); // spine
  const rows = 12, top = 150, gap = (H - top - 40) / rows;
  g.fillStyle = '#3a2a1c'; g.font = `bold 30px ${SERIF}`; g.textAlign = 'left'; g.textBaseline = 'middle';
  for (const x0 of [30, W / 2 + 30]) { g.fillText('NAME', x0, 100); g.fillText('ROOM', x0 + W / 2 - 170, 100); g.fillText('', x0, 100);
    g.fillStyle = '#6a5640'; g.fillRect(x0, 124, W / 2 - 60, 3); g.fillStyle = '#3a2a1c'; }
  const left = W / 2 - 60, lastIdx = rows - 1;
  for (let side = 0; side < 2; side++) for (let i = 0; i < rows; i++) {
    const x0 = 30 + side * W / 2, y = top + i * gap + gap / 2, idx = side * rows + i;
    g.strokeStyle = 'rgba(80,60,40,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y + gap / 2); g.lineTo(x0 + left, y + gap / 2); g.stroke();
    if (mode === 'crossed') {
      const total = rows * 2 - 1; if (idx >= total) continue; // the very last line stays empty
      g.strokeStyle = '#1d2a55'; g.lineWidth = 3; g.beginPath(); let px = x0 + 4;
      for (let k = 0; k < 9; k++) { const w = 14 + r() * 34; g.moveTo(px, y + Math.sin(k) * 3); g.lineTo(px + w, y - 4 + r() * 8); px += w + 7; if (px > x0 + left - 120) break; }
      g.stroke(); g.fillStyle = '#1d2a55'; g.font = `24px ${HAND}`; g.fillText(String(100 + ((idx * 37) % 400)), x0 + left - 100, y);
      const k = Math.max(0, Math.min(1, strike * total - idx)); // sequential strike-through
      if (k > 0) { g.strokeStyle = '#7a1018'; g.lineWidth = 5; g.beginPath(); g.moveTo(x0 - 4, y + 2); g.lineTo(x0 - 4 + (left + 8) * k, y - 3 + ((idx * 7) % 5)); g.stroke(); }
    }
  }
  if (mode === 'crossed' && sign > 0) { // the last line fills in, in wet ink
    const x0 = 30 + W / 2, y = top + lastIdx * gap + gap / 2; g.strokeStyle = '#1d2a55'; g.lineWidth = 3; g.beginPath(); let px = x0 + 4; const n = Math.floor(9 * sign);
    for (let k = 0; k < n; k++) { const w = 14 + (k * 7 % 13) * 2.4; g.moveTo(px, y + Math.sin(k) * 3); g.lineTo(px + w, y - 4 + (k * 5 % 8)); px += w + 7; } g.stroke(); }
  if (mode === 'crossed' && wet > 0) { // the pen: a wet ink bead on the empty last line
    const x0 = 30 + W / 2, y = top + lastIdx * gap + gap / 2; g.fillStyle = `rgba(20,30,90,${0.9 * wet})`; g.beginPath(); g.ellipse(x0 + 6, y, 7 * wet, 4 * wet, 0, 0, 7); g.fill();
    g.fillStyle = `rgba(190,210,255,${0.7 * wet})`; g.beginPath(); g.ellipse(x0 + 4, y - 1.5, 2.4 * wet, 1.4 * wet, 0, 0, 7); g.fill();
  }
}
export function keyTag(side = 0) {
  const [c, g] = cv(128, 192);
  g.fillStyle = '#b08a3e'; g.fillRect(0, 0, 128, 192); g.strokeStyle = '#6a4e1c'; g.lineWidth = 6; g.strokeRect(5, 5, 118, 182);
  g.fillStyle = '#2a1c08'; g.beginPath(); g.arc(64, 26, 9, 0, 7); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (side === 0) { g.font = `bold 62px ${SERIF}`; g.fillText('307', 64, 110); }
  else { g.strokeStyle = '#2a1c08'; g.lineWidth = 4; g.beginPath(); let x = 22; for (let k = 0; k < 6; k++) { g.moveTo(x, 100 + Math.sin(k * 2) * 8); g.lineTo(x + 14, 92 + (k % 3) * 8); x += 15; } g.stroke(); g.font = `20px ${HAND}`; g.fillStyle = '#2a1c08'; g.fillText('guest', 64, 150); }
  return c;
}
export function checkoutCard() {
  const [c, g] = cv(256, 160);
  g.fillStyle = '#f1e9d2'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#7a1a1a'; g.lineWidth = 5; g.strokeRect(8, 8, 240, 144);
  g.fillStyle = '#7a1a1a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold 30px ${SERIF}`; g.fillText('CHECKOUT', 128, 46);
  g.font = `bold 62px ${SERIF}`; g.fillText('6:00', 128, 100); g.font = `bold 16px ${SERIF}`; g.fillText('AM · NO EXCEPTIONS', 128, 140);
  return c;
}
export function outOfOrder() {
  const [c, g] = cv(256, 128);
  g.fillStyle = '#e9e1cf'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#222'; g.lineWidth = 5; g.strokeRect(6, 6, 244, 116);
  g.fillStyle = '#9a1c1c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold 40px ${SANS}`; g.fillText('OUT OF', 128, 44); g.fillText('ORDER', 128, 90);
  return c;
}
export function menuCard() {
  const [c, g] = cv(256, 192);
  g.fillStyle = '#efe5cc'; g.fillRect(0, 0, 256, 192); g.strokeStyle = '#6a5a3a'; g.lineWidth = 4; g.strokeRect(8, 8, 240, 176);
  g.fillStyle = '#2d2418'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold 25px ${SERIF}`; g.fillText('ROOM SERVICE', 128, 44);
  g.font = `22px ${SERIF}`; g.fillText('Kitchen open', 128, 92); g.font = `bold 30px ${SERIF}`; g.fillText('7 AM – 10 PM', 128, 130); g.font = `italic 16px ${SERIF}`; g.fillText('Dial 0', 128, 164);
  return c;
}
export function plate(txt = '307') {
  const [c, g] = cv(128, 64);
  g.fillStyle = '#b08a3e'; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#5a4012'; g.lineWidth = 4; g.strokeRect(3, 3, 122, 58);
  g.fillStyle = '#2a1c08'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold 40px ${SERIF}`; g.fillText(txt, 64, 34);
  return c;
}
export function phoneScreen(t = 0) { // "No Service" phone
  const [c, g] = cv(128, 224);
  g.fillStyle = '#0c1118'; g.fillRect(0, 0, 128, 224);
  g.fillStyle = '#9fb4cc'; g.font = `bold 40px ${SANS}`; g.textAlign = 'center'; g.fillText('21:07', 64, 64);
  g.strokeStyle = '#d9525a'; g.lineWidth = 4; g.beginPath(); g.moveTo(16, 112); g.lineTo(34, 112); g.moveTo(14, 98); g.lineTo(36, 126); g.stroke();
  g.fillStyle = '#d9525a'; g.font = `bold 22px ${SANS}`; g.fillText('No Service', 64, 160);
  return c;
}
export function rainStreaks(seed = 11) { // window glass: tileable vertical streaks on transparent
  const [c, g] = cv(256, 512), r = rng(seed);
  g.clearRect(0, 0, 256, 512);
  for (let k = 0; k < 70; k++) { const x = r() * 256, y = r() * 512, l = 30 + r() * 120; g.strokeStyle = `rgba(190,210,240,${0.25 + r() * 0.35})`; g.lineWidth = 1.5 + r() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + l); g.stroke(); g.fillStyle = 'rgba(210,225,250,.6)'; g.beginPath(); g.arc(x + 3, y + l, 2.6, 0, 7); g.fill(); }
  return c;
}
export function floorLight() { // light spilling under the door (soft edged)
  const [c, g] = cv(128, 128), gr = g.createLinearGradient(0, 0, 128, 0);
  gr.addColorStop(0, 'rgba(255,214,140,.95)'); gr.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return c;
}
export function glow(col = '255,214,140', a = 0.8) {
  const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.4, `rgba(${col},${a * 0.35})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return c;
}
/** digital readout for the bedside clock. h, m integers */
export function drawDigital(c, h, m, colon = true) {
  const g = c.getContext('2d'); g.fillStyle = '#120a08'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#ff4a2a'; g.shadowColor = '#ff2a10'; g.shadowBlur = 14; g.font = `bold ${c.height * 0.8}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(`${h}${colon ? ':' : ' '}${String(m).padStart(2, '0')}`, c.width / 2, c.height / 2 + 2); g.shadowBlur = 0;
}
/** black-and-white-ish (sepia) photograph of the room with a figure asleep under the blanket */
export function photo() {
  const [c, g] = cv(512, 384), r = rng(21);
  g.fillStyle = '#b9a98c'; g.fillRect(0, 0, 512, 384);
  g.fillStyle = '#9a8a70'; for (let i = 0; i < 10; i++) g.fillRect(i * 52 + 14, 0, 18, 250); // wallpaper
  g.fillStyle = '#6b5b45'; g.fillRect(0, 250, 512, 134);                                       // floor
  g.fillStyle = '#4a3c2c'; g.fillRect(70, 160, 330, 40); g.fillRect(70, 160, 14, 150);          // headboard
  g.fillStyle = '#d8cbb0'; g.fillRect(84, 200, 330, 100);                                       // blanket
  g.fillStyle = '#c0b294'; for (let i = 0; i < 6; i++) g.fillRect(100 + i * 50, 200, 4, 100);
  g.fillStyle = '#e8dfc8'; g.beginPath(); g.ellipse(150, 190, 52, 20, 0, 0, 7); g.fill();       // pillow
  g.fillStyle = '#f3dcc0'; g.beginPath(); g.ellipse(146, 184, 24, 22, 0, 0, 7); g.fill();       // sleeper's head
  g.fillStyle = '#2b211c'; g.beginPath(); g.ellipse(142, 170, 26, 12, 0, Math.PI, 0); g.fill();
  g.strokeStyle = '#2b211c'; g.lineWidth = 3; g.beginPath(); g.arc(138, 186, 4, 0.2, Math.PI - 0.2); g.arc(154, 186, 4, 0.2, Math.PI - 0.2); g.stroke(); // closed eyes
  g.fillStyle = '#c9ba98'; g.fillRect(450, 190, 40, 90); g.fillStyle = '#e7c987'; g.beginPath(); g.ellipse(470, 182, 22, 14, 0, 0, 7); g.fill(); // nightstand + lamp shade
  for (let k = 0; k < 2200; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.12})`; g.fillRect(r() * 512, r() * 384, 2, 2); }
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 14; g.strokeRect(0, 0, 512, 384);
  return c;
}
export function stampPlate() {
  const [c, g] = cv(256, 96);
  g.clearRect(0, 0, 256, 96); g.strokeStyle = '#c4161c'; g.lineWidth = 6; g.strokeRect(6, 6, 244, 84);
  g.fillStyle = '#c4161c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold 46px ${SANS}`; g.fillText('2:47 A.M.', 128, 50);
  return c;
}
