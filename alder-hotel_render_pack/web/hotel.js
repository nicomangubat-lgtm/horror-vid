// The Alder Hotel: four sets far apart on the X axis (ext 0, lobby 200, hall 400, room 600). Floor is y = 0.
import * as THREE from './lib/three.module.js';
import * as P2 from './paint2.js';

export const OFF = { ext: 0, lobby: 200, hall: 400, room: 600 };
const PI = Math.PI;

export function build(env) {
  const { scene, P, toon, add, tbox } = env;
  const T = (c, rx = 1, ry = 1) => P.tex(c, rx, ry);
  const tm = (c, rx = 1, ry = 1, color = '#ffffff') => toon({ map: T(c, rx, ry), color });
  const flat = (color) => toon({ color });
  const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
  const grp = (x, y, z, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const bx = (par, w, h, d, x, y, z, mat, o = {}) => { const m = add(tbox(w, h, d, o.t || 2), mat, x, y, z, par, { cast: !!o.cast }); if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; return m; };
  const cyl = (par, r0, r1, h, x, y, z, mat, o = {}) => { const m = add(new THREE.CylinderGeometry(r0, r1, h, o.seg || 14), mat, x, y, z, par, { cast: !!o.cast }); if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; return m; };
  const sph = (par, r, x, y, z, mat, o = {}) => { const m = add(new THREE.SphereGeometry(r, o.seg || 14, o.seg ? o.seg / 2 : 8), mat, x, y, z, par, { cast: !!o.cast }); if (o.s) m.scale.set(...o.s); return m; };
  const plane = (par, w, h, x, y, z, mat, o = {}) => { const m = add(new THREE.PlaneGeometry(w, h), mat, x, y, z, par, { cast: false }); m.castShadow = false; if (o.ry) m.rotation.y = o.ry; if (o.rx) m.rotation.x = o.rx; if (o.skip) m.userData.ndSkip = true; return m; };
  const glowPlane = (par, w, h, x, y, z, col, a, o = {}) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: T(P2.glow(col, a)), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    m.position.set(x, y, z); m.userData.ndSkip = true; m.renderOrder = 6; if (o.ry) m.rotation.y = o.ry; par.add(m); return m;
  };
  const SEAM = flat('#120d0a');
  // shared rain-on-glass texture (offset animated per frame)
  const rainTex = T(P2.rainStreaks(11), 1, 1);
  const rainMat = new THREE.MeshBasicMaterial({ map: rainTex, transparent: true, depthWrite: false, fog: false });
  const night = (c = '#0b1224') => new THREE.MeshBasicMaterial({ color: c, fog: false });

  // ---------------- clocks ----------------
  const clockFaceTex = T(P2.clockFace(8));
  const makeClock = (par, x, y, z, r, ry = 0) => {
    const g = grp(x, y, z, par); g.rotation.y = ry;
    add(new THREE.CylinderGeometry(r, r, 0.05, 28), flat('#5a3b20'), 0, 0, 0, g, { cast: false }).rotation.x = PI / 2;
    const face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.94, 28), new THREE.MeshToonMaterial({ gradientMap: env.grad, map: clockFaceTex })); face.position.z = 0.028; g.add(face);
    const hand = (len, w, col) => { const pv = grp(0, 0, 0.04, g); add(tbox(w, len, 0.012, 1), flat(col), 0, len / 2 - len * 0.1, 0, pv, { cast: false }); return pv; };
    return { g, hh: hand(r * 0.5, r * 0.07, '#1b1410'), mm: hand(r * 0.78, r * 0.05, '#1b1410'), ss: hand(r * 0.82, r * 0.02, '#8a1c1c') };
  };
  const setClock = (c, h, m, s = 0) => { c.hh.rotation.z = -((h % 12) + m / 60) * PI / 6; c.mm.rotation.z = -(m + s / 60) * PI / 30; c.ss.rotation.z = -s * PI / 30; };

  // ---------------- shell helper ----------------
  const shell = (par, { x0, x1, z0, z1, h, wall, floor, ceil, floorT = 2, skip = [] }) => {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    bx(par, w + 0.8, 0.3, d + 0.8, cx, -0.15, cz, floor, { t: floorT });
    bx(par, w + 0.8, 0.3, d + 0.8, cx, h + 0.15, cz, ceil, { t: 2 });
    if (!skip.includes('w')) bx(par, 0.3, h, d + 0.8, x0 - 0.15, h / 2, cz, wall);
    if (!skip.includes('e')) bx(par, 0.3, h, d + 0.8, x1 + 0.15, h / 2, cz, wall);
    if (!skip.includes('n')) bx(par, w + 0.8, h, 0.3, cx, h / 2, z0 - 0.15, wall);
    if (!skip.includes('s')) bx(par, w + 0.8, h, 0.3, cx, h / 2, z1 + 0.15, wall);
  };

  const R = P.rng(77);
  const warm = '255,208,130';

  // =========================================================== EXTERIOR
  const ext = grp(OFF.ext, 0, 0);
  const ground = plane(ext, 1400, 900, 0, -0.03, 0, tm(P2.groundWet(7), 180, 120), { rx: -PI / 2 });
  plane(ext, 1400, 5.6, 0, 0.012, 0, tm(P2.asphalt(6), 140, 1), { rx: -PI / 2 });
  plane(ext, 2.6, 10, 30, 0.014, -1.7, flat('#3b3a35'), { rx: -PI / 2 }); // path from road to the porch
  for (const s of [-1, 1]) plane(ext, 1400, 1.6, 0, 0.006, s * 3.6, flat('#2b2a26'), { rx: -PI / 2 }); // shoulders
  // fence along the road
  for (let x = -90; x <= 120; x += 4) { if (Math.abs(x - 30) < 3) continue; bx(ext, 0.14, 1.0, 0.14, x, 0.5, 6.2, flat('#8b8a80')); }
  bx(ext, 210, 0.08, 0.06, 15, 0.85, 6.2, flat('#8b8a80')); bx(ext, 210, 0.08, 0.06, 15, 0.45, 6.2, flat('#8b8a80'));

  // hotel
  const hotel = grp(30, 0, -16, ext);
  const sidingM = tm(P2.siding(5), 1, 1), trimM = flat('#cfc7b0');
  bx(hotel, 18, 9, 12, 0, 4.5, 0, sidingM, { t: 3, cast: true });
  bx(hotel, 18.3, 0.5, 12.3, 0, 0.25, 0, flat('#3a3a38'));
  for (const s of [-1, 1]) { const rf = bx(hotel, 20, 0.3, 7.4, 0, 10.4, s * 3.2, tm(P.roof(9), 4, 2), { rx: s * 0.40, t: 3 }); rf.castShadow = true; }
  bx(hotel, 1.2, 3.4, 1.2, -5.6, 10.4, -1.5, flat('#5b4f45'));
  const gable = new THREE.Shape(); gable.moveTo(-6.2, 9); gable.lineTo(6.2, 9); gable.lineTo(0, 12.6); gable.closePath();
  for (const s of [-1, 1]) { const gm = add(new THREE.ExtrudeGeometry(gable, { depth: 0.3, bevelEnabled: false }), sidingM, 0, 0, 0, hotel, { cast: false }); gm.rotation.y = PI / 2; gm.position.set(s * 9.0 - (s > 0 ? 0.3 : 0), 0, 0); }
  // windows
  const wins = [], winOn = basic('#ffcf7a'), winOff = basic('#141a26');
  const mkWin = (x, y, z = 6.02) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.5), winOff); m.position.set(x, y, z + 0.03); hotel.add(m); m.userData.nd = null;
    bx(hotel, 1.34, 1.84, 0.12, x, y, z, trimM); bx(hotel, 0.05, 1.5, 0.05, x, y, z + 0.06, trimM); bx(hotel, 1.0, 0.05, 0.05, x, y, z + 0.06, trimM);
    wins.push({ m, x, y, rank: R() });
  };
  for (const x of [-7.2, 3.6, 7.2]) mkWin(x, 1.9); bx(hotel, 1.34, 1.84, 0.12, -3.6, 1.9, 6.02, trimM); const neonWin = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.5), basic('#1a0c10')); neonWin.position.set(-3.6, 1.9, 6.05); hotel.add(neonWin);
  for (const x of [-7.2, -3.6, 0, 3.6, 7.2]) { mkWin(x, 4.8); mkWin(x, 7.4); }
  // porch
  bx(hotel, 6.4, 0.3, 3.4, 0, 0.15, 7.7, flat('#4a3a2c'), { cast: true });
  for (const x of [-2.9, 2.9]) { bx(hotel, 0.22, 3.2, 0.22, x, 1.9, 9.2, flat('#d6cfb8'), { cast: true }); }
  bx(hotel, 7.2, 0.28, 3.9, 0, 3.55, 7.7, flat('#5b4f45'), { rx: -0.04, cast: true });
  for (let i = 0; i < 3; i++) bx(hotel, 3.6, 0.17, 0.4, 0, 0.1 - i * 0.12 + 0.05, 9.6 + i * 0.38, flat('#4a3a2c'));
  const door = bx(hotel, 1.25, 2.3, 0.12, 0, 1.3, 6.06, flat('#3a2316')); bx(hotel, 1.6, 2.6, 0.1, 0, 1.4, 6.0, trimM);
  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.1), basic('#ffd48a')); doorGlass.position.set(0, 1.65, 6.13); hotel.add(doorGlass);
  const porchLamp = sph(hotel, 0.16, -1.5, 2.9, 6.4, basic('#ffe0a0'));
  const porchGlow = glowPlane(hotel, 3.2, 3.2, -1.5, 2.9, 6.7, warm, 0.9);
  // sign (crooked, sways)
  const signPivot = grp(1.7, 3.42, 9.5, hotel);
  const signBody = grp(0, 0, 0, signPivot);
  bx(signBody, 2.6, 0.9, 0.09, 0, -1.0, 0, tm(P2.signBoard(), 1, 1), { t: 2.6 });
  bx(signBody, 0.05, 0.62, 0.05, -1.1, -0.33, 0, flat('#222')); bx(signBody, 0.05, 0.95, 0.05, 1.1, -0.45, 0, flat('#222'));
  signBody.rotation.z = 0.13;
  // neon VACANCY in the ground-floor window left of the door
  const neonOn = basic('#ffffff'), neonOffM = basic('#ffffff'); neonOn.map = T(P2.neon(1)); neonOffM.map = T(P2.neon(0));
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.35), neonOn); neon.position.set(-3.6, 1.85, 6.12); hotel.add(neon);
  const neonGlow = glowPlane(hotel, 2.4, 1.4, -3.6, 1.85, 6.3, '255,70,110', 0.8);
  // pines
  const pineM = flat('#1c2b22'), trunkM = flat('#3a2a1c');
  const pine = (x, z, h) => { const g = grp(x, 0, z, ext); cyl(g, 0.15, 0.25, 1.4, 0, 0.7, 0, trunkM, { seg: 6 }); for (let k = 0; k < 3; k++) add(new THREE.ConeGeometry(1.5 - k * 0.35, h * 0.5, 7), pineM, 0, 1.4 + k * h * 0.22 + h * 0.25, 0, g, { cast: false }); };
  for (let i = 0; i < 70; i++) { const x = -110 + R() * 260, z = -34 - R() * 60; pine(x, z, 6 + R() * 4); }
  for (let i = 0; i < 40; i++) { const x = -110 + R() * 260, z = 12 + R() * 60; if (R() < 0.3 || Math.abs(x - 30) < 14) continue; pine(x, z, 5 + R() * 4); }
  for (let i = 0; i < 12; i++) { const px = -100 + i * 18 + R() * 6; if (Math.abs(px - 30) > 14) pine(px, 9 + R() * 3, 5 + R() * 3); else R(); }
  for (let i = 0; i < 10; i++) { const m = add(new THREE.SphereGeometry(60 + R() * 40, 16, 8), flat('#0e1620'), -250 + i * 70, -30, -260 - R() * 60, ext, { cast: false }); m.scale.y = 0.7; }
  // car (faces +x), stopped at x = -28
  const car = grp(-28, 0, 1.4, ext);
  const carBody = flat('#7d2222'), glassD = basic('#0e141c');
  bx(car, 4.5, 0.75, 1.85, 0, 0.78, 0, carBody, { cast: true }); bx(car, 2.3, 0.7, 1.65, -0.3, 1.48, 0, carBody, { cast: true });
  bx(car, 2.0, 0.5, 1.68, -0.3, 1.5, 0, glassD); bx(car, 4.6, 0.12, 1.9, 0, 0.45, 0, flat('#2a2a2a'));
  for (const x of [-1.4, 1.4]) for (const z of [-0.92, 0.92]) cyl(car, 0.38, 0.38, 0.28, x, 0.38, z, flat('#141414'), { rx: PI / 2, seg: 16 });
  const headM = [basic('#fff3c4'), basic('#fff3c4')], tailM = basic('#a01212');
  [-0.6, 0.6].forEach((z, i) => sph(car, 0.17, 2.26, 0.85, z, headM[i], { seg: 10 }));
  for (const z of [-0.65, 0.65]) bx(car, 0.06, 0.18, 0.4, -2.27, 0.9, z, tailM);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.2, 14, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  beam.rotation.z = -PI / 2; beam.position.set(9.3, 0.9, 0); beam.userData.ndSkip = true; car.add(beam);
  // cabin interior (only visible from inside: the cabin box faces cull when seen from within)
  bx(car, 0.7, 0.35, 1.7, 0.95, 1.0, 0, flat('#1c1c1e')); bx(car, 2.1, 0.05, 1.75, -0.35, 1.88, 0, flat('#2a2a2c'));
  bx(car, 0.12, 0.75, 0.1, 0.62, 1.52, -0.86, flat('#1a1a1c'), { rz: -0.35 }); bx(car, 0.12, 0.75, 0.1, 0.62, 1.52, 0.86, flat('#1a1a1c'), { rz: -0.35 });
  bx(car, 0.12, 0.08, 1.8, 0.78, 1.88, 0, flat('#1a1a1c')); bx(car, 0.1, 0.1, 0.22, 0.55, 1.74, 0, flat('#1a1a1c'));
  const wheelC = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 20), flat('#121214')); wheelC.position.set(0.58, 1.22, -0.45); wheelC.rotation.set(0.25, PI / 2, 0); car.add(wheelC); bx(car, 0.05, 0.05, 0.4, 0.58, 1.22, -0.45, flat('#121214')); 
  const wipers = [-0.6, 0.15].map((z) => { const pv = grp(0.95, 1.17, z, car); bx(pv, 0.03, 0.025, 0.7, 0, 0, 0.35, flat('#0a0a0a')); return pv; });
  const phoneObj = grp(0.74, 1.2, 0.05, car); phoneObj.rotation.set(0, 0, 0.0); bx(phoneObj, 0.16, 0.008, 0.08, 0, 0, 0, flat('#0b0b0d'));
  const phoneScr = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.145), basic('#ffffff')); phoneScr.material.map = T(P2.phoneScreen()); phoneScr.rotation.set(-PI / 2, 0, -PI / 2); phoneScr.position.y = 0.006; phoneObj.add(phoneScr);
  const frost = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.0), new THREE.MeshBasicMaterial({ map: T(P2.glow('225,238,255', 0.5)), transparent: true, depthWrite: false, fog: false, opacity: 0 })); frost.position.set(1.0, 1.45, 0); frost.rotation.y = -PI / 2; frost.userData.ndSkip = true; car.add(frost);
  const carGlow = glowPlane(car, 3, 3, 2.7, 0.9, 0, '255,240,190', 0.9);
  carGlow.rotation.y = PI / 2;

  // =========================================================== LOBBY
  const lob = grp(OFF.lobby, 0, 0);
  const lWall = tm(P2.wallpaper(3, 16, 24, 30), 1, 1), lFloor = tm(P.planks(5), 1, 1, '#9a7a62'), lCeil = flat('#cdbfa4');
  const doorW = 0.7; // half width of the entrance doorway
  shell(lob, { x0: -8, x1: 8, z0: -5.5, z1: 5.5, h: 4.2, wall: lWall, floor: lFloor, ceil: lCeil, floorT: 2, skip: ['s'] });
  bx(lob, 8 - doorW, 4.2, 0.3, -(8 + doorW) / 2 - 0.0, 2.1, 5.65, lWall); bx(lob, 8 - doorW, 4.2, 0.3, (8 + doorW) / 2, 2.1, 5.65, lWall);
  bx(lob, doorW * 2, 1.9, 0.3, 0, 3.25, 5.65, lWall);
  bx(lob, doorW * 2 + 0.2, 0.12, 0.4, 0, 2.3, 5.6, flat('#3a2316'));
  for (const s of [-1, 1]) bx(lob, 0.12, 2.3, 0.4, s * (doorW + 0.04), 1.15, 5.6, flat('#3a2316'));
  // wainscot
  const wood = flat('#4a2e1c'), woodL = flat('#6b4228');
  bx(lob, 16, 1.0, 0.08, 0, 0.5, -5.36, wood); bx(lob, 0.08, 1.0, 11, -7.86, 0.5, 0, wood); bx(lob, 0.08, 1.0, 11, 7.86, 0.5, 0, wood);
  // entrance door (swings inward from the left hinge) + bell
  const doorPivot = grp(-doorW, 0, 5.5, lob); bx(doorPivot, doorW * 2 - 0.04, 2.3, 0.1, doorW, 1.15, 0, flat('#3a2316'), { cast: true });
  const dglass = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.1), basic('#122038')); dglass.position.set(doorW, 1.55, -0.06); doorPivot.add(dglass);
  const outside = plane(lob, 30, 14, 0, 4, 12, night('#0a1020'), {}); outside.rotation.y = PI;
  const rainDoor = plane(lob, 4.4, 4, 0, 1.6, 7.0, rainMat, { skip: true }); rainDoor.rotation.y = PI;
  const bellPivot = grp(-0.3, 2.55, 5.2, lob); bx(bellPivot, 0.05, 0.4, 0.05, 0, -0.2, 0, flat('#b08a3e')); cyl(bellPivot, 0.0, 0.11, 0.18, 0, -0.44, 0, flat('#d9b04e'), { seg: 12 });
  // windows (front wall flanks)
  const lobWinGlass = [];
  for (const x of [-4.6, 4.6]) {
    bx(lob, 2.2, 2.4, 0.12, x, 1.9, 5.45, flat('#2a1a10')); const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.1), night('#0b1224')); gl.position.set(x, 1.9, 5.38); gl.rotation.y = PI; lob.add(gl); lobWinGlass.push(gl);
    const rg = plane(lob, 1.9, 2.1, x, 1.9, 5.36, rainMat, { skip: true }); rg.rotation.y = PI;
    bx(lob, 0.06, 2.1, 0.06, x, 1.9, 5.34, wood); bx(lob, 1.9, 0.06, 0.06, x, 1.9, 5.34, wood);
  }
  // reception desk (guests look toward -z)
  const deskM = flat('#3c2416'), counter = flat('#6d4528');
  bx(lob, 5.4, 1.12, 1.0, 0, 0.56, -2.7, deskM, { cast: true }); bx(lob, 5.8, 0.09, 1.3, 0, 1.17, -2.7, counter, { cast: true });
  bx(lob, 5.4, 0.18, 0.06, 0, 0.7, -2.18, flat('#2a170c'));
  // key rack on the back wall
  bx(lob, 3.4, 1.9, 0.22, 0, 2.05, -5.28, flat('#2e1b10'));
  const keyBrass = flat('#cfa24a'), rackKeys = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
    const x = -1.4 + c * 0.56, y = 1.5 + r * 0.55; bx(lob, 0.46, 0.4, 0.06, x, y, -5.15, flat('#1d110a'));
    if (!(r === 1 && c === 3)) bx(lob, 0.06, 0.16, 0.03, x, y - 0.02, -5.1, keyBrass); else rackKeys.push([x, y - 0.02, -5.1]);
  }
  bx(lob, 0.5, 0.08, 0.04, 0.0 + 0.56 * 0.5 - 0.0, 2.05 + 0.3, -5.1, flat('#d9b04e')).visible = false;
  // the hero key: ring + shaft + teeth + tag
  const keyG = grp(0, 0, 0, lob); keyG.scale.setScalar(1.6);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 16), keyBrass); bow.rotation.x = PI / 2; bow.position.set(-0.07, 0, 0); keyG.add(bow); bow.castShadow = true;
  bx(keyG, 0.17, 0.014, 0.014, 0.03, 0, 0, keyBrass, { cast: true }); bx(keyG, 0.018, 0.014, 0.04, 0.095, 0, 0.018, keyBrass); bx(keyG, 0.018, 0.014, 0.03, 0.068, 0, 0.015, keyBrass);
  const tagPivot = grp(-0.11, 0, 0, keyG);
  const tagM = [tm(P2.keyTag(0), 1, 1), tm(P2.keyTag(1), 1, 1)];
  const tagA = plane(tagPivot, 0.055, 0.083, -0.03, 0, 0.004, tagM[0], { rx: -PI / 2 }); const tagB = plane(tagPivot, 0.055, 0.083, -0.03, 0, -0.004, tagM[1], { rx: PI / 2 });
  tagA.castShadow = false;
  // desk props: book, card, bell, banker lamp, pen
  const bookG = grp(1.5, 1.23, -2.55, lob); // lies flat; readable by the guest at rotation.y = 0
  bx(bookG, 0.78, 0.035, 0.5, 0, -0.012, 0, flat('#3a1c1c'), { cast: true });
  const ledgerCanvas = document.createElement('canvas'); ledgerCanvas.width = 1024; ledgerCanvas.height = 512;
  const ledgerTex = new THREE.CanvasTexture(ledgerCanvas); ledgerTex.colorSpace = THREE.SRGBColorSpace; ledgerTex.anisotropy = 4;
  const ledger = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.46), new THREE.MeshToonMaterial({ gradientMap: env.grad, map: ledgerTex, color: '#cfc7ae' })); ledger.rotation.x = -PI / 2; ledger.position.y = 0.008; ledger.receiveShadow = true; bookG.add(ledger);
  let ledgerKey = '';
  const drawLedger = (o) => { const k = JSON.stringify(o); if (k === ledgerKey) return; ledgerKey = k; P2.drawLedger(ledgerCanvas, o); ledgerTex.needsUpdate = true; };
  const penG = grp(1.12, 1.235, -2.38, lob); penG.rotation.y = 0.5; bx(penG, 0.17, 0.012, 0.012, 0, 0, 0, flat('#101020'), { cast: true }); bx(penG, 0.03, 0.012, 0.012, 0.1, 0, 0, flat('#d9b04e'));
  const cardG = grp(-0.55, 1.22, -2.4, lob); bx(cardG, 0.2, 0.02, 0.1, 0, 0, 0, flat('#7a5a38')); const cardPlane = plane(cardG, 0.2, 0.125, 0, 0.065, 0.02, tm(P2.checkoutCard(), 1, 1), { rx: -0.35 });
  cyl(lob, 0.08, 0.1, 0.03, -1.3, 1.24, -2.2, flat('#d9b04e')); sph(lob, 0.08, -1.3, 1.27, -2.2, flat('#d9b04e'), { s: [1, 0.7, 1] });
  const lamp1 = grp(2.2, 1.21, -2.9, lob); bx(lamp1, 0.18, 0.03, 0.12, 0, 0, 0, flat('#1f3a2a')); bx(lamp1, 0.04, 0.22, 0.04, 0, 0.12, 0, flat('#b08a3e')); const lamp1Shade = bx(lamp1, 0.24, 0.09, 0.14, 0, 0.26, 0, basic('#4aa46a'));
  // wall of stopped clocks (left wall, face +x)
  const clocks = [];
  [[2.7, 1.9, -3.2, 0.5], [2.1, 2.6, -1.2, 0.35], [3.3, 2.3, -0.6, 0.6], [2.2, 3.4, 0.8, 0.45], [3.0, 3.0, 2.2, 0.38], [2.0, 1.7, 1.4, 0.3], [3.4, 1.9, 3.1, 0.55], [2.6, 2.5, -2.2, 0.28]].forEach(([_, y, z, r]) => clocks.push(makeClock(lob, -7.82, y, z, r, PI / 2)));
  // grandfather clock in the corner
  bx(lob, 0.7, 2.9, 0.5, -7.5, 1.45, -4.6, flat('#3a2214'), { cast: true }); const gfc = makeClock(lob, -7.14, 2.35, -4.6, 0.26, PI / 2); clocks.push(gfc);
  // elevator on the right wall + sign
  bx(lob, 0.14, 2.7, 2.3, 7.85, 1.35, 3.6, flat('#2a2a2c')); bx(lob, 0.1, 2.4, 0.04, 7.76, 1.2, 3.6, flat('#8e9094')); bx(lob, 0.18, 0.2, 2.5, 7.8, 2.85, 3.6, flat('#b08a3e'));
  const oooSign = plane(lob, 0.5, 0.25, 7.74, 1.55, 3.8, tm(P2.outOfOrder(), 1, 1), { ry: -PI / 2 }); oooSign.rotation.x = 0.0; oooSign.rotation.z = 0.12;
  // stairs (right-back): rise toward -z
  for (let i = 0; i < 15; i++) bx(lob, 2.0, 0.19 * (i + 1), 0.36, 6.4, 0.095 * (i + 1), 2.2 - i * 0.36, flat(i % 2 ? '#5a3a24' : '#6b4630'), { cast: true });
  bx(lob, 2.0, 2.85, 1.0, 6.4, 1.42, -3.35, flat('#3a2418')); 
  for (let i = 0; i < 14; i++) bx(lob, 0.06, 0.9, 0.06, 5.3, 0.19 * (i + 1) + 0.45, 2.2 - i * 0.36, wood);
  bx(lob, 0.08, 0.08, 5.4, 5.3, 1.75, -0.3, wood, { rx: Math.atan2(2.7, 5.4) * -1 });
  // furniture + rug + plant
  plane(lob, 7.2, 4.4, 0, 0.012, 1.6, tm(P2.rug(3), 1, 1), { rx: -PI / 2 });
  for (const [x, z, ry] of [[-5.2, 2.4, 0.6], [-5.6, -0.2, 0.2]]) { const a = grp(x, 0, z, lob); a.rotation.y = ry; bx(a, 0.95, 0.5, 0.9, 0, 0.35, 0, flat('#5a2a2a'), { cast: true }); bx(a, 0.95, 0.8, 0.22, 0, 0.8, -0.36, flat('#5a2a2a'), { cast: true }); for (const s of [-1, 1]) bx(a, 0.16, 0.3, 0.9, s * 0.5, 0.6, 0, flat('#4a2020')); }
  bx(lob, 0.6, 0.6, 0.6, -5.6, 0.3, 1.0, flat('#4a2e1c'), { cast: true });
  const tlamp = grp(-5.6, 0.6, 1.0, lob); cyl(tlamp, 0.05, 0.1, 0.3, 0, 0.15, 0, flat('#b08a3e')); const tlampShade = cyl(tlamp, 0.15, 0.22, 0.28, 0, 0.42, 0, basic('#ffd9a0'), { seg: 12 });
  cyl(lob, 0.3, 0.24, 0.5, 6.6, 0.25, 4.3, flat('#6b3a28'), { cast: true }); for (let i = 0; i < 6; i++) sph(lob, 0.34, 6.6 + Math.sin(i * 1.7) * 0.25, 0.9 + (i % 3) * 0.3, 4.3 + Math.cos(i * 1.7) * 0.25, flat('#2c5a34'), { cast: true });
  // chandelier
  const chand = grp(0, 3.3, 0.5, lob); cyl(chand, 0.02, 0.02, 0.9, 0, 0.45, 0, flat('#b08a3e')); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.03, 6, 20), keyBrass); ring.rotation.x = PI / 2; chand.add(ring);
  const bulbs = []; for (let i = 0; i < 6; i++) { const a = i * PI / 3; bulbs.push(sph(chand, 0.07, Math.cos(a) * 0.6, 0.1, Math.sin(a) * 0.6, basic('#ffe4a8'), { seg: 8 })); }
  const lobGlow = [glowPlane(lob, 4, 4, 0, 3.2, 0.5, warm, 0.5), glowPlane(lob, 2.4, 2.4, -5.6, 1.2, 1.0, warm, 0.7)];
  const lobDoorGlow = glowPlane(lob, 3.2, 3.2, 0, 2.2, 5.0, '150,170,210', 0.45);

  // =========================================================== HALL
  const hall = grp(OFF.hall, 0, 0);
  const hWall = tm(P2.wallpaper(12, 8, 22, 26), 1, 1), hCeil = flat('#6a5e50');
  shell(hall, { x0: 2, x1: 30, z0: -1.2, z1: 1.2, h: 2.9, wall: hWall, floor: flat('#1a1210'), ceil: hCeil, floorT: 2 });
  plane(hall, 28, 1.5, 16, 0.014, 0, tm(P2.carpet(2), 1, 1), { rx: -PI / 2 }); const rcar = hall.children[hall.children.length - 1]; rcar.material.map.repeat.set(1, 1); rcar.material.map.repeat.set(1, 1);
  rcar.rotation.set(-PI / 2, 0, PI / 2); rcar.geometry = new THREE.PlaneGeometry(1.5, 28); rcar.rotation.set(-PI / 2, 0, PI / 2); rcar.material.map.repeat.set(1, 7);
  bx(hall, 28, 0.9, 0.06, 16, 0.45, -1.16, flat('#3a2418')); bx(hall, 28, 0.9, 0.06, 16, 0.45, 1.16, flat('#3a2418'));
  // stairwell at the west end
  for (let i = 0; i < 12; i++) bx(hall, 0.36, 0.19, 2.2, 1.8 - i * 0.36, -0.1 - i * 0.19, 0, flat(i % 2 ? '#5a3a24' : '#6b4630'));
  bx(hall, 0.08, 1.0, 0.08, 2.0, 0.5, -1.1, wood); bx(hall, 0.08, 1.0, 0.08, 2.0, 0.5, 1.1, wood); bx(hall, 0.06, 0.06, 2.3, 2.0, 1.0, 0, wood);
  bx(hall, 6, 3.5, 3.0, -2.4, 1.0, 0, flat('#0a0806'));
  // doors, number plates
  const doorXs = [[5, -1], [5, 1], [10, -1], [10, 1], [15, -1], [15, 1], [20, -1], [20, 1]];
  doorXs.forEach(([x, s], i) => { bx(hall, 1.0, 2.15, 0.08, x, 1.075, s * 1.17, flat('#3a2316')); bx(hall, 1.2, 2.3, 0.04, x, 1.15, s * 1.19, flat('#2a1a10')); const p = plane(hall, 0.18, 0.09, x, 1.75, s * 1.12, tm(P2.plate(String(301 + i)), 1, 1)); p.rotation.y = s > 0 ? PI : 0; });
  // end door (room 307)
  bx(hall, 0.08, 2.15, 1.0, 29.88, 1.075, 0, flat('#3a2316'), { cast: true }); bx(hall, 0.04, 2.3, 1.2, 29.9, 1.15, 0, flat('#2a1a10'));
  const endPlate = plane(hall, 0.24, 0.12, 29.82, 1.75, 0, tm(P2.plate('307'), 1, 1), { ry: -PI / 2 });
  const hKnob = sph(hall, 0.045, 29.8, 1.0, 0.36, flat('#d9b04e'));
  // sconces
  const hLampXs = [4, 9.5, 15, 20.5, 26], hLamps = [];
  hLampXs.forEach((x, i) => { const sg = grp(x, 2.15, 0, hall); bx(sg, 0.12, 0.3, 0.12, 0, 0.4, 0, flat('#b08a3e')); const sh = bx(sg, 0.3, 0.14, 0.3, 0, 0.55, 0, basic('#3a3226'));
    const gl = glowPlane(hall, 2.2, 1.6, x, 2.7, 0, warm, 0.8); gl.rotation.x = PI / 2 * 0; hLamps.push({ x, sh, gl }); });
  const hallEndGlow = glowPlane(hall, 2, 2.4, 29.3, 1.3, 0, '255,200,120', 0.3, { ry: PI / 2 });

  // =========================================================== ROOM 307
  const room = grp(OFF.room, 0, 0);
  const rWall = tm(P2.wallpaper(21, 150, 16, 30), 1, 1), rFloor = tm(P.planks(9), 1, 1, '#7a5a46'), rCeil = flat('#b9ad98');
  const RX = 2.6, RZ = 2.2, RH = 2.8;
  shell(room, { x0: -RX, x1: RX, z0: -RZ, z1: RZ, h: RH, wall: rWall, floor: rFloor, ceil: rCeil, floorT: 2, skip: ['e'] });
  // east wall with a window opening z in [-0.65, 0.65], y in [0.95, 2.35]
  bx(room, 0.3, RH, RZ - 0.65, RX + 0.15, RH / 2, (RZ + 0.65) / 2, rWall); bx(room, 0.3, RH, RZ - 0.65, RX + 0.15, RH / 2, -(RZ + 0.65) / 2, rWall);
  bx(room, 0.3, 0.95, 1.3, RX + 0.15, 0.475, 0, rWall); bx(room, 0.3, RH - 2.35, 1.3, RX + 0.15, 2.35 + (RH - 2.35) / 2, 0, rWall);
  const frameM = flat('#d9d0b8');
  bx(room, 0.1, 0.08, 1.5, RX - 0.02, 0.95, 0, frameM); bx(room, 0.1, 0.08, 1.5, RX - 0.02, 2.35, 0, frameM);
  for (const z of [-0.68, 0.68]) bx(room, 0.1, 1.5, 0.08, RX - 0.02, 1.65, z, frameM);
  bx(room, 0.06, 1.4, 0.04, RX - 0.02, 1.65, 0, frameM);
  const roomWinGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.4), night('#0a1020')); roomWinGlass.position.set(RX + 0.8, 1.65, 0); roomWinGlass.rotation.y = -PI / 2; room.add(roomWinGlass);
  const rainWin = plane(room, 1.3, 1.4, RX + 0.02, 1.65, 0, rainMat, { ry: -PI / 2, skip: true });
  // fire escape outside (x > RX)
  const rust = flat('#6e3b24'), rustD = flat('#4a2818'), fe = grp(RX, 0, 0, room);
  bx(fe, 1.4, 0.06, 2.4, 0.7, 0.86, 0, rust, { cast: true }); for (let i = 0; i < 6; i++) bx(fe, 1.4, 0.02, 0.06, 0.7, 0.9, -1.0 + i * 0.4, rustD);
  for (const [x, z] of [[1.35, -1.15], [1.35, 1.15], [1.35, 0], [0.05, -1.15], [0.05, 1.15]]) bx(fe, 0.05, 1.05, 0.05, x, 1.4, z, rust);
  bx(fe, 0.05, 0.05, 2.35, 1.35, 1.92, 0, rust); bx(fe, 1.4, 0.05, 0.05, 0.7, 1.92, -1.15, rust); bx(fe, 1.4, 0.05, 0.05, 0.7, 1.92, 1.15, rust);
  for (let i = 0; i < 9; i++) bx(fe, 0.5, 0.05, 0.7, 1.6 + i * 0.38, 0.55 - i * 0.38, 1.2, rust, { rz: 0 });
  for (const z of [1.2 - 0.38, 1.2 + 0.38]) bx(fe, 3.6, 0.05, 0.04, 3.1, -0.6, z, rustD, { rz: -0.7 });
  for (let i = 0; i < 10; i++) bx(fe, 0.04, 0.04, 0.7, 0.6, 1.1 + i * 0.36, -1.0, rust, { }); // ladder rungs up
  for (const z of [-1.35, -0.65]) bx(fe, 0.05, 4.0, 0.05, 0.6, 2.9, z, rust);
  const backWall = bx(room, 0.4, 14, 22, RX + 9, 2, 0, tm(P.stone(4), 3, 6, '#3a4150'), { t: 3 }); bx(room, 0.4, 14, 22, RX + 9, 2, 0, flat('#232a38')).visible = false;
  const backWins = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.3), basic(R() < 0.18 ? '#d4b270' : '#0d1220')); m.position.set(RX + 8.78, 0.4 + j * 3.0, -8 + i * 3.2); m.rotation.y = -PI / 2; room.add(m); backWins.push(m); }
  const rainOut = plane(room, 4, 3, RX + 2.2, 1.6, 0, rainMat, { ry: -PI / 2, skip: true }); rainOut.scale.set(2.4, 2.4, 1);
  // curtains
  const curtM = new THREE.MeshToonMaterial({ gradientMap: env.grad, map: T(P2.curtain(4, 350), 1, 1), side: THREE.DoubleSide });
  const curts = [-1, 1].map((s) => { const g = new THREE.PlaneGeometry(0.65, 2.45, 10, 12); const m = new THREE.Mesh(g, curtM); m.position.set(RX - 0.22, 1.55, s * 0.85); m.rotation.y = -PI / 2; m.userData.base = Float32Array.from(g.attributes.position.array); m.userData.s = s; room.add(m); return m; });
  bx(room, 0.05, 0.05, 2.1, RX - 0.2, 2.78, 0, flat('#b08a3e'));
  // door (west wall, z = -0.9)
  const DZ = -0.9;
  bx(room, 0.12, 2.3, 1.1, -RX + 0.04, 1.15, DZ, flat('#2a1a10')); // frame
  const doorR = grp(-RX + 0.1, 0, DZ + 0.45, room); // hinge at +z edge
  bx(doorR, 0.07, 2.12, 0.9, 0, 1.06, -0.45, flat('#5c3a24'), { cast: true });
  bx(doorR, 0.02, 0.78, 0.6, 0.045, 1.5, -0.45, flat('#4e301c')); bx(doorR, 0.02, 0.78, 0.6, 0.045, 0.62, -0.45, flat('#4e301c'));
  const knob = grp(0.07, 1.02, -0.78, doorR); sph(knob, 0.05, 0, 0, 0, flat('#d9b04e'), { seg: 12 }); bx(knob, 0.02, 0.02, 0.14, 0.02, 0, 0.0, flat('#d9b04e'));
  const bolt = grp(0.06, 1.28, -0.72, doorR); bx(bolt, 0.03, 0.05, 0.16, 0, 0, 0, flat('#8e9094')); const boltBar = bx(bolt, 0.035, 0.04, 0.1, 0, 0, 0.04, flat('#c9ccd0'));
  const chainPl = bx(doorR, 0.025, 0.05, 0.1, 0.05, 1.45, -0.55, flat('#b08a3e'));
  const chainLinks = []; for (let i = 0; i < 14; i++) chainLinks.push(bx(doorR, 0.02, 0.022, 0.024, 0.06, 1.45, -0.6 - i * 0.02, flat('#c9a24a')));
  const rImgPlate = plane(doorR, 0.2, 0.1, 0.045, 1.86, -0.45, tm(P2.plate('307'), 1, 1), { ry: PI / 2 });
  // spill light under the door + feet silhouettes + the shadow
  const spill = plane(room, 1.6, 0.9, -RX + 0.85, 0.016, DZ, new THREE.MeshBasicMaterial({ map: T(P2.floorLight()), transparent: true, depthWrite: false, opacity: 0.9, fog: false }), { rx: -PI / 2, skip: true });
  const feet = [-0.22, 0.22].map((dz) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), basic('#040306', { transparent: true, fog: false })); m.scale.set(0.6, 1.6, 1); m.rotation.x = -PI / 2; m.position.set(-RX + 0.22, 0.02, DZ + dz); m.userData.ndSkip = true; room.add(m); return m; });
  const floorShadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.0), new THREE.MeshBasicMaterial({ color: '#02020a', transparent: true, opacity: 0.0, depthWrite: false, fog: false }));
  floorShadow.rotation.x = -PI / 2; floorShadow.position.set(-RX, 0.022, DZ); floorShadow.userData.ndSkip = true; room.add(floorShadow);
  // bed
  const bedWood = flat('#4a2e1c'), sheet = flat('#d9d2c0'), blanket = tm(P2.curtain(6, 200), 1, 1, '#b8c8d8');
  bx(room, 1.7, 0.95, 0.1, 0.2, 0.7, -RZ + 0.08, bedWood, { cast: true }); bx(room, 1.7, 0.4, 2.1, 0.2, 0.2, -1.1, bedWood, { cast: true });
  bx(room, 1.58, 0.26, 2.0, 0.2, 0.52, -1.1, sheet, { cast: true });
  bx(room, 1.62, 0.12, 1.25, 0.2, 0.7, -0.5, blanket, { cast: true });
  const pillowM = flat('#e9e3d2'); sph(room, 0.4, -0.15, 0.7, -1.8, pillowM, { s: [1, 0.35, 0.7], cast: true }); const pillow2 = sph(room, 0.4, 0.55, 0.7, -1.8, pillowM, { s: [1, 0.35, 0.7], cast: true });
  const dent = sph(room, 0.28, 0.55, 0.83, -1.78, flat('#b4ad9a'), { s: [1, 0.1, 0.65] });
  const flap = bx(room, 0.8, 0.05, 0.6, 0.55, 0.78, -1.4, blanket, { rx: -0.25 });
  // nightstand + lamp + phone + photo
  bx(room, 0.7, 0.56, 0.5, 1.75, 0.28, -1.9, flat('#4a2e1c'), { cast: true });
  const nlamp = grp(1.98, 0.56, -2.0, room); cyl(nlamp, 0.07, 0.09, 0.05, 0, 0.025, 0, flat('#b08a3e')); cyl(nlamp, 0.025, 0.025, 0.2, 0, 0.15, 0, flat('#b08a3e')); const nlShade = cyl(nlamp, 0.1, 0.16, 0.2, 0, 0.35, 0, basic('#ffd9a0'), { seg: 12 });
  const phoneG = grp(1.6, 0.56, -1.92, room);
  const phoneBase = bx(phoneG, 0.24, 0.07, 0.19, 0, 0.035, 0, flat('#17171b'), { cast: true }); const dial = cyl(phoneG, 0.07, 0.07, 0.02, 0, 0.085, 0.01, flat('#d9d2c0')); dial.rotation.x = 0.35;
  const handset = grp(0, 0.13, -0.045, phoneG); bx(handset, 0.19, 0.03, 0.035, 0, 0, 0, flat('#17171b'), { cast: true }); sph(handset, 0.04, -0.1, -0.012, 0, flat('#17171b'), { s: [1, 0.8, 1.2] }); sph(handset, 0.04, 0.1, -0.012, 0, flat('#17171b'), { s: [1, 0.8, 1.2] });
  const photoG = grp(1.56, 0.56, -1.74, room);
  const photoRest = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
  bx(photoG, 0.2, 0.16, 0.018, 0, 0.08, 0, flat('#c5ccd6')); const photoP = plane(photoG, 0.17, 0.127, 0, 0.08, 0.011, tm(P2.photo(), 1, 1)); bx(photoG, 0.02, 0.1, 0.03, 0, 0.05, -0.03, flat('#9aa0aa'));
  photoG.rotation.x = -0.2; photoRest.p.copy(photoG.position); photoRest.q.copy(photoG.quaternion);
  const stampMesh = plane(photoG, 0.075, 0.028, 0.045, 0.045, 0.013, new THREE.MeshBasicMaterial({ map: T(P2.stampPlate()), transparent: true, depthWrite: false, fog: false }), { skip: true }); stampMesh.visible = false;
  const wallClock = makeClock(room, 1.75, 1.75, -RZ + 0.03, 0.2, 0);
  // dresser + mirror + perfume + menu card
  bx(room, 1.3, 0.8, 0.46, 0.3, 0.4, RZ - 0.25, flat('#4a2e1c'), { cast: true }); bx(room, 1.35, 0.05, 0.5, 0.3, 0.82, RZ - 0.25, flat('#6b4228'));
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), basic('#2a3446')); mirror.position.set(0.3, 1.5, RZ - 0.02); mirror.rotation.y = PI; room.add(mirror); bx(room, 0.98, 0.78, 0.04, 0.3, 1.5, RZ - 0.0, flat('#b08a3e'));
  const perfume = grp(-0.05, 0.85, RZ - 0.3, room); cyl(perfume, 0.05, 0.05, 0.12, 0, 0.06, 0, flat('#cfa3b8')); sph(perfume, 0.03, 0, 0.14, 0, flat('#b08a3e'));
  plane(room, 0.18, 0.135, 0.8, 0.95, RZ - 0.3, tm(P2.menuCard(), 1, 1), { ry: PI });
  // armchair, wardrobe, floor lamp, rug
  const arm = grp(1.7, 0, 1.2, room); arm.rotation.y = -2.2; bx(arm, 0.8, 0.45, 0.8, 0, 0.3, 0, flat('#3f4a38'), { cast: true }); bx(arm, 0.8, 0.7, 0.2, 0, 0.75, -0.3, flat('#3f4a38'), { cast: true });
  bx(room, 1.0, 2.2, 0.5, -1.9, 1.1, RZ - 0.3, flat('#3a2214'), { cast: true });
  const flamp = grp(2.1, 0, 1.9, room); cyl(flamp, 0.02, 0.02, 1.5, 0, 0.75, 0, flat('#b08a3e')); cyl(flamp, 0.12, 0.12, 0.04, 0, 0.02, 0, flat('#b08a3e')); const flShade = cyl(flamp, 0.15, 0.25, 0.3, 0, 1.65, 0, basic('#ffd9a0'), { seg: 12 });
  plane(room, 2.4, 1.7, 0, 0.012, 0.4, tm(P2.rug(5), 1, 1), { rx: -PI / 2 });
  const pend = grp(0, RH, 0, room); cyl(pend, 0.01, 0.01, 0.35, 0, -0.175, 0, flat('#222')); const bulb = sph(pend, 0.09, 0, -0.4, 0, basic('#fff0c8'), { seg: 10 });
  const chGlow = { d: glowPlane(room, 2.6, 2.6, -2.3, 1.2, DZ, '210,230,255', 0.9), p: glowPlane(room, 1.5, 1.5, 1.6, 0.75, -1.9, '255,190,100', 0.95), w: glowPlane(room, 2.6, 2.6, 2.4, 1.65, 0, '255,170,110', 0.9) };
  const roomGlow = [glowPlane(room, 2.6, 2.6, 0, 2.3, 0, warm, 0.5), glowPlane(room, 1.4, 1.4, 1.98, 0.95, -2.0, warm, 0.6), glowPlane(room, 1.6, 1.6, 2.1, 1.7, 1.9, warm, 0.5)];

  // ---------------- group visibility helpers ----------------
  const SETS = { ext, lobby: lob, hall, room };
  const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpM = new THREE.Matrix4();
  const setWins = (frac, eyes) => wins.forEach((w) => { const lit = eyes ? (w.y > 7 && Math.abs(Math.abs(w.x) - 3.6) < 0.1) : w.rank < frac; w.m.material = lit ? winOn : winOff; });

  const apply = (S, f, cam) => {
    for (const k in SETS) SETS[k].visible = S.set === k;
    const t = f / 30;
    rainTex.offset.y = -f * 0.035;
    // ---- exterior
    if (S.set === 'ext') {
      setWins(S.win ?? 0, !!S.eyes);
      porchLamp.material.color.set(S.porch ? '#ffe0a0' : '#3a3228'); porchGlow.material.opacity = S.porch ? 1 : 0; doorGlass.material.color.set(S.porch ? '#ffd48a' : '#1a2030');
      const sw = S.sway ?? 0; signBody.rotation.z = 0.13 + Math.sin(t * 2.1) * 0.06 * sw + Math.sin(t * 5.3) * 0.015 * sw;
      const nv = S.neon ?? 0; neon.material = nv > 0.5 ? neonOn : neonOffM; neon.visible = nv > 0; neonGlow.material.opacity = nv > 0.5 ? 1 : 0;
      const hl = S.head ?? 0; headM.forEach((m) => m.color.set(hl > 0.05 ? '#fff3c4' : '#3a3a34')); beam.material.opacity = hl * 0.05; carGlow.material.opacity = hl;
      tailM.color.set(S.tail ? '#e02020' : '#5a1414');
      wipers.forEach((w, i) => (w.rotation.y = -0.1 + (S.wipers ? (0.5 + 0.5 * Math.sin(t * 3.2 + i * 0.2)) * 1.2 : 0))); frost.material.opacity = S.frost ?? 0;
    }
    // ---- lobby
    if (S.set === 'lobby') {
      const day = !!S.day, ob = day ? '#9fb0c4' : '#0a1020';
      outside.material.color.set(ob); lobWinGlass.forEach((g) => g.material.color.set(ob)); rainMat.opacity = day ? 0.18 : 1;
      const lampsOn = S.lamps ?? 1; bulbs.forEach((b) => b.material.color.set(lampsOn ? '#ffe4a8' : '#4a4030')); tlampShade.material.color.set(lampsOn ? '#ffd9a0' : '#3a2e22'); lamp1Shade.material.color.set(lampsOn ? '#4aa46a' : '#1c3a28');
      lobGlow.forEach((g) => (g.material.opacity = lampsOn * (S.lobGlow ?? 1))); lobDoorGlow.material.opacity = S.doorGlow ?? 0;
      const dp = S.doorOpen ?? 0; doorPivot.rotation.y = -dp * 1.25; bellPivot.rotation.z = Math.sin(t * 22) * (S.bell ?? 0) * 0.5;
      const cm = S.clockMin ?? 167; clocks.forEach((c, i) => setClock(c, Math.floor(cm / 60), cm % 60, 0));
      drawLedger({ mode: S.bookMode ?? 'blank', strike: Math.round((S.strike ?? 1) * 60) / 60, wet: Math.round((S.wet ?? 0) * 8) / 8, sign: Math.round((S.sign ?? 0) * 9) / 9 });
      const bt = S.bookTurn ?? 0; bookG.rotation.y = PI * (1 - bt); bookG.position.set(1.5 - 0.5 * Math.sin(bt * PI) * 0.0, 1.23 + 0.05 * Math.sin(bt * PI), -2.55 + 0.25 * Math.sin(bt * PI));
      if (S.bookPos) bookG.position.set(...S.bookPos);
      // key: rack slot -> desk slide
      const k = S.key ?? { m: 'rack' };
      if (k.m === 'hide') keyG.visible = false; else { keyG.visible = true;
        if (k.m === 'rack') { keyG.position.set(rackKeys[0][0], rackKeys[0][1], rackKeys[0][2] + 0.04); keyG.rotation.set(0, PI / 2, PI / 2); }
        else { const a = k.t ?? 0; keyG.position.set(k.x0 + (k.x1 - k.x0) * a, 1.235, k.z0 + (k.z1 - k.z0) * a); keyG.rotation.order = 'YXZ'; keyG.rotation.set(k.flip ? PI : 0, k.ry ?? 0.3, 0); tagPivot.rotation.x = Math.sin(t * 3) * (k.sw ?? 0); }
        if (k.pos) { keyG.position.set(...k.pos); keyG.rotation.set(k.rot?.[0] ?? 0, k.rot?.[1] ?? 0, k.rot?.[2] ?? 0); } }
      cardG.position.y = 1.22 + Math.max(0, Math.sin((S.cardTap ?? 0) * PI)) * 0.012; cardPlane.rotation.x = -0.35 + Math.sin((S.cardTap ?? 0) * PI * 6) * 0.04 * (S.cardTap ? 1 : 0);
      oooSign.rotation.z = 0.12 + Math.sin(t * 1.3) * 0.02;
    }
    // ---- hall
    if (S.set === 'hall') {
      const cx = cam ? cam.position.x - OFF.hall : 0;
      hLamps.forEach((L, i) => { const on = S.hallAll ? 1 : (L.x - cx > -4.5 && L.x - cx < 7.5) ? 1 : 0; const fl = S.hallFlicker ? (Math.sin(f * 1.9 + i * 2) > -0.2 ? 1 : 0.3) : 1; const v = on * fl; L.sh.material.color.set(v > 0.5 ? '#ffe0a0' : '#2a241c'); L.gl.material.opacity = v; L.lit = v; });
      hallEndGlow.material.opacity = S.endGlow ?? 0;
      endPlate.visible = true;
    }
    // ---- room
    if (S.set === 'room') {
      const r = S.rm ?? {};
      const on = (v, ...els) => els.forEach((e) => e.material.color.set(v ? '#ffe3a8' : '#3a3024'));
      on(r.ceil ?? 1, bulb); on(r.bed ?? 1, nlShade); on(r.flr ?? 1, flShade);
      roomGlow[0].material.opacity = (r.ceil ?? 1) * 0.9; roomGlow[1].material.opacity = (r.bed ?? 1) * 0.9; roomGlow[2].material.opacity = (r.flr ?? 1) * 0.9;
      const dawn = S.dawn ?? 0; roomWinGlass.material.color.set(dawn ? '#e8a070' : '#0a1020'); rainMat.opacity = dawn ? 0.15 : 1;
      backWins.forEach((w, i) => { if (dawn) w.material.color.set(i % 3 === 0 ? '#ffd9a0' : '#8a7a78'); });
      const cur = S.curtain ?? 0; curts.forEach((m) => { const p = m.geometry.attributes.position, b = m.userData.base; for (let i = 0; i < p.count; i++) { const y = b[i * 3 + 1], x = b[i * 3]; p.setZ(i, Math.sin(t * 2.2 + y * 2.0 + x * 3) * 0.06 * cur * (1.3 - (y + 1.2) / 2.4)); } p.needsUpdate = true; });
      if (cam) for (const k in chGlow) { chGlow[k].quaternion.copy(cam.quaternion); chGlow[k].material.opacity = (S.ch?.[k] ?? 0) * (k === 'w' ? 0.55 : 1); }
      // door
      const d = S.door ?? {}; const shake = d.shake ?? 0; doorR.rotation.y = (d.knock ? Math.sin(f * 1.1) * d.knock * 0.012 : 0) + Math.sin(f * 2.7) * shake * 0.01 - (d.open ?? 0) * 1.4;
      knob.rotation.x = (d.knob ?? 0); boltBar.position.z = 0.04 - (d.bolt ?? 0) * 0.07; chainLinks.forEach((l, i) => { l.position.z = -0.6 - i * 0.02; l.position.y = 1.45 - (d.chain ? Math.sin(i / 13 * PI) * 0.015 : i * 0.012) + Math.sin(f * 2.1 + i) * 0.004 * shake; });
      spill.material.opacity = (d.gap ?? 1) * 0.9; spill.visible = (d.gap ?? 1) > 0;
      feet.forEach((m) => (m.visible = !!d.feet)); const sh = d.shadow ?? 0; floorShadow.material.opacity = sh * 0.8; floorShadow.scale.set(Math.max(0.01, sh * 3.2), 1, 1); floorShadow.position.x = -RX + sh * 1.6;
      // phone
      const ph = S.phone ?? {}; const rg = ph.ring ?? 0; phoneG.position.set(1.6 + Math.sin(f * 2.6) * 0.004 * rg, 0.56, -1.92); handset.position.y = 0.13 + Math.abs(Math.sin(f * 2.6)) * 0.006 * rg + (ph.lift ?? 0) * 0.14; handset.rotation.set(0, 0, (ph.lift ?? 0) * 0.5 + Math.sin(f * 3.1) * 0.012 * (ph.buzz ?? 0)); handset.position.x = (ph.lift ?? 0) * -0.05;
      // photo (held in front of the camera when S.photoHeld > 0)
      const ph2 = S.photoHeld ?? 0; if (cam && ph2 > 0) { cam.getWorldDirection(tmpV); const tgt = cam.position.clone().addScaledVector(tmpV, S.photoDist ?? 0.42); tgt.y -= 0.02; tgt.x -= OFF.room;
        tmpM.lookAt(cam.position.clone().setX(cam.position.x - OFF.room), tgt, new THREE.Vector3(0, 1, 0)); tmpQ.setFromRotationMatrix(tmpM); tgt.sub(new THREE.Vector3(0, 0.08, 0).applyQuaternion(tmpQ)); photoG.position.lerpVectors(photoRest.p, tgt, ph2); photoG.quaternion.slerpQuaternions(photoRest.q, tmpQ, ph2); photoG.scale.setScalar(1 + ph2 * 0.0); }
      else { photoG.position.copy(photoRest.p); photoG.quaternion.copy(photoRest.q); }
      const sm = S.stamp ?? 0; stampMesh.visible = sm > 0; stampMesh.scale.setScalar(sm > 0 ? 1 + (1 - Math.min(1, sm)) * 2.2 : 1); stampMesh.material.opacity = Math.min(1, sm * 3); stampMesh.material.transparent = true;
      // pillow dent recovers slowly
      const dn = S.dent ?? 1; dent.scale.set(1 * dn + 0.01, 0.15 * dn + 0.001, 0.65 * dn + 0.01); dent.visible = dn > 0.02;
      const c = S.clock ?? { h: 12, m: 40, s: 0 }; setClock(wallClock, c.h, c.m, c.s);
    }
  };
  return { apply, OFF, SETS, wins, car, keyG, hall };
}
