/* Set 1 · 1890 · Punched cards.
   A vermilion studio. One 80-column card hangs in the light; its holes are real, cast real shadows, and spell the
   headline in Hollerith code (12-zone, 11-zone, 0-9 rows, sequence number in columns 73-80). Decks deal themselves
   across the set. The exit is one of the holes. */
H.def('cards', ({ renderer, H }) => {
  const T = THREE, U = H.U;
  const scene = new T.Scene(), BG = K.col('#e2462c');
  scene.background = BG; scene.fog = new T.Fog(BG.getHex(), 38, 96);
  const camera = new T.PerspectiveCamera(36, 1, 0.05, 220); scene.add(camera);
  scene.environment = K.env(renderer, { top: '#8f8378', bottom: '#3a2019', boxes: [{ p: [-14, 16, 12], s: [16, 12], i: 3.4 }, { p: [16, 7, 8], s: [8, 14], i: 1.2 }, { p: [2, 22, 2], s: [14, 14], i: 1.4 }] });
  K.lights(scene, { pos: [-11, 19, 15], target: [3, 3, -4], key: 2.7, amb: 0.5, sky: '#fff0e2', ground: '#e0553a', extent: 24, far: 90, map: 2048 });

  const paint = K.std('#e8482d', 0.96);
  K.mesh(K.cove(220, 46, -14, 4.5, 70), paint, { to: scene, cast: false });

  /* photographs, cut out and stood in the set like stage flats: the 1940 census puncher, and the machines of her trade */
  const flats = [
    K.flat('img/c/puncher', { h: 11.6, p: [13.6, 0, -7.6], flip: true, ry: -0.2, face: 0.45, to: scene }),
    K.flat('img/c/keypunch', { h: 5.0, p: [10.0, 0, -5.6], ry: -0.15, face: 0.5, to: scene }),
    K.flat('img/c/tabulator', { h: 8.4, p: [9.8, 0, -13.0], face: 0.5, to: scene }),
    K.flat('img/c/sorter', { h: 5.6, p: [19.6, 0, -9.6], ry: -0.5, face: 0.5, to: scene })
  ];

  /* ---- the card ---- */
  const CW = 7.375, CHh = 3.25, ROWY = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3.0], colX = (c) => 0.2515 + c * 0.087;
  const code = (ch) => { const u = ch.toUpperCase(), A = u.charCodeAt(0) - 65;
    if (u >= '0' && u <= '9') return [2 + +u]; if (A >= 0 && A < 9) return [0, 3 + A]; if (A >= 9 && A < 18) return [1, A - 6]; if (A >= 18 && A < 26) return [2, A - 14];
    if (u === '.') return [0, 5, 10]; if (u === ',') return [2, 5, 10]; if (u === '-') return [1]; if (u === '&') return [0]; return []; };
  const SAY = 'AI WRITES CODE. WE BUILD SOFTWARE THAT RUNS YOUR BUSINESS.';
  function cardTex(w, text, o = {}) {
    const s = w / CW, h = Math.round(CHh * s);
    const t = K.tex(w, h, (g) => {
      const r = 0.09 * s, R = K.rng(o.seed || 11);
      g.beginPath(); g.moveTo(0.25 * s, 0); g.lineTo(w - r, 0); g.quadraticCurveTo(w, 0, w, r); g.lineTo(w, h - r); g.quadraticCurveTo(w, h, w - r, h); g.lineTo(r, h); g.quadraticCurveTo(0, h, 0, h - r); g.lineTo(0, 0.433 * s); g.closePath();
      g.fillStyle = o.paper || '#ecdcae'; g.fill(); g.save(); g.clip();
      for (let i = 0; i < w * 1.1; i++) { g.strokeStyle = (R() < 0.5 ? 'rgba(255,250,228,' : 'rgba(120,88,40,') + (0.03 + R() * 0.06) + ')'; g.lineWidth = 0.5 + R() * s / 260; const x = R() * w, y = R() * h, a = (R() - 0.5) * 0.7, l = s * (0.05 + R() * 0.14); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      const eg = g.createLinearGradient(0, 0, 0, h); eg.addColorStop(0, 'rgba(120,70,20,0.10)'); eg.addColorStop(0.08, 'rgba(120,70,20,0)'); eg.addColorStop(0.92, 'rgba(120,70,20,0)'); eg.addColorStop(1, 'rgba(120,70,20,0.12)'); g.fillStyle = eg; g.fillRect(0, 0, w, h);
      /* the printed field: ten digit rows in every column, tiny column numbers under row 0 and row 9 */
      g.fillStyle = o.ink || 'rgba(168,52,30,0.82)'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '500 ' + 0.092 * s + 'px ' + K.MONO;
      for (let c = 0; c < 80; c++) for (let d = 0; d < 10; d++) g.fillText(String(d), colX(c) * s, ROWY[d + 2] * s);
      if (s > 120) { g.font = '500 ' + 0.046 * s + 'px ' + K.MONO; for (let c = 0; c < 80; c++) { g.fillText(String(c + 1), colX(c) * s, (ROWY[2] + 0.127) * s); g.fillText(String(c + 1), colX(c) * s, (ROWY[11] + 0.125) * s); } }
      g.fillRect(0.2 * s, 0.168 * s, w - 0.4 * s, Math.max(1, s * 0.006));
      g.textAlign = 'left'; g.font = '600 ' + 0.05 * s + 'px ' + K.SANS; g.save(); g.translate(0.09 * s, 2.9 * s); g.rotate(-Math.PI / 2); g.fillText('CODE.STORE  5081', 0, 0); g.restore();
      /* interpreted line across the top, as the keypunch would print it */
      const full = (text + ' '.repeat(80)).slice(0, 72).split('').concat((o.seq || '        ').split(''));
      g.textAlign = 'center'; g.fillStyle = 'rgba(28,22,16,0.92)'; g.font = '700 ' + 0.102 * s + 'px ' + K.MONO;
      full.forEach((ch, c) => { if (ch !== ' ') g.fillText(ch, colX(c) * s, 0.098 * s); });
      /* a clerk's rubber stamp, in the empty field to the right of the sentence: violet ink, a little uneven */
      if (o.stamp) { g.save(); g.translate(5.94 * s, 0.425 * s); g.rotate(-0.06); g.strokeStyle = g.fillStyle = 'rgba(78,46,150,0.66)'; g.lineWidth = Math.max(1, 0.011 * s); g.strokeRect(-0.5 * s, -0.17 * s, s, 0.34 * s); g.lineWidth = Math.max(1, 0.005 * s); g.strokeRect(-0.47 * s, -0.142 * s, 0.94 * s, 0.284 * s);
        g.textAlign = 'center'; g.font = '800 ' + 0.105 * s + 'px ' + K.SERIF; g.fillText('TABULATED', 0, -0.052 * s); g.font = '600 ' + 0.07 * s + 'px ' + K.MONO; g.fillText('JUN 2 1890 · D.C.', 0, 0.07 * s);
        g.fillStyle = o.paper || '#ecdcae'; for (let i = 0; i < 260; i++) { g.globalAlpha = 0.25 + R() * 0.5; g.fillRect((R() - 0.5) * s, (R() - 0.5) * 0.34 * s, s * (0.004 + R() * 0.02), s * (0.003 + R() * 0.006)); } g.globalAlpha = 1; g.restore(); }
      const holes = []; full.forEach((ch, c) => code(ch).forEach((ri) => holes.push([colX(c) * s, ROWY[ri] * s])));
      const hw = 0.0275 * s, hh = 0.0625 * s, e = Math.max(1, s * 0.006);
      g.fillStyle = 'rgba(70,34,10,0.30)'; holes.forEach(([x, y]) => g.fillRect(x - hw - e, y - hh - e, hw * 2 + e * 2, hh * 2 + e * 2));
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; holes.forEach(([x, y]) => g.fillRect(x - hw, y - hh, hw * 2, hh * 2));
      g.restore();
    });
    t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
  }
  const cardMat = (tex) => { const m = K.std('#ffffff', 0.84, 0, { map: tex, alphaTest: 0.5, side: T.DoubleSide }); m.alphaToCoverage = true; return m; };
  const depthMat = (tex) => new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  const bend = (x) => 0.024 * x * x;
  const heroGeo = new T.PlaneGeometry(CW, CHh, 48, 4); { const p = heroGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, bend(p.getX(i))); heroGeo.computeVertexNormals(); }
  const big = renderer.capabilities.maxTextureSize >= 4096 && Math.min(innerWidth, innerHeight) > 620;
  const heroTex = cardTex(big ? 4096 : 2048, SAY, { seq: '00000001', seed: 3, stamp: true });
  const hero = new T.Group(); hero.position.set(3.0, 5.0, 0); hero.rotation.set(-0.06, -0.42, 0.04, 'YXZ'); scene.add(hero);
  const card = K.mesh(heroGeo, cardMat(heroTex), { to: hero }); card.customDepthMaterial = depthMat(heroTex);
  const light = K.mesh(heroGeo, K.portalMat(U, K.col('#ff00b0')), { p: [0, 0, -0.012], to: hero, cast: false, receive: false });
  /* the chads still falling out of the card */
  const HOLES = []; (SAY + ' '.repeat(80)).slice(0, 72).split('').concat('00000001'.split('')).forEach((ch, c) => code(ch).forEach((ri) => HOLES.push([colX(c) - CW / 2, CHh / 2 - ROWY[ri]])));
  const NCH = 80, fall = new T.InstancedMesh(new T.BoxGeometry(0.055, 0.125, 0.012), K.std('#f4e6bb', 0.85), NCH), Rf = K.rng(19), fl = []; fall.castShadow = true; fall.frustumCulled = false; scene.add(fall);
  for (let i = 0; i < NCH; i++) fl.push({ h: HOLES[(Rf() * HOLES.length) | 0], s: Rf(), v: 0.5 + Rf(), a: Rf() * 6.28, d: 0.6 + Rf() * 1.4 });
  /* the exit: the lower punch of the N in RUNS */
  const exitCol = SAY.indexOf('RUNS') + 2, hx = colX(exitCol) - CW / 2, holeL = new T.Vector3(hx, CHh / 2 - ROWY[7], bend(hx));
  hero.updateMatrixWorld(true);
  const hole = holeL.clone().applyMatrix4(hero.matrixWorld), nrm = new T.Vector3(0, 0, 1).transformDirection(hero.matrixWorld);
  const cx = hero.position.clone(), xax = new T.Vector3(1, 0, 0).transformDirection(hero.matrixWorld);
  const at = (d, up = 0) => [hole.x + nrm.x * d, hole.y + nrm.y * d + up, hole.z + nrm.z * d];

  /* ---- decks, and the ribbon of cards dealt from one to the other ---- */
  const WORDS = ['PAYROLL 0447 HOURS 38.5 RATE 1.25', 'LEDGER ACCT 20417 DEBIT 118.40', 'CENSUS ED 31-1204 SHEET 7B LINE 44', 'INVENTORY PART 6-22815 QTY 0240 BIN C7'];
  const vTex = WORDS.map((w, i) => cardTex(1024, w, { seq: String(1000 + i * 37).padStart(8, '0'), seed: 20 + i }));
  const vMat = vTex.map(cardMat), flat = new T.PlaneGeometry(CW, CHh);
  const M = 72, per = Math.ceil(M / 3), ribbons = vMat.slice(0, 3).map((m, i) => { const im = new T.InstancedMesh(flat, m, per); im.castShadow = true; im.receiveShadow = true; im.customDepthMaterial = depthMat(vTex[i]); im.frustumCulled = false; scene.add(im); return im; });
  const edge = K.tex(64, 256, (g) => { for (let y = 0; y < 256; y++) { const v = 196 + ((y * 7919) % 5) * 9 + (y % 2) * 14; g.fillStyle = 'rgb(' + v + ',' + (v - 16) + ',' + (v - 66) + ')'; g.fillRect(0, y, 64, 1); } }, { repeat: [1, 6] });
  const sideM = K.std('#ffffff', 0.9, 0, { map: edge }), topM = K.std('#ecdcae', 0.85), steel = K.std('#2c2622', 0.42, 0.7);
  const brassM = K.std('#c9a24a', 0.3, 0.9), plateM = K.std('#ffffff', 0.35, 0.6, { map: K.tex(512, 72, (g) => { g.fillStyle = '#c9a24a'; g.fillRect(0, 0, 512, 72); g.fillStyle = '#2a1f0a'; g.font = '700 30px ' + K.MONO; g.textBaseline = 'middle'; g.fillText('FEED HOPPER · 2000 CARDS', 16, 38); }) });
  /* ---- wood, metal, cloth and paper for the hardware and for the clerk's things ---- */
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const woodT = K.tex(512, 512, (g) => { const R = K.rng(41); g.fillStyle = '#8b5a30'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1100; i++) { const y = R() * 512, x = R() * 512 - 100, l = 80 + R() * 380; g.strokeStyle = (R() < 0.55 ? 'rgba(52,28,10,' : 'rgba(206,150,92,') + (0.05 + R() * 0.15) + ')'; g.lineWidth = 0.6 + R() * 1.8; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + (R() - 0.5) * 6, x + l * 0.7, y + (R() - 0.5) * 6, x + l, y + (R() - 0.5) * 4); g.stroke(); }
    for (let k = 0; k < 2; k++) { const kx = R() * 512, ky = R() * 512; for (let r = 3; r < 20; r += 3) { g.strokeStyle = 'rgba(48,26,10,0.18)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(kx, ky, r * 2.6, r, 0, 0, 7); g.stroke(); } } }, { repeat: [1, 1] });
  woodT.anisotropy = aniso;
  const oak = K.std('#ffffff', 0.58, 0, { map: woodT }), walnut = K.std('#8f6a52', 0.42, 0, { map: woodT }), cloth = K.std('#24392f', 0.93), leather = K.std('#5a3520', 0.6), japan = K.std('#15120f', 0.28, 0.5), manila = K.std('#d9b98a', 0.9), inkM = K.std('#0a0d22', 0.12, 0.1, { envMapIntensity: 1.5 });
  /* clear glass: next to nothing seen face-on, bright where it turns away or catches a light */
  const glass = (a0, a1) => { const m = new T.MeshStandardMaterial({ color: '#dff0f4', roughness: 0.04, metalness: 0, transparent: true, depthWrite: false, envMapIntensity: 1.5 }); m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.4); vec3 spc = reflectedLight.directSpecular + reflectedLight.indirectSpecular; gl_FragColor = vec4(spc + diffuseColor.rgb * (0.18 + 0.5 * fr), clamp(mix(' + a0.toFixed(2) + ', ' + a1.toFixed(2) + ', fr) + dot(spc, vec3(0.3)), 0.0, 1.0));'); }; m.customProgramCacheKey = () => 'cards-glass' + a0 + a1; return m; };
  const glassM = glass(0.1, 0.75), paneM = glass(0.03, 0.4);
  const lab = (w, h, draw) => { const t = K.tex(w, h, draw); t.anisotropy = aniso; return t; }, paperM = (t, extra) => K.std('#ffffff', 0.86, 0, Object.assign({ map: t }, extra || {}));
  /* weld a prop's fixed parts into one mesh per material: the same picture for a fraction of the draw calls */
  const weld = (root, skip = []) => { root.updateMatrixWorld(true); const inv = new T.Matrix4().copy(root.matrixWorld).invert(), bins = new Map(), m4w = new T.Matrix4();
    const under = (o) => { for (let p = o; p; p = p.parent) if (skip.includes(p)) return true; return false; };
    root.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || under(o)) return; const key = o.material.uuid + (o.castShadow ? 'c' : '-') + (o.receiveShadow ? 'r' : '-') + o.renderOrder; if (!bins.has(key)) bins.set(key, []); bins.get(key).push(o); });
    bins.forEach((list) => { if (list.length < 2) return; let n = 0; const parts = list.map((o) => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(m4w.multiplyMatrices(inv, o.matrixWorld)); n += g.attributes.position.count; return g; });
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), UV = new Float32Array(n * 2); let k = 0; parts.forEach((g) => { P.set(g.attributes.position.array, k * 3); N.set(g.attributes.normal.array, k * 3); if (g.attributes.uv) UV.set(g.attributes.uv.array, k * 2); k += g.attributes.position.count; g.dispose(); });
      const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(P, 3)); mg.setAttribute('normal', new T.BufferAttribute(N, 3)); mg.setAttribute('uv', new T.BufferAttribute(UV, 2));
      const m = new T.Mesh(mg, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; m.renderOrder = list[0].renderOrder; list.forEach((o) => o.parent.remove(o)); root.add(m); }); };
  const rivetG = new T.SphereGeometry(0.042, 10, 6);
  const A = new T.Vector3(9.5, 0, -10.6), B = new T.Vector3(17.5, 0, 1.2);
  const deck = (pos, yaw) => { const g = new T.Group(); g.position.copy(pos); g.rotation.y = yaw; scene.add(g);
    K.mesh(K.rbox(CW + 1.1, 0.34, CHh + 1.0, 0.08), steel, { p: [0, 0.17, 0], to: g });
    [[-CW / 2 - 0.22, -0.9], [-CW / 2 - 0.22, 0.9], [CW / 2 + 0.22, -0.9], [CW / 2 + 0.22, 0.9]].forEach(([x, z]) => K.mesh(new T.CylinderGeometry(0.09, 0.09, 8.4, 12), steel, { p: [x, 4.4, z], to: g }));
    [[-CW / 2 - 0.22, -0.9], [-CW / 2 - 0.22, 0.9], [CW / 2 + 0.22, -0.9], [CW / 2 + 0.22, 0.9]].forEach(([x, z]) => { K.mesh(new T.CylinderGeometry(0.17, 0.17, 0.14, 18), brassM, { p: [x, 8.55, z], to: g }); K.mesh(new T.CylinderGeometry(0.2, 0.2, 0.08, 18), steel, { p: [x, 0.38, z], to: g }); });
    [-1, 1].forEach((sd) => K.mesh(new T.BoxGeometry(0.06, 0.5, CHh + 0.5), steel, { p: [sd * (CW / 2 + 0.1), 0.59, 0], to: g })); K.mesh(new T.PlaneGeometry(1.9, 0.26), plateM, { p: [0, 0.17, CHh / 2 + 0.512], to: g, cast: false }); K.blob(CW + 3.4, CHh + 3, { a: 0.3, to: g });
    const block = K.mesh(new T.BoxGeometry(CW, 1, CHh), [sideM, sideM, topM, topM, sideM, sideM], { to: g });
    const top = K.mesh(flat, vMat[3], { r: [-Math.PI / 2, 0, 0], to: g, cast: false }); weld(g); return { g, block, top }; };
  const dA = deck(A, -0.2), dB = deck(B, -1.1);
  const lay = (d, h) => { d.block.scale.y = h; d.block.position.y = 0.34 + h / 2; d.top.position.y = 0.345 + h; };
  /* loose cards and chads on the floor */
  const fv = new T.Vector3(), loose = new T.InstancedMesh(flat, vMat[1], 6), chads = new T.InstancedMesh(new T.BoxGeometry(0.055, 0.012, 0.125), K.std('#f1e3b8', 0.9), 420), o3 = new T.Object3D(), Rn = K.rng(77);
  for (let i = 0; i < 6; i++) { o3.position.set(K.lerp(5, 19, Rn()), 0.02 + i * 0.004, K.lerp(-8, 2.5, Rn())); o3.rotation.set(-Math.PI / 2, 0, Rn() * 6.28); o3.scale.setScalar(1); o3.updateMatrix(); loose.setMatrixAt(i, o3.matrix); }
  for (let i = 0; i < 420; i++) { const a = Rn() * 6.28, d = Math.pow(Rn(), 0.7) * 5.2; o3.position.set(3.2 + Math.cos(a) * d * 1.5, 0.012, 1.4 + Math.sin(a) * d * 0.7); o3.rotation.set(0, Rn() * 6.28, 0); o3.updateMatrix(); chads.setMatrixAt(i, o3.matrix); }
  loose.receiveShadow = chads.receiveShadow = true; chads.castShadow = true; scene.add(loose, chads);

  /* ---- the clerk's things, life-size beside the cards (the units of this set are inches) ---- */
  const prop = (x, z, ry) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g; };
  /* a tally book, spine to the lens, a dip pen laid across it; in front, the inkwell with its lid thrown back, on a sheet of blotting paper */
  { const g = prop(7.1, -7.0, 0.14), BL = 6.9, BH = 1.12, BD = 4.6;
    const coverT = lab(512, 356, (c) => { const R = K.rng(5); c.fillStyle = '#24392f'; c.fillRect(0, 0, 512, 356); for (let i = 0; i < 5200; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)'; c.fillRect(R() * 512, R() * 356, 2, 1); }
      c.fillStyle = '#5a3520'; c.fillRect(0, 300, 512, 56); [[0, 1], [512, -1]].forEach(([x, d]) => { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + d * 86, 0); c.lineTo(x, 86); c.closePath(); c.fill(); });
      c.strokeStyle = 'rgba(214,176,92,0.85)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 297); c.lineTo(512, 297); c.moveTo(90, 0); c.lineTo(0, 90); c.moveTo(422, 0); c.lineTo(512, 90); c.stroke(); c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 3; c.strokeRect(24, 24, 464, 252);
      c.fillStyle = '#efe4c8'; c.fillRect(146, 88, 220, 124); c.strokeStyle = '#8a2b1f'; c.lineWidth = 3; c.strokeRect(154, 96, 204, 108); c.fillStyle = '#1d1a16'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 31px ' + K.SERIF; c.fillText('TALLY BOOK', 256, 134); c.font = 'italic 500 19px ' + K.SERIF; c.fillText('Eleventh Census, 1890', 256, 172); });
    K.mesh(new T.BoxGeometry(BL, 0.11, BD), cloth, { p: [0, 0.055, 0], to: g }); K.mesh(new T.BoxGeometry(BL - 0.42, BH - 0.22, BD - 0.4), [sideM, sideM, topM, topM, sideM, sideM], { p: [0, BH / 2, -0.12], to: g }); K.mesh(new T.BoxGeometry(BL, 0.11, BD), cloth, { p: [0, BH - 0.055, 0], to: g });
    K.mesh(new T.PlaneGeometry(BL, BD), K.std('#ffffff', 0.9, 0, { map: coverT }), { p: [0, BH + 0.003, 0], r: [-Math.PI / 2, 0, 0], to: g, cast: false });
    /* leather spine: raised bands, a red title piece tooled in gilt, the year at the tail */
    K.mesh(K.rbox(BL, BH, 0.34, 0.14, 4), leather, { p: [0, BH / 2, BD / 2 - 0.05], to: g }); const bandM = K.std('#6a4129', 0.5); [-2.75, -1.5, 1.5, 2.75].forEach((x) => K.mesh(K.rbox(0.16, BH + 0.03, 0.4, 0.06), bandM, { p: [x, BH / 2, BD / 2 - 0.04], to: g, cast: false }));
    const spT = lab(512, 150, (c) => { c.fillStyle = '#7d1f1a'; c.fillRect(0, 0, 512, 150); c.strokeStyle = '#d9b45c'; c.lineWidth = 5; c.strokeRect(10, 10, 492, 130); c.lineWidth = 2; c.strokeRect(20, 20, 472, 110); c.fillStyle = '#e2bf6a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 62px ' + K.SERIF; c.fillText('TALLY · DIST. 31', 256, 80); });
    K.mesh(new T.PlaneGeometry(2.5, 0.73), K.std('#ffffff', 0.5, 0.15, { map: spT }), { p: [0, BH / 2, BD / 2 + 0.125], to: g, cast: false });
    const yrT = lab(128, 80, (c) => { c.fillStyle = '#5a3520'; c.fillRect(0, 0, 128, 80); c.fillStyle = '#e2bf6a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 46px ' + K.SERIF; c.fillText('1890', 64, 43); });
    K.mesh(new T.PlaneGeometry(0.86, 0.54), K.std('#ffffff', 0.55, 0.15, { map: yrT }), { p: [2.12, BH / 2, BD / 2 + 0.125], to: g, cast: false });
    const iw = prop(4.3, -4.2, 0.55);
    K.mesh(new T.CylinderGeometry(0.8, 0.74, 1.0, 28), inkM, { p: [0, 0.74, 0], to: iw }); const gl = K.mesh(K.rbox(2.2, 1.45, 2.2, 0.22, 4), glassM, { p: [0, 0.73, 0], to: iw, receive: false }); gl.renderOrder = 2;
    K.mesh(new T.CylinderGeometry(0.56, 0.68, 0.26, 28), brassM, { p: [0, 1.57, 0], to: iw }); K.mesh(new T.CircleGeometry(0.47, 24), inkM, { p: [0, 1.703, 0], r: [-Math.PI / 2, 0, 0], to: iw, cast: false });
    const lid = new T.Group(); lid.position.set(0, 1.7, -0.58); lid.rotation.x = -1.95; iw.add(lid); K.mesh(new T.CylinderGeometry(0.58, 0.58, 0.1, 28), brassM, { p: [0, 0.05, 0.58], to: lid }); K.mesh(new T.SphereGeometry(0.12, 14, 10), brassM, { p: [0, 0.16, 0.58], to: lid }); K.mesh(new T.CylinderGeometry(0.06, 0.06, 0.5, 8), brassM, { p: [0, 0, 0], r: [0, 0, Math.PI / 2], to: lid, cast: false });
    const pen = new T.Group(); pen.position.set(-0.6, BH + 0.16, 0.3); pen.rotation.set(0, 0.36, -0.012); g.add(pen);
    K.mesh(new T.CylinderGeometry(0.1, 0.155, 4.9, 14), K.std('#5e1f1c', 0.3, 0.05, { envMapIntensity: 1.2 }), { r: [0, 0, Math.PI / 2], to: pen }); K.mesh(new T.CylinderGeometry(0.16, 0.14, 0.5, 14), brassM, { p: [2.68, 0, 0], r: [0, 0, Math.PI / 2], to: pen }); K.mesh(new T.ConeGeometry(0.13, 1.05, 10), K.std('#b9bcc2', 0.25, 0.95), { p: [3.44, 0, 0], r: [0, 0, -Math.PI / 2], s: [0.34, 1, 1], to: pen });
    K.blob(BL + 2.4, BD + 2.2, { a: 0.26, to: g }); K.blob(4.2, 4.2, { a: 0.24, to: iw });
    const blotT = lab(512, 352, (c) => { const R = K.rng(23); c.fillStyle = '#e3bfb0'; c.fillRect(0, 0, 512, 352); for (let i = 0; i < 2600; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,240,232,0.10)' : 'rgba(120,70,60,0.07)'; c.fillRect(R() * 512, R() * 352, 1 + R() * 9, 1); }
      for (let i = 0; i < 16; i++) { const x = 60 + R() * 400, y = 50 + R() * 250, r = 3 + Math.pow(R(), 2.2) * 26, gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(26,22,70,0.85)'); gr.addColorStop(0.7, 'rgba(40,34,96,0.55)'); gr.addColorStop(1, 'rgba(40,34,96,0)'); c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, r * (1 + R() * 0.5), r, R() * 3, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(36,30,90,0.38)'; c.lineWidth = 2.2; for (let l = 0; l < 4; l++) { c.beginPath(); let x = 300 - R() * 40, y = 90 + l * 46; c.moveTo(x, y); for (let k = 0; k < 16; k++) { x -= 9 + R() * 8; c.quadraticCurveTo(x + 6, y - 12 - R() * 10, x, y + (R() - 0.5) * 8); } c.stroke(); } });
    K.mesh(new T.PlaneGeometry(5.6, 3.85), K.std('#ffffff', 1, 0, { map: blotT }), { p: [0.5, 0.012, 0.3], r: [-Math.PI / 2, 0, 0.12], to: iw, cast: false }); weld(g); weld(iw); }
  /* a pencil, cedar and brass */
  { const g = prop(8.0, -3.9, 0.3); g.position.y = 0.13; const r2 = [0, 0, Math.PI / 2];
    K.mesh(new T.CylinderGeometry(0.135, 0.135, 5.6, 6), K.std('#1f4a3a', 0.32, 0.05, { envMapIntensity: 1.1 }), { r: r2, to: g }); K.mesh(new T.CylinderGeometry(0.135, 0.03, 0.62, 6), K.std('#d7a86e', 0.8), { p: [3.11, 0, 0], r: r2, to: g }); K.mesh(new T.ConeGeometry(0.032, 0.16, 6), K.std('#26262a', 0.4, 0.3), { p: [3.5, 0, 0], r: [0, 0, -Math.PI / 2], to: g, cast: false });
    K.mesh(new T.CylinderGeometry(0.15, 0.15, 0.42, 14), brassM, { p: [-3.0, 0, 0], r: r2, to: g }); K.mesh(new T.CylinderGeometry(0.13, 0.13, 0.3, 14), K.std('#c7756b', 0.9), { p: [-3.36, 0, 0], r: r2, to: g }); g.children.forEach((o) => (o.castShadow = false)); }
  /* a rubber stamp standing on its violet pad, the tin's lid thrown back; a card it has just marked */
  { const g = prop(10.5, -3.2, -0.42);
    const padT = lab(512, 304, (c) => { c.fillStyle = '#efe6cd'; c.fillRect(0, 0, 512, 304); c.strokeStyle = '#3b2a6b'; c.lineWidth = 6; c.strokeRect(14, 14, 484, 276); c.lineWidth = 2; c.strokeRect(26, 26, 460, 252); c.fillStyle = '#3b2a6b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 66px ' + K.SERIF; c.fillText('INKING PAD', 256, 112); c.font = '700 30px ' + K.MONO; c.fillText('No. 2  ·  VIOLET', 256, 180); c.font = 'italic 500 24px ' + K.SERIF; c.fillText('for rubber stamps · keep the lid shut', 256, 236); });
    K.mesh(K.rbox(4.4, 0.55, 2.9, 0.09), japan, { p: [0, 0.275, 0], to: g }); K.mesh(new T.BoxGeometry(3.86, 0.06, 2.36), K.std('#3b2a6b', 1), { p: [0, 0.555, 0], to: g, cast: false }); K.mesh(K.frame(4.16, 2.66, 0.08, 0.14, 0.03), K.std('#c9a24a', 0.35, 0.8), { p: [0, 0.555, 0], r: [-Math.PI / 2, 0, 0], to: g, cast: false });
    const lid = new T.Group(); lid.position.set(0, 0.5, -1.47); lid.rotation.x = -1.92; g.add(lid); K.mesh(K.rbox(4.4, 0.26, 2.9, 0.09), japan, { p: [0, 0.13, 1.45], to: lid }); K.mesh(new T.PlaneGeometry(3.7, 2.2), paperM(padT), { p: [0, -0.004, 1.45], r: [Math.PI / 2, 0, 0], to: lid, cast: false });
    const st = new T.Group(); st.position.set(-0.75, 0.585, 0.12); st.rotation.y = 0.32; g.add(st);
    K.mesh(new T.BoxGeometry(2.36, 0.12, 0.8), K.std('#7a1f1c', 0.9), { p: [0, 0.06, 0], to: st }); K.mesh(K.rbox(2.5, 0.62, 0.94, 0.06), walnut, { p: [0, 0.43, 0], to: st });
    K.mesh(new T.LatheGeometry([[0.5, 0], [0.52, 0.08], [0.42, 0.2], [0.24, 0.5], [0.2, 0.95], [0.3, 1.35], [0.46, 1.7], [0.5, 2.0], [0.44, 2.25], [0.26, 2.4], [0, 2.44]].map(([r, y]) => new T.Vector2(r, y)), 28), K.std('#5a3a28', 0.3, 0, { map: woodT, envMapIntensity: 1.1 }), { p: [0, 0.74, 0], to: st });
    const ixT = lab(256, 52, (c) => { c.fillStyle = '#efe6cd'; c.fillRect(0, 0, 256, 52); c.fillStyle = '#231a12'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 30px ' + K.MONO; c.fillText('TABULATED', 128, 28); }); K.mesh(new T.PlaneGeometry(1.9, 0.38), paperM(ixT), { p: [0, 0.43, 0.475], to: st, cast: false });
    const mk = lab(512, 180, (c) => { c.clearRect(0, 0, 512, 180); c.strokeStyle = c.fillStyle = 'rgba(78,46,150,0.8)'; c.lineWidth = 7; c.strokeRect(8, 8, 496, 164); c.lineWidth = 3; c.strokeRect(22, 22, 468, 136); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 62px ' + K.SERIF; c.fillText('TABULATED', 256, 68); c.font = '600 38px ' + K.MONO; c.fillText('JUN 2 1890 · D.C.', 256, 124); });
    K.mesh(flat, vMat[2], { p: [1.0, 0.022, 3.6], r: [-Math.PI / 2, 0, 0.22], to: g, cast: false }); K.mesh(new T.PlaneGeometry(1.9, 0.67), new T.MeshStandardMaterial({ map: mk, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }), { p: [2.6, 0.03, 4.3], r: [-Math.PI / 2, 0, 0.14], to: g, cast: false });
    K.blob(6.4, 5.2, { a: 0.26, p: [0, 0, -0.4], to: g }); weld(g); }
  /* an oak card tray, half out of frame: cards on edge, a guide card for every state with its tab */
  { const g = prop(14.7, -1.3, -0.62), TW = 8.5, TD = 7.2, TH = 3.5, y0 = 0.3 + CHh / 2;
    K.mesh(K.rbox(TW, 0.3, TD, 0.05), oak, { p: [0, 0.15, 0], to: g }); [-1, 1].forEach((d) => K.mesh(K.rbox(0.34, TH, TD, 0.05), oak, { p: [d * (TW / 2 - 0.17), TH / 2, 0], to: g })); K.mesh(K.rbox(TW, TH, 0.34, 0.05), oak, { p: [0, TH / 2, -(TD / 2 - 0.17)], to: g }); K.mesh(K.rbox(TW, 2.0, 0.34, 0.05), oak, { p: [0, 1.0, TD / 2 - 0.17], to: g });
    const hT = lab(256, 76, (c) => { c.fillStyle = '#efe6cd'; c.fillRect(0, 0, 256, 76); c.fillStyle = '#231a12'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 40px ' + K.MONO; c.fillText('ALA — COLO', 128, 40); });
    K.mesh(new T.PlaneGeometry(2.7, 0.8), paperM(hT), { p: [0, 1.25, TD / 2 + 0.006], to: g, cast: false }); K.mesh(K.frame(2.92, 1.02, 0.05, 0.11, 0.05), brassM, { p: [0, 1.25, TD / 2 + 0.02], to: g, cast: false }); K.mesh(new T.CylinderGeometry(0.07, 0.07, 0.22, 10), brassM, { p: [0, 0.5, TD / 2 + 0.1], r: [Math.PI / 2, 0, 0], to: g }); K.mesh(new T.SphereGeometry(0.17, 16, 12), brassM, { p: [0, 0.5, TD / 2 + 0.24], to: g });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => K.mesh(rivetG, brassM, { p: [a * (TW / 2 - 0.5), b > 0 ? 1.7 : 0.35, TD / 2 + 0.004], s: 1.6, to: g, cast: false }));
    K.mesh(new T.BoxGeometry(CW, CHh, 5.4), [topM, topM, sideM, topM, K.std('#2e2318', 0.9), topM], { p: [0, y0, -0.55], to: g }); K.mesh(flat, vMat[2], { p: [0, y0, 2.156], to: g, cast: false });
    const NM = ['ALABAMA', 'ARIZONA', 'ARKANSAS', 'CALIFORNIA', 'COLORADO'], tabM = paperM(lab(256, 380, (c) => { c.fillStyle = '#e6cfa0'; c.fillRect(0, 0, 256, 380); c.fillStyle = '#231a12'; c.textAlign = 'center'; c.textBaseline = 'middle'; NM.forEach((nm, i) => { let fs = 34; c.font = '700 ' + fs + 'px ' + K.MONO; fs *= Math.min(1, 228 / c.measureText(nm).width); c.font = '700 ' + fs + 'px ' + K.MONO; c.fillText(nm, 128, i * 76 + 40); }); }));
    NM.forEach((nm, i) => { const z = 2.0 - i * 1.12, x = -2.75 + i * 1.36, pg = new T.PlaneGeometry(1.5, 0.44), uv = pg.attributes.uv; for (let j = 0; j < 4; j++) uv.setY(j, uv.getY(j) > 0.5 ? 1 - i / 5 : 1 - (i + 1) / 5);
      K.mesh(new T.BoxGeometry(1.6, 0.62, 0.03), manila, { p: [x, 0.3 + CHh + 0.2, z], r: [(i % 2 ? 1 : -1) * 0.03, 0, 0], to: g }); K.mesh(pg, tabM, { p: [x, 0.3 + CHh + 0.25, z + 0.017], to: g, cast: false }); K.mesh(new T.BoxGeometry(CW, 0.05, 0.03), manila, { p: [0, 0.3 + CHh + 0.012, z], to: g, cast: false }); });
    K.blob(TW + 3.4, TD + 3.4, { a: 0.3, to: g }); weld(g); }
  /* on the wall, at the scale of the people in the photographs: the office regulator and the standing orders.
     On a phone the headline sits where the wall is, so they stay off it there. */
  const wall = new T.Group(), clock = new T.Group(), hH = new T.Group(), hM = new T.Group(), hS = new T.Group(), pend = new T.Group(); clock.position.set(8.2, 12.0, -13.84); scene.add(wall); wall.add(clock);
  { const oct = (r, d) => { const q8 = new T.CylinderGeometry(r, r, d, 8); q8.rotateY(Math.PI / 8); q8.rotateX(Math.PI / 2); return q8; }, blk = K.std('#17120e', 0.4, 0.2);
    const dialT = lab(512, 512, (c) => { c.clearRect(0, 0, 512, 512); c.fillStyle = '#f3ecd8'; c.beginPath(); c.arc(256, 256, 254, 0, 7); c.fill(); const gr = c.createRadialGradient(256, 256, 120, 256, 256, 256); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(90,70,40,0.18)'); c.fillStyle = gr; c.beginPath(); c.arc(256, 256, 254, 0, 7); c.fill();
      c.strokeStyle = '#1b1612'; c.lineWidth = 4; c.beginPath(); c.arc(256, 256, 236, 0, 7); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(256, 256, 213, 0, 7); c.stroke();
      for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 223 : 213; c.lineWidth = i % 5 ? 2 : 6; c.beginPath(); c.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); c.lineTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236); c.stroke(); }
      c.fillStyle = '#1b1612'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 46px ' + K.SERIF; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = i / 12 * Math.PI * 2; c.save(); c.translate(256 + Math.sin(a) * 174, 256 - Math.cos(a) * 174); c.rotate(a); c.fillText(n, 0, 0); c.restore(); });
      c.font = '600 18px ' + K.SERIF; c.fillText('REGULATOR', 256, 190); c.font = 'italic 500 15px ' + K.SERIF; c.fillText('eight day', 256, 332); });
    K.mesh(oct(1.56, 0.3), walnut, { to: clock }); K.mesh(oct(1.4, 0.12), K.std('#7a5540', 0.38, 0, { map: woodT }), { p: [0, 0, 0.2], to: clock }); K.mesh(new T.CircleGeometry(1.08, 56), K.std('#ffffff', 0.55, 0, { map: dialT, alphaTest: 0.5 }), { p: [0, 0, 0.264], to: clock, cast: false }); K.mesh(new T.TorusGeometry(1.11, 0.06, 10, 56), brassM, { p: [0, 0, 0.27], to: clock, cast: false });
    const hand = (grp, w, l, tail, z, m) => { const hg = new T.BoxGeometry(w, l + tail, 0.012); hg.translate(0, (l - tail) / 2, 0); K.mesh(hg, m, { to: grp, cast: false }); grp.position.z = z; clock.add(grp); };
    hand(hH, 0.085, 0.56, 0.12, 0.282, blk); hand(hM, 0.055, 0.9, 0.14, 0.296, blk); hand(hS, 0.018, 0.96, 0.24, 0.31, K.std('#8a2b1f', 0.4)); K.mesh(new T.CylinderGeometry(0.055, 0.055, 0.07, 14), brassM, { p: [0, 0, 0.3], r: [Math.PI / 2, 0, 0], to: clock, cast: false });
    K.mesh(new T.CircleGeometry(1.08, 40), paneM, { p: [0, 0, 0.33], to: clock, cast: false, receive: false }).renderOrder = 2;
    /* the drop case: a glazed door, and the pendulum swinging behind it */
    K.mesh(K.rbox(0.9, 0.55, 0.26, 0.05), walnut, { p: [0, -1.55, 0], to: clock }); K.mesh(K.rbox(1.34, 1.8, 0.3, 0.06), walnut, { p: [0, -2.3, 0], to: clock }); K.mesh(new T.PlaneGeometry(0.9, 1.3), K.std('#1a120c', 0.9), { p: [0, -2.28, 0.152], to: clock, cast: false }); K.mesh(K.frame(1.04, 1.44, 0.04, 0.07, 0.04), brassM, { p: [0, -2.28, 0.17], to: clock, cast: false });
    pend.position.set(0, -1.52, 0.165); clock.add(pend); const rod = new T.BoxGeometry(0.03, 1.1, 0.012); rod.translate(0, -0.55, 0); K.mesh(rod, brassM, { to: pend, cast: false }); K.mesh(new T.CylinderGeometry(0.2, 0.2, 0.04, 28), brassM, { p: [0, -1.12, 0.012], r: [Math.PI / 2, 0, 0], to: pend, cast: false });
    K.mesh(new T.PlaneGeometry(0.9, 1.3), paneM, { p: [0, -2.28, 0.2], to: clock, cast: false, receive: false }).renderOrder = 2; K.mesh(new T.ConeGeometry(0.15, 0.32, 8), walnut, { p: [0, -3.34, 0], r: [Math.PI, 0, 0], to: clock }); K.mesh(new T.SphereGeometry(0.07, 10, 8), brassM, { p: [0.4, -2.3, 0.2], to: clock, cast: false });
    const noteT = lab(512, 704, (c) => { c.fillStyle = '#efe5c9'; c.fillRect(0, 0, 512, 704); const R = K.rng(9); for (let i = 0; i < 900; i++) { c.fillStyle = 'rgba(120,90,40,' + R() * 0.05 + ')'; c.fillRect(R() * 512, R() * 704, 3 + R() * 30, 1 + R() * 2); }
      c.fillStyle = '#1d1712'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 21px ' + K.SERIF; c.fillText('DEPARTMENT OF THE INTERIOR', 256, 46); c.font = '800 42px ' + K.SERIF; c.fillText('ELEVENTH CENSUS', 256, 96); c.font = '700 25px ' + K.SERIF; c.fillText('OF THE UNITED STATES · 1890', 256, 138); c.fillRect(60, 166, 392, 4); c.fillRect(60, 174, 392, 1.5);
      c.font = '800 34px ' + K.SERIF; c.fillText('NOTICE', 256, 216); c.font = 'italic 600 24px ' + K.SERIF; c.fillText('to punching clerks', 256, 252); c.textAlign = 'left'; c.font = '500 22px ' + K.SERIF;
      ['1.  One card for every person', '     enumerated, and no more.', '2.  Punch each fact once, in', '     its own field of the card.', '3.  Prove the gang punch before', '     every enumeration district.', '4.  Seven hundred cards is a', '     fair day’s work.', '5.  Cards go to the tabulating', '     room in trays of 2,000.'].forEach((l, i) => c.fillText(l, 62, 304 + i * 32)); c.fillRect(60, 632, 392, 1.5); c.textAlign = 'center'; c.font = 'italic 500 19px ' + K.SERIF; c.fillText('By order of the Superintendent of Census', 256, 664); });
    K.mesh(new T.PlaneGeometry(2.56, 3.52), paperM(noteT), { p: [5.9, 12.8, -13.9], to: wall, cast: false }); K.mesh(K.frame(2.9, 3.86, 0.04, 0.2, 0.14), walnut, { p: [5.9, 12.8, -13.86], to: wall }); weld(clock, [hH, hM, hS, pend]); weld(pend); }

  /* fly-bys: a few cards crossing close to the lens, in front of the headline */
  const FLY = 5, fly = new T.InstancedMesh(flat, vMat[2], FLY); fly.frustumCulled = false; fly.layers.enable(2); fly.castShadow = false; camera.add(fly);

  const rail = K.rail([
    { k: 0, p: [cx.x - xax.x * 4.2 + nrm.x * 6.3, cx.y + 0.45, cx.z - xax.z * 4.2 + nrm.z * 6.3], l: [cx.x - xax.x * 2.5, cx.y, cx.z - xax.z * 2.5], f: 36 },
    { k: 0.3, p: [-7.2, 7.5, 21.5], l: [2.6, 5.7, -3], e: K.ease },
    { k: 0.62, p: [4.4, 5.8, 13.2], l: [3.0, 5.1, 0] },
    { k: 0.86, p: at(4.4, 0.2), l: [hole.x, hole.y, hole.z], f: 34 },
    { k: 1, p: at(0.5), l: at(-3), f: 30 }
  ]);
  const tan = new T.Vector3(), side = new T.Vector3(), nor = new T.Vector3(), yax = new T.Vector3(), pos = new T.Vector3(), up = new T.Vector3(0, 1, 0), m4 = new T.Matrix4(), q = new T.Quaternion(), ax = new T.Vector3(), pc = new T.Vector3(), phx = new T.Vector3(), phy = new T.Vector3();
  const APEX = 10.5;

  return {
    scene, camera, textDepth: 7, outStart: 0.42, irisAt: 0.3, shiftX: 0.16,
    portal() { hero.updateMatrixWorld(true); pc.copy(holeL).applyMatrix4(hero.matrixWorld); phx.set(1, 0, 0).transformDirection(hero.matrixWorld).multiplyScalar(0.0275); phy.set(0, 1, 0).transformDirection(hero.matrixWorld).multiplyScalar(0.0625); return { c: pc, hx: phx, hy: phy, round: 0 }; },
    update(k, t, dt, P) {
      const kk = K.clamp(k, 0, 1), calm = 1 - K.smooth(0.5, 0.86, kk);
      hero.position.y = 5.0 + Math.sin(t * 0.7) * 0.07 * calm;
      hero.rotation.set(-0.06 + (Math.sin(t * 0.5) * 0.016 + P.y * 0.04) * calm, -0.42 + (Math.cos(t * 0.4) * 0.022 + P.x * 0.07) * calm, 0.04, 'YXZ');
      light.material.uniforms.uMix.value = K.smooth(0.0, 0.55, P.kt);
      const hA = 5.4 - 2.6 * kk, hB = 1.3 + 2.6 * kk; lay(dA, hA); lay(dB, hB);
      const ay = 0.36 + hA, by = 0.36 + hB;
      for (let j = 0; j < M; j++) {
        const u = (j / M + t * 0.05) % 1, e = u;
        pos.set(K.lerp(A.x, B.x, e), K.lerp(ay, by, e) + 4 * APEX * e * (1 - e), K.lerp(A.z, B.z, e) + Math.sin(e * Math.PI) * 1.6);
        tan.set(B.x - A.x, by - ay + 4 * APEX * (1 - 2 * e), B.z - A.z + Math.cos(e * Math.PI) * Math.PI * 1.6).normalize();
        side.crossVectors(tan, up).normalize(); nor.crossVectors(side, tan).normalize();
        const lean = 0.3 * Math.sin(e * Math.PI) + 0.02, roll = Math.sin(e * 9 + j * 0.7 + t * 1.3) * 0.16 * Math.sin(e * Math.PI);
        q.setFromAxisAngle(side, -lean); tan.applyQuaternion(q); nor.applyQuaternion(q);
        q.setFromAxisAngle(tan, roll); nor.applyQuaternion(q); yax.crossVectors(nor, tan);
        const sc = K.smooth(0, 0.03, e) * K.smooth(1, 0.97, e);
        m4.makeBasis(tan, yax, nor); m4.scale(ax.set(sc, sc, sc)); m4.setPosition(pos);
        ribbons[j % 3].setMatrixAt((j / 3) | 0, m4);
      }
      ribbons.forEach((r) => (r.instanceMatrix.needsUpdate = true));
      for (let i = 0; i < FLY; i++) {
        const per2 = 7.5 + i * 1.7, ph = ((t + 3) / per2 + i * 0.37) % 1, u = ph / 0.3, on = u < 1 && kk > 0.14 && kk < 0.7 ? 1 : 0;
        o3.position.set(K.lerp(-6.5, 7.5, u), (i % 2 ? 1 : -1) * K.lerp(2.3, 1.7, u) + (i % 2 ? 0.2 : -0.3), K.lerp(-3.6, -9.5, u));
        o3.rotation.set(1.1 + u * 2.2 + i, 0.5 + u * 1.6 * (i % 2 ? 1 : -1), i * 1.3 + u); o3.scale.setScalar(on * 0.21); o3.updateMatrix(); fly.setMatrixAt(i, o3.matrix);
      }
      fly.instanceMatrix.needsUpdate = true;
      /* chads: punched out along the card's normal, then gravity, then they lie where they land */
      for (let i = 0; i < NCH; i++) { const q = fl[i], u = (t * 0.22 * q.v + q.s) % 1, tau = u * 2.2; fv.set(q.h[0], q.h[1], bend(q.h[0]) + 0.02).applyMatrix4(hero.matrixWorld);
        const y = Math.max(0.012, fv.y - 4.6 * tau * tau); o3.position.set(fv.x + nrm.x * q.d * tau + Math.sin(q.a) * tau * 0.4, y, fv.z + nrm.z * q.d * tau + Math.cos(q.a) * tau * 0.4);
        const air = y > 0.02 ? 1 : 0; o3.rotation.set(air ? tau * 7 + q.a : Math.PI / 2, q.a + tau * 3 * air, air ? tau * 5 : 0); o3.scale.setScalar(K.smooth(0, 0.02, u) * K.smooth(1, 0.94, u) * (kk < 0.9 ? 1 : 0)); o3.updateMatrix(); fall.setMatrixAt(i, o3.matrix); }
      fall.instanceMatrix.needsUpdate = true;
      /* small motions: the regulator ticks, and its pendulum swings behind the glass */
      wall.visible = !P.mobile;
      const sec = Math.floor(t) + K.out(K.clamp((t % 1) / 0.14)), mn = 41 + sec / 60; hS.rotation.z = -sec / 60 * 6.2832; hM.rotation.z = -mn / 60 * 6.2832; hH.rotation.z = -(8 + mn / 60) / 12 * 6.2832; pend.rotation.z = Math.sin(t * Math.PI) * 0.17;
      K.aim(camera, rail(kk), P, 1 - K.smooth(0.66, 0.98, kk)); K.faceFlats(flats, camera);
    }
  };
});
