/* Set 6 · 2026 → now → next. Paris from a helicopter, four hundred metres up. No desks, no screens, nobody at work.
   The ground is an aerial photograph (IGN BD ORTHO, three zoom levels). On it stand the real buildings: 17,000 outlines
   with their heights and courtyards from OpenStreetMap, roofs cut from the same photograph, fronts drawn storey by storey.
   The tower is a lattice of about 1,700 members on its true profile. Trees are planted wherever the photograph is green.
   The agents are glass: four long legs and a prompt. Each one reads something off the map, types what it is doing,
   and puts the answer back as a pink pin.
   2026  the town runs itself, briskly.
   Now   it runs away with itself: prompts go red, pins land anywhere, trucks drive into the river, one agent climbs the tower.
   Next  everything sinks, the air turns pink, and the strokes that are left settle into code.store. */
H.def('city', ({ renderer, H, P: P0 }) => {
  const T = THREE, D = window.PARIS || { roads: [], water: [], green: [] }, M = 0.01, small = Math.min(innerWidth, innerHeight) < 620;
  const scene = new T.Scene(), SKY = K.col('#cfe1ee'), SMOG = K.col('#eed3a8'), PINK = K.col('#ff00b0'), bg = SKY.clone();
  scene.background = bg; scene.fog = new T.FogExp2(bg.getHex(), 0.0085);
  const camera = new T.PerspectiveCamera(36, 1, 0.08, 900);
  scene.environment = K.env(renderer, { top: '#dce9f5', bottom: '#8d908e', boxes: [{ p: [22, 44, 22], s: [34, 34], i: 5 }, { p: [-30, 12, -10], s: [12, 18], i: 1.2 }, { p: [0, 30, -26], s: [34, 10], i: 1.6 }] });
  /* the sun stands where it stood for the photograph: south-east, high */
  const LO = new T.Vector3(0.46, 0.76, 0.46).normalize().multiplyScalar(64);
  const L = K.lights(scene, { pos: LO.toArray(), target: [0, 0, 0], key: 3.3, amb: 0.95, sky: '#eaf3ff', ground: '#b5ae9f', extent: small ? 10 : 13, far: 150, map: small ? 2048 : 4096, nbias: 0.012, bias: -0.0004 });
  L.key.color.set('#fff4e2');
  const world = new T.Group(); scene.add(world);
  const o3 = new T.Object3D(), va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3(), vt = new T.Vector3(), UP = new T.Vector3(0, 1, 0), col = new T.Color();
  const inst = (geo, mat, n, cast = true, to = world) => { const m = new T.InstancedMesh(geo, mat, n); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; to.add(m); return m; };
  const put = (m, i, x, y, z, s = 1, rx = 0, ry = 0, rz = 0) => { o3.position.set(x, y, z); o3.rotation.set(rx, ry, rz); typeof s === 'number' ? o3.scale.setScalar(Math.max(1e-5, s)) : o3.scale.set(Math.max(1e-5, s[0]), Math.max(1e-5, s[1]), Math.max(1e-5, s[2])); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); };
  const strut = (m, i, A, B, s) => { vt.subVectors(B, A); const len = vt.length(); o3.position.copy(A).addScaledVector(vt, 0.5); o3.quaternion.setFromUnitVectors(UP, vt.normalize()); o3.scale.set(Math.max(1e-5, s), Math.max(1e-5, len), Math.max(1e-5, s)); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); };
  const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  const ll = (lat, lon) => [(lon - 2.3522) * 732.44, -(lat - 48.8566) * 1105.4];
  const EF = ll(48.85837, 2.29448), TROT = 0.775;

  /* ---------- the photograph on the ground, and on every roof ---------- */
  const PH = { a: [-50.2, -9.4, 16.4], b: [-74, -34, 65.6], c: [-170, -130, 262.4] };
  const flatT = (c, lin) => K.tex(4, 4, (g) => { g.fillStyle = c; g.fillRect(0, 0, 4, 4); }, { linear: lin });
  const gu = { tA: { value: flatT('#767b78') }, tB: { value: flatT('#767b78') }, tC: { value: flatT('#767b78') }, tW: { value: flatT('#000', true) }, rA: { value: new T.Vector3(...PH.a) }, rB: { value: new T.Vector3(...PH.b) }, rC: { value: new T.Vector3(...PH.c) }, uT: { value: 0 }, uWet: { value: 1 } };
  const photo = (rough, env) => { const m = K.std('#ffffff', rough, 0, { envMapIntensity: env });
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, gu);
      sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = `uniform sampler2D tA; uniform sampler2D tB; uniform sampler2D tC; uniform sampler2D tW; uniform vec3 rA; uniform vec3 rB; uniform vec3 rC; uniform float uT; uniform float uWet; varying vec3 vWp;
        float in01(vec2 p, float e) { vec2 q = min(p, 1.0 - p); return smoothstep(0.0, e, min(q.x, q.y)); }
        float cSh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float cNz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(cSh(i), cSh(i + vec2(1.0, 0.0)), f.x), mix(cSh(i + vec2(0.0, 1.0)), cSh(i + vec2(1.0, 1.0)), f.x), f.y); }\n` + sh.fragmentShader
        .replace('#include <map_fragment>', `vec2 pa = (vWp.xz - rA.xy) / rA.z, pb = (vWp.xz - rB.xy) / rB.z, pc = (vWp.xz - rC.xy) / rC.z;
          vec3 ph = texture2D(tC, vec2(pc.x, 1.0 - pc.y)).rgb; ph = mix(ph, texture2D(tB, vec2(pb.x, 1.0 - pb.y)).rgb, in01(pb, 0.02)); ph = mix(ph, texture2D(tA, vec2(pa.x, 1.0 - pa.y)).rgb, in01(pa, 0.03));
          float wet = texture2D(tW, vec2(pb.x, 1.0 - pb.y)).r * in01(pb, 0.01) * uWet;
          ph = mix(vec3(dot(ph, vec3(0.3, 0.59, 0.11))), ph, 1.22) * 1.16; ph = mix(ph, ph * vec3(0.6, 0.78, 0.8), wet);
          /* cloud shadows drift across the town */ vec2 cp = vWp.xz * 0.05 + vec2(uT * 0.014, uT * 0.005); ph *= 1.0 - 0.22 * smoothstep(0.5, 0.7, cNz(cp) * 0.62 + cNz(cp * 2.3 + 7.0) * 0.38) * uWet;
          diffuseColor.rgb *= max(ph, 0.0);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.07, wet);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n if (wet > 0.01) { vec2 rp = vec2(sin(vWp.x * 71.0 + vWp.z * 23.0 + uT * 1.7) + sin(vWp.z * 113.0 - uT * 2.1), sin(vWp.z * 67.0 - vWp.x * 31.0 + uT * 1.3) + sin(vWp.x * 127.0 + uT * 2.4)) * 0.03 * wet; normal = normalize(normal + (viewMatrix * vec4(rp.x, 0.0, rp.y, 0.0)).xyz); }`); };
    return m; };
  const groundM = photo(0.95, 0.4), roofM = photo(0.8, 0.5), outerM = K.std('#767b78', 0.95);
  K.mesh(new T.PlaneGeometry(PH.c[2], PH.c[2]), groundM, { p: [PH.c[0] + PH.c[2] / 2, 0, PH.c[1] + PH.c[2] / 2], r: [-Math.PI / 2, 0, 0], to: scene, cast: false });
  K.mesh(new T.PlaneGeometry(2600, 2600), outerM, { p: [0, -0.05, 0], r: [-Math.PI / 2, 0, 0], to: scene, cast: false });
  /* the photographs are decoded off the main thread, twice: flipped for the GPU, and small and upright for reading pixels */
  const loadEl = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res({ big: im, sm: im, el: true }); im.onerror = () => res(null); im.src = K.url(src); });
  const loadImg = async (src) => { try { const r = await fetch(K.url(src)); if (!r.ok) throw new Error(r.status); const blob = await r.blob(), big = await createImageBitmap(blob, Object.assign({ imageOrientation: 'flipY' }, small ? { resizeWidth: 2048, resizeHeight: 2048, resizeQuality: 'high' } : {})), sm = await createImageBitmap(blob, { resizeWidth: 1024, resizeHeight: 1024, resizeQuality: 'medium' }); return { big, sm }; } catch (e) { return loadEl(src); } };
  const photoTex = (q) => { const t = new T.Texture(q.big); t.flipY = !!q.el; t.colorSpace = T.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.needsUpdate = true; return t; };
  /* the Seine is found twice over: near its centre line on the plan, and river-coloured in the photograph. Where both agree, the ground is water. */
  const waterMask = (im) => { const n = 1024, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n, n); const src = g.getImageData(0, 0, n, n).data;
    g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 3.6 / PH.b[2] * n;
    D.water.forEach((w) => { if (w[0] !== 3) return; g.beginPath(); for (let i = 1; i < w.length; i += 2) { const x = (w[i] * M - PH.b[0]) / PH.b[2] * n, y = (w[i + 1] * M - PH.b[1]) / PH.b[2] * n; i === 1 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); });
    const m = g.getImageData(0, 0, n, n), d = m.data; for (let i = 0; i < d.length; i += 4) { const r = src[i], gg = src[i + 1], b = src[i + 2], s = r + gg + b, wet = d[i] > 128 && gg > r + 2 && b > r - 6 && gg - b < 26 && s > 80 && s < 380 ? 255 : 0; d[i] = d[i + 1] = d[i + 2] = wet; d[i + 3] = 255; }
    g.putImageData(m, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; return t; };

  /* ---------- sky ---------- */
  const TOPC = K.col('#7fb1de'), skyU = { uTop: { value: TOPC.clone() }, uHor: { value: bg }, uCloud: { value: 1 }, uT: { value: 0 } };
  const dome = new T.Mesh(new T.SphereGeometry(700, 48, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform float uCloud; uniform float uT; varying vec3 vD;
      float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float nz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + vec2(1.0, 1.0)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * nz(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }
      void main(){ vec3 d = normalize(vD); float h = max(d.y, 0.0); vec3 c = mix(uHor, uTop, 1.0 - exp(-h * 3.4));
        vec2 p = d.xz / (d.y + 0.18) * 1.35 + vec2(uT * 0.004, 0.0); float cl = smoothstep(0.5, 0.8, fbm(p)) * smoothstep(0.02, 0.22, h) * uCloud;
        c = mix(c, mix(uHor, vec3(1.0), 0.85), cl * 0.7); gl_FragColor = vec4(c, 1.0); }` }));
  dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);

  /* ---------- three kinds of front, drawn storey by storey (80 pixels to the metre) ---------- */
  const wrap = (t, v) => { t.wrapS = T.RepeatWrapping; t.wrapT = v ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.needsUpdate = true; return t; };
  const stone = (g, w, h, R) => { g.fillStyle = '#f4efe4'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 40) { g.fillStyle = 'rgba(120,105,80,0.11)'; g.fillRect(0, y, w, 2); } for (let i = 0; i < 2400; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(110,95,70,0.055)'; g.fillRect(R() * w, R() * h, 8 + R() * 50, 4 + R() * 24); } };
  const railing = (g, x, y, w, h) => { g.fillStyle = 'rgba(28,31,35,0.5)'; g.fillRect(x, y, w, h); g.fillStyle = '#1c1f23'; g.fillRect(x, y, w, 5); g.fillRect(x, y + h - 4, w, 4); for (let i = x; i < x + w; i += 9) g.fillRect(i, y, 2, h); };
  const pane = (g, x, y, w, h, R) => { g.fillStyle = '#2e3942'; g.fillRect(x, y, w, h); const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(170,200,222,0.42)'); gr.addColorStop(0.5, 'rgba(120,150,172,0.1)'); gr.addColorStop(1, 'rgba(0,0,0,0.12)'); g.fillStyle = gr; g.fillRect(x, y, w, h); if (R() < 0.6) { g.fillStyle = 'rgba(244,238,224,0.5)'; g.fillRect(R() < 0.5 ? x : x + w * 0.62, y, w * 0.38, h); } };
  const hausT = wrap(K.tex(1024, 2048, (g) => { const R = K.rng(7), top = 232; stone(g, 1024, 2048, R);
    /* zinc mansard with a dormer to each bay, chimney pots on the ridge */
    g.fillStyle = '#909ba8'; g.fillRect(0, 0, 1024, top); for (let x = 0; x < 1024; x += 26) { g.fillStyle = 'rgba(40,50,62,0.22)'; g.fillRect(x, 0, 2, top); } g.fillStyle = '#5b6570'; g.fillRect(0, 0, 1024, 12); g.fillStyle = '#b6703f'; for (let x = 40; x < 1024; x += 256) for (let i = 0; i < 5; i++) g.fillRect(x + i * 13, 0, 8, 16);
    g.fillStyle = '#fdfaf2'; g.fillRect(0, top, 1024, 14); g.fillStyle = 'rgba(50,42,32,0.55)'; g.fillRect(0, top + 14, 1024, 9);
    for (let b = 0; b < 4; b++) { const cx = b * 256 + 128; g.fillStyle = '#f1ecdf'; g.fillRect(cx - 52, 52, 104, top - 56); g.fillStyle = '#7d8793'; g.fillRect(cx - 58, 44, 116, 12); pane(g, cx - 38, 70, 76, top - 92, R); g.fillStyle = '#ece7da'; g.fillRect(cx - 2, 70, 4, top - 92);
      for (let f = 0; f < 6; f++) { const y0 = top + 23 + f * 248, wh = f === 4 ? 160 : 186, wy = y0 + (248 - wh) * 0.4;
        g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(cx - 60, wy - 12, 120, wh + 16); g.fillStyle = 'rgba(70,58,44,0.35)'; g.fillRect(cx - 60, wy + wh + 4, 120, 5); pane(g, cx - 46, wy, 92, wh, R); g.fillStyle = '#ece7da'; g.fillRect(cx - 2, wy, 4, wh); g.fillRect(cx - 46, wy + wh * 0.3, 92, 3);
        if (f !== 0 && f !== 3) railing(g, cx - 50, wy + wh - 70, 100, 70); } }
    /* the two long balconies: under the roof, and on the second floor */
    [0, 3].forEach((f) => { const wy = top + 23 + f * 248 + 62 * 0.4 + 186; g.fillStyle = '#fbf7ee'; g.fillRect(0, wy, 1024, 10); g.fillStyle = 'rgba(40,32,24,0.5)'; g.fillRect(0, wy + 10, 1024, 12); railing(g, 0, wy - 76, 1024, 76); });
    /* shops at street level */
    const sy = top + 23 + 6 * 248; g.fillStyle = '#ebe5d8'; g.fillRect(0, sy, 1024, 2048 - sy); g.fillStyle = 'rgba(40,32,24,0.45)'; g.fillRect(0, sy, 1024, 8);
    ['#7a2320', '#20483a', '#1d3054', '#2a2a2c'].forEach((c, b) => { const x = b * 256 + 14; g.fillStyle = '#1b2025'; g.fillRect(x, sy + 40, 228, 2048 - sy - 40); const gr = g.createLinearGradient(0, sy + 40, 0, 2048); gr.addColorStop(0, 'rgba(150,180,200,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = gr; g.fillRect(x, sy + 40, 228, 2048 - sy - 40); g.fillStyle = c; g.fillRect(x - 6, sy + 22, 240, 62); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(x + 40, sy + 44, 110 + R() * 40, 9); g.fillStyle = '#ece7da'; g.fillRect(x + 150, sy + 84, 5, 2048 - sy); });
    const sh = g.createLinearGradient(0, 900, 0, 2048); sh.addColorStop(0, 'rgba(20,24,34,0)'); sh.addColorStop(1, 'rgba(20,24,34,0.3)'); g.fillStyle = sh; g.fillRect(0, 900, 1024, 1148); }), false);
  const modT = wrap(K.tex(512, 512, (g) => { const R = K.rng(9); g.fillStyle = '#eef0f1'; g.fillRect(0, 0, 512, 512);
    for (let f = 0; f < 3; f++) { const y = f * 170.67; for (let b = 0; b < 4; b++) { const x = b * 128; g.fillStyle = '#34424f'; g.fillRect(x + 5, y + 46, 118, 112); const gr = g.createLinearGradient(0, y + 46, 0, y + 158); gr.addColorStop(0, 'rgba(176,206,228,0.5)'); gr.addColorStop(1, 'rgba(20,30,40,0.2)'); g.fillStyle = gr; g.fillRect(x + 5, y + 46, 118, 112); if (R() < 0.45) { g.fillStyle = 'rgba(240,236,222,0.42)'; g.fillRect(x + 5, y + 46, 118, 30 + R() * 50); } }
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, y + 40, 512, 6); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, y, 512, 5); } }), true);
  const monT = wrap(K.tex(1024, 2048, (g) => { const R = K.rng(11); stone(g, 1024, 2048, R);
    g.fillStyle = '#fdfaf2'; g.fillRect(0, 96, 1024, 22); g.fillStyle = 'rgba(50,42,32,0.5)'; g.fillRect(0, 118, 1024, 12); for (let x = 6; x < 1024; x += 22) { g.fillStyle = 'rgba(60,50,38,0.4)'; g.fillRect(x, 16, 7, 76); } g.fillStyle = '#fdfaf2'; g.fillRect(0, 6, 1024, 12);
    for (let b = 0; b < 2; b++) { const cx = b * 512 + 256; [[190, 620, 170], [900, 420, 150], [1420, 520, 190]].forEach(([y, h, w]) => { g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(cx - w / 2 - 16, y - 16, w + 32, h + 28); pane(g, cx - w / 2, y + w / 2, w, h - w / 2, R); g.fillStyle = '#2e3942'; g.beginPath(); g.arc(cx, y + w / 2, w / 2, Math.PI, 0); g.fill(); g.fillStyle = '#ece7da'; g.fillRect(cx - 3, y, 6, h); for (let i = 1; i < 4; i++) g.fillRect(cx - w / 2, y + h * i / 4, w, 4); g.fillStyle = 'rgba(60,50,38,0.25)'; g.fillRect(cx - 250, y - 30, 500, 6); });
      [-190, 190].forEach((dx) => { g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(cx + dx - 26, 150, 52, 1240); g.fillStyle = 'rgba(60,50,38,0.2)'; g.fillRect(cx + dx + 26, 150, 6, 1240); }); }
    const sh = g.createLinearGradient(0, 1200, 0, 2048); sh.addColorStop(0, 'rgba(20,24,34,0)'); sh.addColorStop(1, 'rgba(20,24,34,0.28)'); g.fillStyle = sh; g.fillRect(0, 1200, 1024, 848); }), false);
  const wallM = [K.std('#ffffff', 0.88, 0, { map: hausT, vertexColors: true, envMapIntensity: 0.45 }), K.std('#ffffff', 0.4, 0.15, { map: modT, vertexColors: true, envMapIntensity: 0.9 }), K.std('#ffffff', 0.9, 0, { map: monT, vertexColors: true, envMapIntensity: 0.45 })];
  const lin8 = (hex) => { const c = K.col(hex); return [Math.round(c.r * 255), Math.round(c.g * 255), Math.round(c.b * 255)]; };
  const PAL = [['#f3e9d4', '#eadfc6', '#f6f0e2', '#e4d9c3', '#efe2cc', '#dcd2c2', '#ecd9bb', '#f4f1ea'], ['#dfe4e9', '#c3cbd3', '#ebe6dc', '#97a2ae', '#cdbda8', '#b08268', '#7c8894', '#e9eef2'], ['#efe6d2', '#e8ddc6', '#f2ebdc', '#e3d8c0']].map((a) => a.map(lin8));
  const BAY = [0.032, 0.024, 0.064], PER = [4, 4, 2], VH = [0.256, 0.099, 0.256];

  /* ---------- the buildings: read in slices so no frame stalls ---------- */
  const HMX = -56, HMZ = -16, HMS = 28, HMN = 1024; let hmD = null;
  const hAt = (x, z) => { if (!hmD) return 0; const i = ((x - HMX) / HMS * HMN) | 0, j = ((z - HMZ) / HMS * HMN) | 0; return i < 0 || j < 0 || i >= HMN || j >= HMN ? 0 : hmD[(j * HMN + i) * 4] / 255 * 0.85; };
  const build = (buf) => new Promise((done) => {
    const hd = new Int32Array(buf, 0, 4), d = new Int16Array(buf, 16), NBu = hd[0], NV = hd[1], NH = hd[2] - hd[0], CX = -41, CZ = -2;
    const pos = new Float32Array(NV * 12), nor = new Float32Array(NV * 12), uv = new Float32Array(NV * 8), clr = new Uint8Array(NV * 12), idx = new Uint32Array(NV * 6), rp = new Float32Array(NV * 3), ri = new Uint32Array((NV + 2 * NH + 8) * 3);
    const hc = document.createElement('canvas'); hc.width = hc.height = HMN; const hg = hc.getContext('2d', { willReadFrequently: true }); hg.fillStyle = '#000'; hg.fillRect(0, 0, HMN, HMN); hg.globalCompositeOperation = 'lighten';
    let o = 0, b = 0, wv = 0, wi = 0, rv = 0, rt = 0, last = -1; const groups = [], chim = [], CHMAX = small ? 5000 : 22000;
    const step = () => { const t0 = performance.now();
      while (b < NBu && performance.now() - t0 < 6) {
        const h = d[o++] / 1000, base = d[o++] / 1000, st = d[o++], nr = d[o++], rings = [];
        for (let r = 0; r < nr; r++) { const n = d[o++], ring = []; for (let i = 0; i < n; i++) { const x = CX + d[o++] / 400, z = CZ + d[o++] / 400; ring.push(new T.Vector2(x, z)); } rings.push(ring); }
        if (st !== last) { groups.push([wi, st]); last = st; }
        const tint = PAL[st][Math.floor(hash(b, 3) * PAL[st].length)], u0 = Math.floor(hash(b, 4) * PER[st]) / PER[st];
        for (let r = 0; r < nr; r++) { const ring = rings[r], n = ring.length; for (let i = 0; i < n; i++) { const a = ring[i], c = ring[(i + 1) % n], dx = c.x - a.x, dz = c.y - a.y, len = Math.hypot(dx, dz); if (len < 1e-4) continue;
            const nx = dz / len, nz = -dx / len, bays = Math.round(len / BAY[st]), ua = bays ? u0 : 0.004, ub = bays ? u0 + bays / PER[st] : 0.03, vtop = st === 1 ? h / VH[1] : 1, vbot = st === 1 ? base / VH[1] : 1 - (h - base) / VH[st];
            const p = wv * 3, q = wv * 2; pos[p] = a.x; pos[p + 1] = base; pos[p + 2] = a.y; pos[p + 3] = c.x; pos[p + 4] = base; pos[p + 5] = c.y; pos[p + 6] = c.x; pos[p + 7] = h; pos[p + 8] = c.y; pos[p + 9] = a.x; pos[p + 10] = h; pos[p + 11] = a.y;
            for (let k = 0; k < 4; k++) { nor[p + k * 3] = nx; nor[p + k * 3 + 2] = nz; const dim = k < 2 && base < 0.01 ? 0.72 : 1; clr[p + k * 3] = tint[0] * dim; clr[p + k * 3 + 1] = tint[1] * dim; clr[p + k * 3 + 2] = tint[2] * dim; }
            uv[q] = ua; uv[q + 1] = vbot; uv[q + 2] = ub; uv[q + 3] = vbot; uv[q + 4] = ub; uv[q + 5] = vtop; uv[q + 6] = ua; uv[q + 7] = vtop;
            idx[wi++] = wv; idx[wi++] = wv + 2; idx[wi++] = wv + 1; idx[wi++] = wv; idx[wi++] = wv + 3; idx[wi++] = wv + 2; wv += 4;
            /* a chimney stack just inside the wall, across it, the way party walls carry them */
            if (st === 0 && base < 0.01 && len > 0.07 && len < 0.5 && chim.length < CHMAX && hash(wv, 9) < 0.4 && Math.abs((a.x + c.x) / 2 - EF[0]) < 13 && Math.abs((a.y + c.y) / 2 - EF[1]) < 11) chim.push([(a.x + c.x) / 2 - nx * 0.03, h, (a.y + c.y) / 2 - nz * 0.03, Math.atan2(-nz, nx)]); } }
        /* the roof: the outline itself, lifted to its height, wearing the photograph */
        const r0 = rv; rings.forEach((ring) => ring.forEach((p) => { rp[rv * 3] = p.x; rp[rv * 3 + 1] = h; rp[rv * 3 + 2] = p.y; rv++; }));
        let tris = []; try { tris = T.ShapeUtils.triangulateShape(rings[0], rings.slice(1)); } catch (e) { tris = []; }
        for (const f of tris) { const A = r0 + f[0], B = r0 + f[1], C = r0 + f[2], cr = (rp[B * 3] - rp[A * 3]) * (rp[C * 3 + 2] - rp[A * 3 + 2]) - (rp[B * 3 + 2] - rp[A * 3 + 2]) * (rp[C * 3] - rp[A * 3]); if (rt * 3 + 3 > ri.length) break; ri[rt * 3] = A; ri[rt * 3 + 1] = cr > 0 ? C : B; ri[rt * 3 + 2] = cr > 0 ? B : C; rt++; }
        const gv = Math.min(255, Math.round(h / 0.85 * 255)); hg.fillStyle = 'rgb(' + gv + ',' + gv + ',' + gv + ')'; hg.beginPath(); rings.forEach((ring) => { ring.forEach((p, i) => { const x = (p.x - HMX) / HMS * HMN, y = (p.y - HMZ) / HMS * HMN; i ? hg.lineTo(x, y) : hg.moveTo(x, y); }); hg.closePath(); }); hg.fill('evenodd');
        b++; }
      if (b < NBu) return setTimeout(step, 0);
      const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.BufferAttribute(pos.subarray(0, wv * 3), 3)); wg.setAttribute('normal', new T.BufferAttribute(nor.subarray(0, wv * 3), 3)); wg.setAttribute('uv', new T.BufferAttribute(uv.subarray(0, wv * 2), 2)); wg.setAttribute('color', new T.BufferAttribute(clr.subarray(0, wv * 3), 3, true)); wg.setIndex(new T.BufferAttribute(idx.subarray(0, wi), 1));
      groups.forEach(([s, st], i) => wg.addGroup(s, (i + 1 < groups.length ? groups[i + 1][0] : wi) - s, st)); wg.computeBoundingSphere();
      const walls = new T.Mesh(wg, wallM); walls.castShadow = walls.receiveShadow = true; walls.frustumCulled = false; world.add(walls);
      const rn = new Float32Array(rv * 3); for (let i = 0; i < rv; i++) rn[i * 3 + 1] = 1;
      const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rp.subarray(0, rv * 3), 3)); rg.setAttribute('normal', new T.BufferAttribute(rn, 3)); rg.setIndex(new T.BufferAttribute(ri.subarray(0, rt * 3), 1)); rg.computeBoundingSphere();
      const roofs = new T.Mesh(rg, roofM); roofs.receiveShadow = true; roofs.frustumCulled = false; world.add(roofs);
      { const cm = inst(new T.BoxGeometry(0.034, 0.026, 0.011), K.std('#e3d9c6', 0.9), chim.length, !small), pots = inst(new T.BoxGeometry(0.03, 0.007, 0.007), K.std('#b5673c', 0.8), chim.length, false); chim.forEach(([x, y, z, a], i) => { put(cm, i, x, y + 0.013, z, 1, 0, a, 0); put(pots, i, x, y + 0.0295, z, 1, 0, a, 0); }); cm.instanceMatrix.needsUpdate = true; pots.instanceMatrix.needsUpdate = true; }
      hmD = hg.getImageData(0, 0, HMN, HMN).data; H.cityStats = Object.assign(H.cityStats || {}, { buildings: NBu, walls: wv / 4, roofTris: rt, chimneys: chim.length }); done();
    }; step(); });
  /* trees stand wherever the photograph is tree-coloured and no building is */
  /* nothing grows in the river: within 60 m of its centre line is water */
  const inRiver = (x, z) => { const p = SEINE.pts; for (let i = 1; i < p.length; i++) { const ax = p[i - 1][0], az = p[i - 1][1], bx = p[i][0], bz = p[i][1]; if (Math.min(ax, bx) > x + 1 || Math.max(ax, bx) < x - 1 || Math.min(az, bz) > z + 1 || Math.max(az, bz) < z - 1) continue; const dx = bx - ax, dz = bz - az, u = K.clamp(((x - ax) * dx + (z - az) * dz) / Math.max(1e-6, dx * dx + dz * dz)); if (Math.hypot(x - ax - dx * u, z - az - dz * u) < 0.6) return true; } return false; };
  const plant = (im) => { const n = 1024, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data, list = [], st = small ? 8 : 5.4, cap = small ? 3500 : 9500;
    for (let y = 6; y < n - 6 && list.length < cap; y += st) for (let x = 6; x < n - 6; x += st) { const jx = Math.round(x + (hash(x, y) - 0.5) * st * 0.9), jy = Math.round(y + (hash(y, x + 9) - 0.5) * st * 0.9), i = (jy * n + jx) * 4, r = d[i], gr = d[i + 1], bl = d[i + 2], s = r + gr + bl; if (!(gr > r * 1.04 && gr > bl * 1.12 && s < 280 && s > 70)) continue; const wx = PH.a[0] + jx / n * PH.a[2], wz = PH.a[1] + jy / n * PH.a[2]; if (hAt(wx, wz) > 0.02 || Math.hypot(wx - EF[0], wz - EF[1]) < 0.85 || inRiver(wx, wz)) continue; list.push([wx, wz, r, gr, bl]); }
    const trees = inst(new T.IcosahedronGeometry(1, 1), K.std('#ffffff', 0.95, 0, { envMapIntensity: 0.3 }), list.length, !small);
    list.forEach(([x, z, r, gr, bl], i) => { const s = 0.034 + hash(i, 81) * 0.028; put(trees, i, x, s * 1.05 + 0.025, z, [s, s * (1.1 + hash(i, 82) * 0.4), s], hash(i, 83), hash(i, 84) * 6, 0); const v = 1.25 + hash(i, 85) * 0.5; trees.setColorAt(i, col.setRGB(r / 255, gr / 255, bl / 255, T.SRGBColorSpace).multiplyScalar(v)); });
    trees.instanceMatrix.needsUpdate = true; if (trees.instanceColor) trees.instanceColor.needsUpdate = true; H.cityStats = Object.assign(H.cityStats || {}, { trees: list.length }); };
  const pA = loadImg('img/paris-a.jpg'), pB = loadImg('img/paris-b.jpg'), pC = loadImg('img/paris-c.jpg'), pBld = new Promise((res) => setTimeout(() => { try { const bin = atob(window.PARIS_B || ''), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); window.PARIS_B = null; res(u8.length > 16 ? build(u8.buffer) : null); } catch (e) { console.warn('buildings', e); res(null); } }, 0));
  const pT = Promise.all([pC.then((q) => { if (q) gu.tC.value = photoTex(q); }), pB.then((q) => { if (!q) return; gu.tB.value = photoTex(q); try { gu.tW.value = waterMask(q.sm); } catch (e) { console.warn('water', e); } }), pA.then((q) => { if (q) gu.tA.value = photoTex(q); })]);
  const pTrees = Promise.all([pA, pBld]).then(([q]) => { if (q) try { plant(q.sm); } catch (e) { console.warn('trees', e); } });
  const readyP = Promise.all([pT, pBld, pTrees]).then(() => 1, () => 1);

  /* ---------- the tower: its true profile, laced member by member (metres, then scaled) ---------- */
  const iron = K.std('#7a6149', 0.55, 0.35, { envMapIntensity: 0.8 }), ironD = K.std('#5e4a38', 0.6, 0.3), pierM = K.std('#d9d2c2', 0.9);
  const eW = (y) => 5.5 + 57 * Math.exp(-y / 78), eI = (y) => (y < 57.6 ? K.lerp(37.5, 18.7, y / 57.6) : y < 115.7 ? K.lerp(18.7, 7.9, (y - 57.6) / 58.1) : K.lerp(7.9, 0, K.clamp((y - 115.7) / 74)));
  const lifts = [], eiffel = new T.Group(); eiffel.position.set(EF[0], 0, EF[1]); eiffel.rotation.y = TROT; eiffel.scale.setScalar(0.01); world.add(eiffel);
  { const PY = [0, 9.5, 19, 28.5, 38, 47.5, 57.6, 67, 77, 87, 96.5, 106, 115.7, 127, 139, 151, 163, 176, 190, 204, 218, 232, 246, 261, 276], mem = [];
    const cn = (sx, sz, i, j, y) => new T.Vector3(sx * (i ? eW(y) : eI(y)), y, sz * (j ? eW(y) : eI(y)));
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => { for (let p = 0; p < PY.length - 1; p++) { const y0 = PY[p], y1 = PY[p + 1], ch = K.lerp(1.7, 0.8, y0 / 276), dg = K.lerp(0.75, 0.42, y0 / 276), merged = eI(y0) < 0.4;
        [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([i, j], f, F) => { const [i2, j2] = F[(f + 1) % 4];
          if (!(merged && !(i || j))) mem.push([cn(sx, sz, i, j, y0), cn(sx, sz, i, j, y1), ch]);
          if (merged && (f === 0 || f === 3)) return;
          const A0 = cn(sx, sz, i, j, y0), B0 = cn(sx, sz, i2, j2, y0), A1 = cn(sx, sz, i, j, y1), B1 = cn(sx, sz, i2, j2, y1);
          mem.push([A0, B1, dg], [B0, A1, dg], [A1, B1, dg * 0.9]); }); } });
    /* the four arches under the first floor */
    for (let s = 0; s < 4; s++) { let prev = null; for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI, y = 5 + 47 * Math.sin(a), x = -36.5 * Math.cos(a) * (1 - 0.3 * Math.sin(a) * Math.sin(a)), p = new T.Vector3(x, y, eW(y) - 0.6).applyAxisAngle(UP, s * Math.PI / 2); if (prev) mem.push([prev, p, 1.5]); if (i % 2 === 0 && i > 2 && i < 28) mem.push([p.clone(), new T.Vector3(x, 55, eW(55) - 0.6).applyAxisAngle(UP, s * Math.PI / 2), 0.5]); prev = p; } }
    const im = inst(new T.BoxGeometry(1, 1, 1), iron, mem.length, true, eiffel); mem.forEach(([A, B, s], i) => strut(im, i, A, B, s)); im.instanceMatrix.needsUpdate = true;
    const slab = (y, half, th, hole, m = ironD) => { if (!hole) return K.mesh(new T.BoxGeometry(half * 2, th, half * 2), m, { p: [0, y, 0], to: eiffel }); const w = half - hole; [[0, half - w / 2, half * 2, w], [0, -(half - w / 2), half * 2, w], [half - w / 2, 0, w, hole * 2], [-(half - w / 2), 0, w, hole * 2]].forEach(([x, z, sx, sz]) => K.mesh(new T.BoxGeometry(sx, th, sz), m, { p: [x, y, z], to: eiffel })); };
    [['#c4201a', 1], ['#e2b23a', -1]].forEach(([c, sz]) => lifts.push({ m: K.mesh(new T.BoxGeometry(5.5, 4.5, 5.5), K.std(c, 0.45, 0.2), { to: eiffel, cast: false }), sz }));
    slab(57.6, eW(57.6) + 3.2, 4.6, 14); slab(60.6, eW(57.6) + 4.4, 1.2, 15, iron); slab(115.7, eW(115.7) + 2.6, 4, 0); slab(118.4, eW(115.7) + 3.6, 1.1, 0, iron); slab(276, 9.6, 3.6, 0); slab(278.4, 10.4, 1, 0, iron);
    K.mesh(new T.BoxGeometry(3.2, 160, 3.2), ironD, { p: [0, 196, 0], to: eiffel }); K.mesh(new T.BoxGeometry(12.5, 6.5, 12.5), ironD, { p: [0, 282, 0], to: eiffel }); K.mesh(new T.CylinderGeometry(2.2, 6.4, 7, 8), iron, { p: [0, 289, 0], to: eiffel }); K.mesh(new T.CylinderGeometry(1.5, 1.9, 9, 8), ironD, { p: [0, 297, 0], to: eiffel }); K.mesh(new T.CylinderGeometry(0.35, 0.8, 30, 6), iron, { p: [0, 316, 0], to: eiffel });
    [304, 309, 314, 320].forEach((y) => K.mesh(new T.BoxGeometry(5 - (y - 304) * 0.2, 0.5, 0.5), iron, { p: [0, y, 0], r: [0, y, 0], to: eiffel }));
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([i, j]) => K.mesh(new T.BoxGeometry(6.5, 4, 6.5), pierM, { p: [sx * (i ? 62.5 : 37.5), 1.2, sz * (j ? 62.5 : 37.5)], to: eiffel }))); H.cityStats = Object.assign(H.cityStats || {}, { members: mem.length }); }
  /* domes and spires the outlines cannot carry (taken from the same map data) */
  [[0, -29.054, -10.582, 0.362, 0.25, 0.25, '#a9c3cf'], [0, -24.484, -21.88, 0.154, 0.45, 0.25, '#5f6a75'], [2, -29.548, -10.607, 0.192, 0.25, 0.17, '#a9c3cf'], [0, -29.05, 1.74, 0.141, 0.552, 0.168, '#d9b15a'], [1, -29.041, 1.736, 0.209, 0.274, 0.086, '#8e99a6'], [2, -30.202, -12.281, 0.2, 0.1, 0.08, '#a3e3d1'], [0, -35.773, 4.439, 0.133, 0.15, 0.07, '#2a2e52'], [1, -24.092, -2.276, 0.04, 0.444, 0.216, '#8e99a6'], [1, -23.939, -2.202, 0.04, 0.444, 0.216, '#8e99a6'], [0, -24.578, -6.03, 0.123, 0.166, 0.061, '#8a929a'], [0, -28.876, -0.541, 0.063, 0.2, 0.1, '#bfbfbf'], [0, -29.023, 1.459, 0.073, 0.296, 0.064, '#8a929a'], [0, -38.902, -18.099, 0.097, 0.264, 0.04, '#b8e6d1'], [0, -39.227, -4.989, 0.127, 0.29, 0.03, '#8e99a6'], [0, -28.898, 1.378, 0.046, 0.075, 0.075, '#bfbfbf'], [0, -29.145, 1.357, 0.046, 0.075, 0.075, '#bfbfbf'], [2, -29.051, 1.739, 0.037, 0.72, 0.34, '#d9b15a']]
    .forEach(([kd, x, z, r, y0, h, c]) => { const gold = c === '#d9b15a', glassy = c === '#a9c3cf', m = K.std(c, gold ? 0.28 : glassy ? 0.15 : 0.6, gold ? 0.9 : glassy ? 0.3 : 0.1, { envMapIntensity: gold || glassy ? 1.4 : 0.6 }); K.mesh(kd === 0 ? new T.SphereGeometry(1, 28, 12, 0, 6.3, 0, Math.PI / 2) : new T.ConeGeometry(1, 1, kd === 2 ? 4 : 24), m, { p: [x, kd === 0 ? y0 : y0 + h / 2, z], s: [r, h, r], r: [0, kd === 2 ? 0.78 : 0, 0], to: world }); });
  /* La Défense on the horizon */
  { const dm = K.std('#8ea3b8', 0.22, 0.55, { envMapIntensity: 1.3 }), c = ll(48.8905, 2.2405); for (let i = 0; i < 20; i++) { const h = 0.9 + hash(i, 91) * 1.4, w = 0.3 + hash(i, 92) * 0.25; K.mesh(new T.BoxGeometry(w, h, w * (0.7 + hash(i, 93) * 0.6)), dm, { p: [c[0] + (hash(i, 94) - 0.5) * 11, h / 2, c[1] + (hash(i, 95) - 0.5) * 8], r: [0, hash(i, 96) * 3, 0], to: world, cast: false }); } }

  /* ---------- the boulevards, the river ---------- */
  const mk = (r, o) => { const pts = [], cum = [0]; for (let i = o; i < r.length; i += 2) pts.push([r[i] * M, r[i + 1] * M]); for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, cum, len: cum[cum.length - 1] }; };
  const near = (R) => R.pts.some(([x, z]) => x > -58 && x < -24 && z > -18 && z < 14);
  const ROUTES = D.roads.filter((r) => r[0] <= 1).map((r) => mk(r, 1)).filter((R) => R.len > 5 && near(R)).sort((a, b) => b.len - a.len), SEINE = D.water.filter((w) => w[0] === 3).map((w) => mk(w, 1)).sort((a, b) => b.len - a.len)[0] || { pts: [[0, 0], [1, 0]], cum: [0, 1], len: 1 };
  const along = (R, s, out, tan) => { s = ((s % R.len) + R.len) % R.len; let i = 1; while (i < R.cum.length - 1 && R.cum[i] < s) i++; const a = R.pts[i - 1], b = R.pts[i], f = (s - R.cum[i - 1]) / Math.max(1e-6, R.cum[i] - R.cum[i - 1]); out.set(a[0] + (b[0] - a[0]) * f, 0, a[1] + (b[1] - a[1]) * f); if (tan) tan.set(b[0] - a[0], 0, b[1] - a[1]).normalize(); return out; };
  const NR = Math.max(1, ROUTES.length);
  let sA = 0, sB = SEINE.len; { let first = -1, lastS = 0; for (let s = 0; s < SEINE.len; s += 0.5) { along(SEINE, s, va); if (va.x > -56 && va.x < -26 && va.z > -12 && va.z < 9) { if (first < 0) first = s; lastS = s; } } if (first >= 0) { sA = first; sB = Math.max(first + 1, lastS); } }
  const JX = -62, JZ = -22, JW = 42, JH = 40, jamT = K.tex(2048, 1950, (g) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#ff2a12'; g.lineWidth = 0.2 * 2048 / JW; D.roads.forEach((r) => { if (r[0] > 1) return; g.beginPath(); for (let i = 1; i < r.length; i += 2) { const x = (r[i] * M - JX) / JW * 2048, y = (r[i + 1] * M - JZ) / JH * 1950; i === 1 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }); });
  const jam = K.mesh(new T.PlaneGeometry(JW, JH), new T.MeshBasicMaterial({ map: jamT, transparent: true, opacity: 0, depthWrite: false }), { p: [JX + JW / 2, 0.012, JZ + JH / 2], r: [-Math.PI / 2, 0, 0], to: world, cast: false, receive: false });
  const NT = small ? 150 : 320, TC = ['#f4f1ea', '#f4f1ea', '#e2462c', '#1f4fd6', '#ffb81f', '#f4f1ea', '#2a2c30'].map(K.col), trailers = inst(new T.BoxGeometry(0.03, 0.038, 0.125), K.std('#ffffff', 0.5, 0.1), NT, !small), cabs = inst(new T.BoxGeometry(0.028, 0.03, 0.032), K.std('#ffffff', 0.4, 0.3), NT, false), trucks = [];
  for (let i = 0; i < NT; i++) { const R = ROUTES[Math.floor(Math.pow(hash(i, 21), 1.5) * NR) % NR] || SEINE; trucks.push({ R, s: hash(i, 22) * R.len, v: (0.35 + hash(i, 23) * 0.4) * (hash(i, 24) < 0.5 ? 1 : -1), wet: hash(i, 25) < 0.22, toss: hash(i, 26) < 0.14, stall: hash(i, 27) < 0.3 }); trailers.setColorAt(i, TC[i % 7]); cabs.setColorAt(i, TC[(i * 3 + 2) % 7]); }
  const NC = small ? 300 : 900, CARC = ['#f4f1ea', '#1b1d21', '#8d939c', '#c9ccd1', '#a8261c', '#22407a'].map(K.col), cars = inst(new T.BoxGeometry(0.019, 0.014, 0.044), K.std('#ffffff', 0.35, 0.3), NC, false), CR = D.roads.map((r) => mk(r, 1)).filter((R) => R.len > 1.5 && near(R)), carS = [];
  for (let i = 0; i < NC; i++) { const R = CR[Math.floor(hash(i, 71) * CR.length) % Math.max(1, CR.length)] || SEINE; carS.push({ R, s: hash(i, 72) * R.len, v: (0.5 + hash(i, 73) * 0.5) * (hash(i, 74) < 0.5 ? 1 : -1) }); cars.setColorAt(i, CARC[i % 6]); }
  const wakes = inst(new T.PlaneGeometry(0.2, 0.62), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.55, map: K.tex(64, 192, (g) => { g.clearRect(0, 0, 64, 192); for (let y = 0; y < 192; y++) { const f = y / 192, w = 4 + f * 26, a = (1 - f) * 0.9; g.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')'; g.fillRect(32 - w, y, 5 + f * 3, 1); g.fillRect(32 + w - 5 - f * 3, y, 5 + f * 3, 1); g.fillStyle = 'rgba(255,255,255,' + (a * 0.35).toFixed(3) + ')'; g.fillRect(32 - w * 0.5, y, w, 1); } }) }), 12, false);
  const NBO = 12, boats = inst(new T.BoxGeometry(0.075, 0.03, 0.46), K.std('#f4f1ea', 0.5, 0.1), NBO, !small), boatTop = inst(new T.BoxGeometry(0.06, 0.022, 0.3), K.std('#39424c', 0.2, 0.4, { envMapIntensity: 1.2 }), NBO, false);

  /* ---------- the agents: glass, four legs, a prompt ---------- */
  const glass = (tint, a0, a1) => { const m = new T.MeshStandardMaterial({ color: tint, roughness: 0.05, metalness: 0, transparent: true, depthWrite: false, envMapIntensity: 2.4 }); m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.2); float spc = dot(reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3(0.34)); gl_FragColor = vec4(outgoingLight + vec3(0.9, 0.97, 1.0) * fr * 0.55, clamp(mix(' + a0.toFixed(2) + ', ' + a1.toFixed(2) + ', fr) + spc * 0.9, 0.0, 1.0));'); }; m.customProgramCacheKey = () => 'glass' + a0 + a1; return m; };
  const NS = small ? 7 : 11, gLeg = glass('#e9f5ff', 0.13, 0.92), gBody = glass('#e9f5ff', 0.1, 0.88), dark = K.std('#15181d', 0.4, 0.5);
  const sFem = inst(new T.CylinderGeometry(0.8, 1, 1, 12), gLeg, NS * 5, false), sTib = inst(new T.CylinderGeometry(0.22, 0.8, 1, 12), gLeg, NS * 4, false), sJoint = inst(new T.SphereGeometry(1, 16, 12), gBody, NS * 8, false), sFoot = inst(new T.CylinderGeometry(1, 1.25, 0.25, 16), dark, NS * 4, true), sCore = inst(new T.SphereGeometry(1, 28, 20), gBody, NS, false), sHeart = inst(new T.SphereGeometry(1, 16, 12), new T.MeshBasicMaterial({ toneMapped: false }), NS, false), sSlab = inst(K.rbox(1.33, 0.86, 0.035, 0.03, 2), gBody, NS, false), sLine = inst(new T.CylinderGeometry(1, 1, 1, 6), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, toneMapped: false }), NS, false);
  /* shadow-only stand-ins: glass throws a thin shadow, not none */
  const shM = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), shLeg = inst(new T.CylinderGeometry(0.7, 0.7, 1, 6), shM, NS * 8, true), shCard = inst(new T.BoxGeometry(1.3, 0.82, 0.02), shM, NS, true);
  [sFem, sTib, sJoint, sCore, sSlab].forEach((m) => (m.renderOrder = 4)); sLine.renderOrder = 5;
  /* what each agent is doing, typed line by line: left when things go right, right when they do not */
  const SCR = [
    ['logistics', [['read', 'order 4417 · 12 pallets'], ['plan', 'Rungis → quai Branly'], ['call', 'POST /dispatch truck 12'], ['write', 'ETA 14:20 on the map']], [['read', 'order 4417 · 12 pallets'], ['plan', 'Rungis → Atlantis'], ['call', 'POST /dispatch × 9 000'], ['write', 'ETA: yesterday']]],
    ['payments', [['read', 'invoice F-2291'], ['check', 'order, receipt, price'], ['call', 'POST /payments € 2 480'], ['write', 'paid · ledger updated']], [['read', 'invoice F-2291'], ['check', 'skipped, 99 % sure'], ['call', 'POST /pay € 2 480 000'], ['write', 'paid twice']]],
    ['stock', [['read', 'shelves, 7e arrondissement'], ['find', '38 items below minimum'], ['call', 'PUT /orders supplier 6'], ['write', 'restock by Thursday']], [['read', 'shelves, 7e arrondissement'], ['find', '38 000 items missing'], ['call', 'PUT /orders 40 000 units'], ['write', 'restock the Seine']]],
    ['inbox', [['read', '214 emails since 06:00'], ['sort', '61 need a person'], ['draft', '153 replies'], ['write', 'queue cleared']], [['read', '214 emails since 06:00'], ['sort', '0 need a person'], ['draft', '9 000 apologies'], ['write', 'replied to all, bcc all']]],
    ['product', [['read', 'brief: summer range'], ['build', '3 variants'], ['test', '2 000 visitors'], ['write', 'variant B is live']], [['read', 'brief: summer range'], ['build', '3 000 variants'], ['test', 'on every customer'], ['write', 'deleted A, B and C']]],
    ['routing', [['read', 'traffic, périphérique'], ['plan', 'reroute 14 trucks'], ['call', 'PATCH /routes'], ['write', '18 min saved per drop']], [['read', 'traffic, périphérique'], ['plan', 'reroute via the river'], ['call', 'DELETE /routes'], ['write', 'all trucks, one street']]],
    ['contracts', [['read', '1 204 contracts'], ['find', '37 renewals due'], ['call', 'POST /reminders'], ['write', 'owners notified']], [['read', '1 204 contracts'], ['find', '37 that never existed'], ['call', 'POST /terminate'], ['write', 'cited clause 99.9']]],
    ['analysis', [['read', '8 M rows of sales'], ['find', 'demand +22 % in the 15e'], ['plan', 'move stock tonight'], ['write', 'forecast on the map']], [['read', '8 M rows of sales'], ['find', 'demand +2 200 %'], ['plan', 'move ALL stock'], ['write', 'confirmed (n = 1)']]],
    ['sync', [['read', 'ERP export, 05:00'], ['map', '412 fields → CRM'], ['call', 'POST /sync'], ['write', '0 conflicts']], [['read', 'ERP export, 05:00'], ['map', '412 fields → 1 field'], ['call', 'POST /sync (loop)'], ['write', '81 000 conflicts']]],
    ['pricing', [['read', 'competitor prices'], ['find', '12 lines out of range'], ['call', 'PATCH /prices'], ['write', 'margin held at 31 %']], [['read', 'competitor prices'], ['find', 'everything too dear'], ['call', 'PATCH /prices → € 0'], ['write', 'sold out in 4 s']]],
    ['planning', [['read', 'rota, 86 drivers'], ['plan', 'cover Saturday peak'], ['call', 'POST /shifts'], ['write', 'everyone notified']], [['read', 'rota, 86 drivers'], ['plan', '86 drivers, 1 van'], ['call', 'POST /shifts × 86'], ['write', 'Sunday is now Monday']]]];
  const cardT = K.tex(2048, 2048, (g) => { g.clearRect(0, 0, 2048, 2048); g.textBaseline = 'middle';
    SCR.forEach(([role, ok, bad], i) => [ok, bad].forEach((lines, b) => { const id = i * 2 + b, x = (id % 4) * 512, y = Math.floor(id / 4) * 341; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, 512, 341); g.clip();
      g.fillStyle = b ? '#ffd23c' : '#ff4fc4'; g.beginPath(); g.arc(34, 35, 9, 0, 7); g.fill(); g.font = '600 25px ' + K.MONO; g.fillStyle = 'rgba(255,255,255,0.92)'; g.textAlign = 'left'; g.fillText('agent ' + String(i + 1).padStart(2, '0') + ' · ' + role, 56, 36); g.textAlign = 'right'; g.fillStyle = b ? '#ffd23c' : 'rgba(255,255,255,0.6)'; g.fillText(b ? 'unsure' : 'running', 486, 36);
      lines.forEach(([v, rest], r) => { const yy = 68 + r * 68 + 34; let fs = 27; g.textAlign = 'left'; g.font = '700 ' + fs + 'px ' + K.MONO; const vw = g.measureText('> write ').width; g.font = '500 ' + fs + 'px ' + K.MONO; const rw = g.measureText(rest).width; if (26 + vw + rw > 492) fs *= 466 / (vw + rw);
        g.font = '700 ' + fs + 'px ' + K.MONO; g.fillStyle = b ? '#ffd23c' : '#ff6bd0'; g.fillText((r === 0 ? '> ' : '  ') + v, 26, yy); const off = g.measureText('> write ').width; g.font = '500 ' + fs + 'px ' + K.MONO; g.fillStyle = '#ffffff'; g.fillText(rest, 26 + off, yy); }); g.restore(); })); });
  cardT.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const cardMat = (i) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { map: { value: cardT }, uCell: { value: new T.Vector2((i * 2) % 4, Math.floor((i * 2) / 4)) }, uType: { value: 0 }, uBad: { value: 0 }, uT: { value: 0 }, uFog: { value: 0 }, uFogC: { value: bg } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D map; uniform vec2 uCell; uniform float uType; uniform float uBad; uniform float uT; uniform float uFog; uniform vec3 uFogC; varying vec2 vU;
      void main(){ vec2 u = vU; float yy = 1.0 - u.y, row = floor((yy - 0.2) / 0.2);
        u.x += uBad * 0.035 * sin(row * 12.3 + uT * 31.0) * step(0.86, sin(uT * 9.0 + row * 2.1));
        vec2 q = abs(vU - 0.5) * vec2(1.6, 1.0) - (vec2(0.8, 0.5) - 0.06); float sd = length(max(q, 0.0)) - 0.06, body = 1.0 - smoothstep(-0.008, 0.008, sd), rim = smoothstep(-0.035, -0.02, sd) * body;
        float tp = floor(uType), lit = yy < 0.2 ? 1.0 : (row < tp ? 1.0 : (row == tp ? step(u.x, 0.05 + fract(uType) * 1.05) : 0.0));
        vec2 cell = vec2(uCell.x + (uBad > 0.5 ? 1.0 : 0.0), uCell.y), tu = vec2((cell.x + clamp(u.x, 0.0, 1.0)) / 4.0, 1.0 - (cell.y + yy) * 341.0 / 2048.0); vec4 tx = texture2D(map, tu);
        vec3 back = mix(vec3(0.012, 0.016, 0.024), vec3(0.2, 0.012, 0.008), uBad); back += vec3(0.05, 0.06, 0.075) * (1.0 - smoothstep(0.19, 0.2, yy)); back += vec3(0.55, 0.62, 0.7) * rim * 0.5;
        float cur = row == tp && yy > 0.2 ? step(abs(u.x - (0.07 + fract(uType) * 1.05)), 0.012) * step(0.3, fract(yy * 5.0)) * step(fract(yy * 5.0), 0.72) * step(0.0, sin(uT * 9.0)) : 0.0;
        vec3 c = mix(back, tx.rgb, tx.a * lit); c = mix(c, vec3(1.0), cur); c = mix(c, uFogC, uFog);
        gl_FragColor = vec4(c, body * mix(0.84, 0.97, max(tx.a * lit, rim))); }` });
  /* where each one works, measured from the tower (east, south) and its size. None stands between the camera and the tower. */
  const AN = [[2.9, 0.1, 0.92], [1.9, -2.8, 0.72], [5.4, -1.5, 0.8], [-0.4, -4.8, 0.82], [4.6, 2.4, 0.98], [7.4, 4.4, 0.72], [8.2, 0.4, 0.8], [3.9, -5.2, 0.78], [-3.4, -2.4, 0.66], [-5.8, 1.6, 0.66], [10.2, -3.4, 0.85]];
  const agents = [], cards = [];
  for (let i = 0; i < NS; i++) { const [ax, az, sc] = AN[i], ph = hash(i, 43) * 6.28, dir = i % 2 ? 1 : -1, W = [], seg = [];
    for (let j = 0; j < 6; j++) { const a = ph + dir * j * 1.047 + (hash(i * 7 + j, 44) - 0.5) * 0.5, r = (0.75 + hash(i * 7 + j, 45) * 0.75) * sc; W.push([EF[0] + ax + Math.cos(a) * r, EF[1] + az + Math.sin(a) * r * 0.85]); }
    for (let j = 0; j < 6; j++) { const A = W[j], B = W[(j + 1) % 6], len = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(len / (0.62 * sc))); seg.push({ dx: (B[0] - A[0]) / len, dz: (B[1] - A[1]) / len, len, n, st: len / n, hd: Math.atan2(B[0] - A[0], B[1] - A[1]) }); }
    agents.push({ i, sc, W, seg, u: hash(i, 46) * 6, rate: 1 / (3.3 + hash(i, 47) * 0.9), raw: [1, 1, 1, 1, 1, 1], done: [0, 0, 0, 0, 0, 0].map((_, j) => (hash(i * 5 + j, 48) < 0.3 ? 1 : 0)), pos: new T.Vector3() });
    const cm = K.mesh(new T.PlaneGeometry(1.25, 0.78), cardMat(i), { to: world, cast: false, receive: false }); cm.renderOrder = 6; cm.frustumCulled = false; cards.push(cm); sHeart.setColorAt(i, PINK); }
  /* the pins: what was read (paper), what was written back (pink), what was got wrong (red) */
  const RAW = ['ORDER 4417', 'INVOICE F-2291', 'STOCK 7e', '214 EMAILS', 'BRIEF', 'TRAFFIC', '1 204 PDF', '8 M ROWS'], DONE = ['ETA 14:20', 'PAID € 2 480', 'RESTOCK THU', 'QUEUE 0', 'VARIANT B', '−18 MIN', '37 RENEWALS', 'FORECAST'], BADP = ['ATLANTIS', 'PAID × 2', '40 000 ?', 'REPLY ALL', 'DELETED', '∞ MIN', 'CLAUSE 99.9', 'n = 1'];
  const pinT = K.tex(1024, 768, (g) => { g.clearRect(0, 0, 1024, 768); g.textAlign = 'center'; g.textBaseline = 'middle'; [[RAW, '#fbfaf5', '#16130f'], [DONE, '#ff00b0', '#ffffff'], [BADP, '#e2311d', '#ffffff']].forEach(([list, bgc, fg], c) => list.forEach((s, r) => { const x = c * 256, y = r * 96; g.fillStyle = bgc; g.beginPath(); g.roundRect ? g.roundRect(x + 6, y + 8, 244, 72, 10) : g.rect(x + 6, y + 8, 244, 72); g.fill(); g.beginPath(); g.moveTo(x + 116, y + 78); g.lineTo(x + 128, y + 94); g.lineTo(x + 140, y + 78); g.fill(); g.fillStyle = fg; let fs = 34; g.font = '700 ' + fs + 'px ' + K.MONO; fs *= Math.min(1, 222 / g.measureText(s).width); g.font = '700 ' + fs + 'px ' + K.MONO; g.fillText(s, x + 128, y + 45); })); });
  const NE = small ? 70 : 150, NP = NS * 13 + NE, pinPos = new Float32Array(NP * 3), pinCell = new Float32Array(NP * 3), pinG = new T.InstancedBufferGeometry(); { const pg = new T.PlaneGeometry(1, 1); pinG.setIndex(pg.index); pinG.setAttribute('position', pg.attributes.position); pinG.setAttribute('uv', pg.attributes.uv); }
  const aPos = new T.InstancedBufferAttribute(pinPos, 3), aCell = new T.InstancedBufferAttribute(pinCell, 3); aPos.setUsage(T.DynamicDrawUsage); aCell.setUsage(T.DynamicDrawUsage); pinG.setAttribute('aPos', aPos); pinG.setAttribute('aCell', aCell); pinG.instanceCount = NP;
  const pinU = { map: { value: pinT }, uY: { value: 0 }, uFogC: { value: bg }, uDen: { value: 0.0105 } };
  const pins = new T.Mesh(pinG, new T.ShaderMaterial({ uniforms: pinU, side: T.DoubleSide,
    vertexShader: 'attribute vec3 aPos; attribute vec3 aCell; uniform float uY; varying vec2 vU; varying float vF; void main(){ vec4 mv = viewMatrix * vec4(aPos.x, aPos.y + uY, aPos.z, 1.0); mv.xy += position.xy * vec2(0.3, 0.1125) * aCell.z; mv.y += 0.056 * aCell.z; gl_Position = projectionMatrix * mv; vU = (vec2(aCell.x, 7.0 - aCell.y) + uv) / vec2(4.0, 8.0); vF = -mv.z; }',
    fragmentShader: 'uniform sampler2D map; uniform vec3 uFogC; uniform float uDen; varying vec2 vU; varying float vF; void main(){ vec4 c = texture2D(map, vU); if (c.a < 0.5) discard; float f = 1.0 - exp(-uDen * uDen * vF * vF); gl_FragColor = vec4(mix(c.rgb, uFogC, f), 1.0); }' }));
  pins.frustumCulled = false; pins.renderOrder = 3; world.add(pins);
  const setPin = (i, x, y, z, c, r, s) => { pinPos[i * 3] = x; pinPos[i * 3 + 1] = y; pinPos[i * 3 + 2] = z; pinCell[i * 3] = c; pinCell[i * 3 + 1] = r; pinCell[i * 3 + 2] = s; };
  const poles = inst(new T.BoxGeometry(1, 1, 1), dark, NS * 12 + NE, false), ERR = [];
  for (let e = 0; e < NE; e++) { const a = hash(e, 61) * 6.28, r = 0.4 + Math.pow(hash(e, 62), 0.8) * 7.5, onT = hash(e, 63) < 0.12; ERR.push({ x: EF[0] + (onT ? Math.cos(a) * 0.3 : Math.cos(a) * r + 1), z: EF[1] + (onT ? Math.sin(a) * 0.3 : Math.sin(a) * r * 0.8 + 0.6), y: onT ? 0.6 + hash(e, 64) * 2.4 : -1, th: 0.1 + hash(e, 65) * 0.85, row: Math.floor(hash(e, 66) * 8), s: 0.8 + hash(e, 67) * 0.9 }); }

  /* ---------- next: the wordmark, two lines, in the strokes of the proposal decks ---------- */
  const WM = (() => { const FS = 240, c = document.createElement('canvas'); c.width = 1300; c.height = 620; const g = c.getContext('2d', { willReadFrequently: true });
    g.font = '700 ' + FS + 'px ' + K.SANS; try { g.letterSpacing = '-0.05em'; } catch (e) {} g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = '#000';
    g.fillText('code.', 40, 40 + FS * 0.82); g.fillText('store', 40, 40 + FS * 0.82 + FS * 0.84);
    const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const GH = 40, cs = (y1 - y0 + 1) / GH, GW = Math.max(1, Math.round((x1 - x0 + 1) / cs)), out = [];
    const cov = (cx, cy) => { if (cx < 0 || cy < 0 || cx >= GW || cy >= GH) return 0; const ax = Math.floor(x0 + cx * cs), ay = Math.floor(y0 + cy * cs), bx = Math.floor(x0 + (cx + 1) * cs), by = Math.floor(y0 + (cy + 1) * cs); let a = 0, n = 0; for (let y = ay; y < by; y++) for (let x = ax; x < bx; x++) { a += d[(y * c.width + x) * 4 + 3]; n++; } return n ? a / (n * 255) : 0; };
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const v = cov(x, y); if (v < 0.42) continue; const gx = cov(x + 1, y) - cov(x - 1, y), gy = cov(x, y + 1) - cov(x, y - 1); let ang = Math.PI / 2; if (Math.abs(gx) + Math.abs(gy) > 0.3) { ang = Math.atan2(-gx, -gy); ang = ((ang % Math.PI) + Math.PI) % Math.PI; ang = Math.round(ang / (Math.PI / 4)) * (Math.PI / 4); } out.push({ u: (x + 0.5) / GW, v: (y + 0.5) / GH, ang }); }
    return { cells: out, GW, GH, A: GW / GH }; })();
  /* the strokes ride with the camera, so the wordmark holds still on the screen like the headline does */
  const NW = WM.cells.length, strokes = new T.InstancedMesh(new T.BoxGeometry(1.16, 0.68, 0.06), new T.MeshBasicMaterial({ toneMapped: false, fog: false }), NW); strokes.frustumCulled = false; strokes.visible = false; camera.add(strokes); scene.add(camera);
  const CE = [-47.5, 9, 7], DE = [0.8, -0.6], LE = [CE[0] + DE[0] * 30, 9, CE[2] + DE[1] * 30], INKC = K.col('#16130f'), WHT = K.col('#ffffff'), WD = 6, wv = new T.Vector3();
  WM.cells.forEach((q, i) => { q.dl = q.u * 0.42 + q.v * 0.1 + hash(i, 14) * 0.12; q.o = [hash(i, 11) - 0.5, hash(i, 12) - 0.35, hash(i, 13)]; q.r = [hash(i, 15) * 6, hash(i, 16) * 6, hash(i, 17) * 6]; strokes.setColorAt(i, INKC); });
  /* where it lands, in stage pixels. Wide screens: level with the headline (top of its tallest letter to its last baseline), set against the right margin.
     Phones: under the headline, on its left edge, centred in the room above the links. */
  const wmBox = (P) => { const Lr = H.layout, W = P.w, Hh = P.h, s = Lr ? Lr.say : { l: W * 0.033, t: Hh * 0.33, r: W * 0.47, b: Hh * 0.62 }, navR = Lr ? Lr.navR : W * 0.967, ctlT = Lr ? Lr.ctlT : Hh * 0.92, A = WM.A;
    if (P.mobile) { const t0 = s.b + Hh * 0.06, b0 = ctlT - 84; let w = (s.r - s.l) * 0.66, h = w / A; if (h > (b0 - t0) * 0.8) { h = (b0 - t0) * 0.8; w = h * A; } return { l: s.l, t: t0 + Math.max(0, (b0 - t0 - h) / 2), w, h }; }
    let h = s.b - s.t, w = h * A; const room = navR - s.r - W * 0.06; if (w > room) { w = Math.max(room, W * 0.2); h = w / A; } return { l: navR - w, t: (s.t + s.b) / 2 - h / 2, w, h }; };

  /* the flight: in from the south-east with the sun behind, round the tower by the south, then up and out */
  const rail = K.rail([
    { k: -0.4, p: [-27.5, 6.4, 13.5], l: [-42.6, 1.2, -2.6], f: 38 }, { k: 0, p: [-30.5, 5.0, 10.2], l: [-42.6, 1.35, -2.6], f: 37 }, { k: 0.5, p: [-34.2, 3.7, 6.9], l: [-42.7, 1.5, -2.7] }, { k: 1.0, p: [-37.2, 3.0, 4.6], l: [-42.8, 1.6, -2.8] },
    { k: 1.5, p: [-41.2, 2.7, 5.4], l: [-42.4, 1.7, -2.4] }, { k: 2.0, p: [-45.6, 3.3, 4.2], l: [-42.0, 1.9, -2.2] }, { k: 2.45, p: CE, l: LE }, { k: 3.0, p: [CE[0] + DE[0] * 1.4, CE[1], CE[2] + DE[1] * 1.4], l: LE, f: 36 }
  ]);
  const tint = new T.Color(), HS = L.hemi.color.clone(), RED = K.col('#ff5a3c'), SMTOP = K.col('#c9b089');
  const PH2 = 0.19, FO = [1, 1, -1, -1], SI = [-1, 1, -1, 1], PHI = [0, 0.5, 0.5, 0], ORD = [0, 2, 3, 1], RF = 0.36, RL = 0.46, DW = 0.26, PUT = 0.11;
  const lerpA = (a, b, f) => a + ((((b - a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * f;
  const plantAt = (W, sg, m, q, sc, out) => { const a = sg.st * (m - PHI[q] + 0.25) + FO[q] * RF * sc; out.set(W[0] + sg.dx * a - sg.dz * SI[q] * RL * sc, 0, W[1] + sg.dz * a + sg.dx * SI[q] * RL * sc); return out; };
  const fa = new T.Vector3(), fb = new T.Vector3(), hip = new T.Vector3(), knee = new T.Vector3(), pole = new T.Vector3();

  return {
    scene, camera, ready: readyP, textDepth: 0, shiftX: 0.16, shiftY: 0.05, tint, scrim(k) { return 0.55 * (1 - K.smooth(2.0, 2.3, k)); },
    update(k, t, dt, P) {
      const kk = K.clamp(k, -0.4, 3), ch = K.smooth(1.1, 1.55, kk), end = K.smooth(2.0, 2.3, kk), clear = K.ease(K.smooth(2.0, 2.4, kk)), wild = ch * (1 - end), life = K.smooth(-0.3, 0.3, kk);
      bg.copy(SKY).lerp(SMOG, ch).lerp(PINK, end); scene.fog.color.copy(bg); tint.copy(bg); scene.fog.density = 0.0085 + wild * 0.012; pinU.uDen.value = scene.fog.density;
      skyU.uTop.value.copy(TOPC).lerp(SMTOP, ch).lerp(PINK, end); skyU.uCloud.value = (1 - end) * (1 - ch * 0.5); skyU.uT.value = t; gu.uT.value = t; gu.uWet.value = 1 - end;
      groundM.color.setScalar(1 - end); groundM.emissive.copy(PINK).multiplyScalar(end); groundM.envMapIntensity = 0.4 * (1 - end); groundM.roughness = 0.95 + 0.05 * end; outerM.color.set('#767b78').multiplyScalar(1 - end); outerM.emissive.copy(PINK).multiplyScalar(end);
      L.hemi.color.copy(HS).lerp(RED, wild * (0.22 + 0.16 * Math.sin(t * 7))); jam.material.opacity = wild * (0.5 + 0.3 * Math.sin(t * 6)); jam.visible = wild > 0.01;
      world.position.y = -clear * clear * 60; world.visible = clear < 0.999; pinU.uY.value = world.position.y;
      const pose = rail(kk); L.key.target.position.set(pose.look.x, 0, pose.look.z); L.key.position.copy(L.key.target.position).add(LO); L.key.target.updateMatrixWorld();

      /* trucks keep to the boulevards, until they do not */
      const span = sB - sA;
      for (let i = 0; i < NT; i++) { const q = trucks[i], wet = q.wet && wild > 0.25 + (i % 7) * 0.08, R = wet ? SEINE : q.R, sp = q.v * (1 + wild * (q.stall ? -0.96 : 2.4)); q.s += sp * dt; along(R, wet ? sA + (((q.s * 3) % span) + span) % span : q.s, va, vt); const dir = Math.sign(q.v) || 1, ry = Math.atan2(vt.x * dir, vt.z * dir) + (wet ? Math.sin(t * 2 + i) * 0.8 : 0);
        const lx = wet ? Math.sin(i * 3.1) * 0.35 : -vt.z * 0.034 * dir, lz = wet ? Math.cos(i * 1.7) * 0.35 : vt.x * 0.034 * dir, y = (wet ? -0.004 + Math.sin(t * 3 + i) * 0.006 : 0.024) + (q.toss ? Math.abs(Math.sin(t * 2.2 + i)) * 0.7 * wild : 0), rx = (wet ? 0.3 : 0) + (q.toss ? t * 3 * wild : 0), on = i / NT < life ? 1 : 0.001;
        put(trailers, i, va.x + lx, y, va.z + lz, on, rx, ry, wet ? 0.3 : 0); put(cabs, i, va.x + lx + Math.sin(ry) * 0.082, y - 0.004, va.z + lz + Math.cos(ry) * 0.082, on, rx, ry, 0); }
      trailers.instanceMatrix.needsUpdate = true; cabs.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < NBO; i++) { const s = sA + ((((i / NBO + t * 0.004 * (i % 2 ? 1 : -1) * (1 + wild * 6)) % 1) + 1) % 1) * span; along(SEINE, s, va, vt); const side = (i % 2 ? 1 : -1) * 0.22, ry = Math.atan2(vt.x, vt.z) + wild * Math.sin(t * 1.5 + i) * 1.2; put(boats, i, va.x - vt.z * side, 0.012, va.z + vt.x * side, 1, 0, ry, 0); put(boatTop, i, va.x - vt.z * side, 0.036, va.z + vt.x * side, 1, 0, ry, 0); const dr = i % 2 ? 1 : -1; put(wakes, i, va.x - vt.z * side - vt.x * dr * 0.5, 0.006, va.z + vt.x * side - vt.z * dr * 0.5, 1, -Math.PI / 2, 0, ry + (dr > 0 ? 0 : Math.PI)); }
      wakes.instanceMatrix.needsUpdate = true; wakes.material.opacity = 0.55 * (1 - end);
      for (let i = 0; i < NC; i++) { const q = carS[i]; q.s += q.v * (1 + wild * (i % 3 ? 1.6 : -0.9)) * dt; along(q.R, q.s, va, vt); const dr = Math.sign(q.v); put(cars, i, va.x - vt.z * 0.02 * dr, 0.011, va.z + vt.x * 0.02 * dr, i / NC < life ? 1 : 0.001, 0, Math.atan2(vt.x, vt.z), 0); }
      cars.instanceMatrix.needsUpdate = true;
      lifts.forEach((q, i) => { const y = 6 + (0.5 + 0.5 * Math.sin(t * 0.22 + i * 2.3)) * 106, w = (eW(y) + eI(y)) / 2; q.m.position.set(w, y, q.sz * w); });
      boats.instanceMatrix.needsUpdate = true; boatTop.instanceMatrix.needsUpdate = true;

      /* the agents */
      for (let n = 0; n < NS; n++) { const ag = agents[n], sc0 = ag.sc, app = K.back(K.clamp((kk + 0.3 - n * 0.025) / 0.3)), sc = sc0 * Math.max(0.001, app), fast = 1 + wild * 1.7; ag.u += dt * ag.rate * fast;
        const cyc = Math.floor(ag.u), j = cyc % 6, f = ag.u - cyc, s = K.ease(K.clamp((f - DW) / (1 - DW))), A = ag.W[j], sg = ag.seg[j], pj = (j + 5) % 6, pg = ag.seg[pj], bad = wild > 0.12 + (n % 5) * 0.07;
        if (f >= PUT && ag.putAt !== cyc) { ag.putAt = cyc; ag.done[j] = bad ? 2 : 1; } if (f >= DW && ag.pickAt !== cyc) { ag.pickAt = cyc; ag.raw[j] = 0; ag.raw[(j + 3) % 6] = 1; } if (wild < 0.01) for (let q = 0; q < 6; q++) if (ag.done[q] === 2) ag.done[q] = 1;
        let bx = A[0] + sg.dx * sg.len * s, bz = A[1] + sg.dz * sg.len * s, hd = lerpA(pg.hd, sg.hd, K.smooth(0, DW * 0.85, f));
        /* in the chaos they crowd the tower; one goes up it */
        const up = n === 0 ? K.smooth(0.25, 0.7, ch) * (1 - end) : 0, lift0 = n === 0 ? K.smooth(0.7, 1, ch) * (1 - end) : 0, sw = n === 0 ? up : wild * 0.55, ang = n * 2.4 + t * 0.35 * (n % 2 ? 1 : -1), rad = 1.5 + (n % 4) * 0.9;
        const tx = n === 0 ? EF[0] + 0.42 : EF[0] + Math.cos(ang) * rad, tz = n === 0 ? EF[1] + 0.42 : EF[1] + 1.2 + Math.sin(ang) * rad * 0.8, ox = (tx - bx) * sw + Math.sin(t * 1.9 + n) * 0.25 * wild, oz = (tz - bz) * sw + Math.cos(t * 1.6 + n * 2) * 0.25 * wild; bx += ox; bz += oz; hd += Math.sin(t * 1.3 + n) * 0.6 * wild;
        const dip = Math.sin(Math.PI * K.clamp(f / DW)) * 0.1, yb = (1.15 - dip) * sc + Math.sin(ag.u * 12.6) * 0.012 * sc + lift0 * 1.45, cs = Math.cos(hd), sn = Math.sin(hd); ag.pos.set(bx, yb, bz);
        put(sCore, n, bx, yb, bz, [0.15 * sc, 0.11 * sc, 0.15 * sc], 0, hd, 0); put(sHeart, n, bx, yb, bz, 0.045 * sc * (1 + 0.15 * Math.sin(t * 5 + n))); sHeart.setColorAt(n, bad && Math.sin(t * 11 + n) > 0 ? RED : PINK);
        for (let q = 0; q < 4; q++) { let fy = 0, lift = 0;
          if (lift0 > 0.05) { /* gripping two corners of the tower */ const gy = Math.max(10, (yb - (0.25 + (q > 1 ? 0.55 : 0)) * sc0) * 100), w = eW(gy) * 0.01, gz2 = q % 2 ? -w : w, c1 = Math.cos(TROT), s1 = Math.sin(TROT); fa.set(EF[0] + w * c1 + gz2 * s1, 0, EF[1] - w * s1 + gz2 * c1); fy = gy * 0.01; }
          else { const cy = s * sg.n + PHI[q], m = Math.floor(cy + 1e-6), c = cy - m;
            if (f < DW * 0.85) { const w = K.clamp(f / (DW * 0.85) * 4 - ORD[q]); plantAt(ag.W[pj], pg, pg.n, q, sc0, fb); plantAt(A, sg, 0, q, sc0, fa); fa.lerpVectors(fb, fa, K.ease(w)); lift = Math.sin(Math.PI * w) * 0.16 * sc; fy = hAt(fa.x + ox, fa.z + oz); }
            else if (c < 0.5) { plantAt(A, sg, m, q, sc0, fa); fy = hAt(fa.x + ox, fa.z + oz); }
            else { const sp = (c - 0.5) * 2; plantAt(A, sg, m, q, sc0, fb); plantAt(A, sg, m + 1, q, sc0, fa); const h0 = hAt(fb.x + ox, fb.z + oz), h1 = hAt(fa.x + ox, fa.z + oz); fa.lerpVectors(fb, fa, K.ease(sp)); fy = K.lerp(h0, h1, sp); lift = Math.sin(Math.PI * sp) * (0.22 + wild * 0.3) * sc; }
            fa.x += ox; fa.z += oz; }
          fa.y = fy + lift + 0.006;
          hip.set(bx + sn * FO[q] * 0.08 * sc + cs * SI[q] * 0.08 * sc, yb - 0.02 * sc, bz + cs * FO[q] * 0.08 * sc - sn * SI[q] * 0.08 * sc);
          /* two bones; the knee bends outward, not up */
          const L1 = 0.64 * sc0, L2 = 0.76 * sc0; vt.subVectors(fa, hip); let dd = vt.length(); if (dd > (L1 + L2) * 0.992) dd = (L1 + L2) * 0.992; vt.normalize(); const a2 = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd), hh = Math.sqrt(Math.max(0, L1 * L1 - a2 * a2));
          pole.set(cs * SI[q] + sn * FO[q] * 0.35, 0.3, -sn * SI[q] + cs * FO[q] * 0.35); pole.addScaledVector(vt, -pole.dot(vt)).normalize(); knee.copy(hip).addScaledVector(vt, a2).addScaledVector(pole, hh); vc.copy(hip).addScaledVector(vt, dd);
          const li = n * 4 + q; strut(sFem, n * 5 + q, hip, knee, 0.021 * sc); strut(sTib, li, knee, vc, 0.019 * sc); put(sJoint, li * 2, knee.x, knee.y, knee.z, 0.034 * sc); put(sJoint, li * 2 + 1, hip.x, hip.y, hip.z, 0.03 * sc); put(sFoot, li, vc.x, vc.y, vc.z, 0.042 * sc); strut(shLeg, li * 2, hip, knee, 0.03 * sc); strut(shLeg, li * 2 + 1, knee, vc, 0.022 * sc); }
        /* the prompt it carries */
        const cm = cards[n], cyaw = Math.atan2(pose.pos.x - bx, pose.pos.z - bz), cyy = yb + 0.66 * sc; cm.position.set(bx, cyy, bz); cm.rotation.set(-0.06, cyaw, bad ? Math.sin(t * 17 + n) * 0.02 : 0, 'YXZ'); cm.scale.setScalar(sc); cm.visible = app > 0.02;
        const cu = cm.material.uniforms, qf = f < PUT ? f + 1 - PUT : f - PUT; cu.uType.value = K.clamp(qf / 0.78) * 4.3; cu.uBad.value = bad ? 1 : 0; cu.uT.value = t + n; const dcam = Math.hypot(pose.pos.x - bx, pose.pos.y - cyy, pose.pos.z - bz) * scene.fog.density; cu.uFog.value = (1 - Math.exp(-dcam * dcam)) * 0.9;
        put(sSlab, n, bx - Math.sin(cyaw) * 0.022 * sc, cyy, bz - Math.cos(cyaw) * 0.022 * sc, sc, -0.06, cyaw, 0); put(shCard, n, bx, cyy, bz, sc, 0, cyaw, 0); va.set(bx, yb + 0.08 * sc, bz); vb.set(bx, cyy - 0.4 * sc, bz); strut(sFem, n * 5 + 4, va, vb, 0.016 * sc);
        /* reading and writing: the thread goes down to the map, the pin comes up or goes back */
        const base = n * 13, c0 = Math.cos(n * 1.3) * 0.17 * sc0, s0 = Math.sin(n * 1.3) * 0.17 * sc0, pr = (n + j) % 8;
        for (let q = 0; q < 6; q++) { const X = ag.W[q][0], Z = ag.W[q][1], rh = hAt(X - c0, Z - s0), dh = hAt(X + c0, Z + s0), row = (n + q) % 8, picking = q === j && f >= PUT && f < DW, putting = q === j && f < PUT, rs = ag.raw[q] && !picking ? life : 0, ds = ag.done[q] && !putting ? life : 0;
          setPin(base + q, X - c0, rh + PH2, Z - s0, 0, row, rs * 0.85); setPin(base + 6 + q, X + c0, dh + PH2, Z + s0, ag.done[q] === 2 ? 2 : 1, row, ds * (ag.done[q] === 2 ? 1 + 0.08 * Math.sin(t * 13 + q) : 1));
          va.set(X - c0, rh, Z - s0); vb.set(X - c0, rh + PH2, Z - s0); strut(poles, n * 12 + q, va, vb, rs > 0.01 ? 0.008 : 0); va.set(X + c0, dh, Z + s0); vb.set(X + c0, dh + PH2, Z + s0); strut(poles, n * 12 + 6 + q, va, vb, ds > 0.01 ? 0.008 : 0); }
        let lx = bx, ly = yb - 0.3 * sc, lz = bz, on = 0;
        if (f < PUT) { const e = K.ease(f / PUT), X = A[0] + c0, Z = A[1] + s0; lx = K.lerp(bx, X, e); ly = K.lerp(yb - 0.3 * sc, hAt(X, Z) + PH2, e); lz = K.lerp(bz, Z, e); on = 1; setPin(base + 12, lx, ly, lz, bad ? 2 : 1, pr, app); }
        else if (f < DW) { const e = K.ease((f - PUT) / (DW - PUT)), X = A[0] - c0, Z = A[1] - s0; lx = K.lerp(X, bx, e); ly = K.lerp(hAt(X, Z) + PH2, yb - 0.3 * sc, e); lz = K.lerp(Z, bz, e); on = 1; setPin(base + 12, lx, ly, lz, 0, pr, app); }
        else setPin(base + 12, bx, yb - 0.3 * sc, bz, bad ? 2 : 1, (n + j + 1) % 8, app * 0.8);
        va.set(bx, yb - 0.1 * sc, bz); vb.set(lx, ly + 0.1, lz); strut(sLine, n, va, vb, on ? 0.006 : 0); }
      /* in the chaos, wrong answers land everywhere */
      for (let e = 0; e < NE; e++) { const q = ERR[e], a = K.back(K.clamp((wild - q.th) / 0.12)), gy = q.y < 0 ? hAt(q.x, q.z) : q.y; setPin(NS * 13 + e, q.x, gy + PH2, q.z, 2, q.row, a * q.s * (1 + 0.1 * Math.sin(t * 12 + e))); va.set(q.x, gy, q.z); vb.set(q.x, gy + PH2, q.z); strut(poles, NS * 12 + e, va, vb, a > 0.01 && q.y < 0 ? 0.008 : 0); }
      [sFem, sTib, sJoint, sFoot, sCore, sHeart, sSlab, sLine, shLeg, shCard, poles].forEach((m) => (m.instanceMatrix.needsUpdate = true)); sHeart.instanceColor.needsUpdate = true; aPos.needsUpdate = true; aCell.needsUpdate = true;

      K.aim(camera, pose, P, 0.5);

      /* next: the strokes fly in from all over and settle into the wordmark */
      const mkk = (kk - 2.22) / 0.6; strokes.visible = mkk > 0;
      if (strokes.visible) { const bx = wmBox(P), ps = 2 * WD * Math.tan(camera.fov * Math.PI / 360) / P.h, cu = bx.w / WM.GW * ps, fh = P.h * ps, fl = Math.floor(t * 6);
        for (let i = 0; i < NW; i++) { const q = WM.cells[i], e = K.out(K.clamp((mkk - q.dl) / 0.42)), f = 1 - e;
          wv.set((bx.l + q.u * bx.w) / P.w * 2 - 1, 1 - (bx.t + q.v * bx.h) / P.h * 2, 0.5).applyMatrix4(camera.projectionMatrixInverse); wv.multiplyScalar(-WD / wv.z);
          o3.position.set(wv.x + q.o[0] * fh * 1.6 * f, wv.y + q.o[1] * fh * 1.1 * f + Math.sin(e * Math.PI) * fh * 0.05, wv.z - q.o[2] * WD * 1.6 * f); o3.rotation.set(q.r[0] * f, q.r[1] * f, q.ang + q.r[2] * f);
          o3.scale.setScalar(Math.max(1e-5, K.smooth(0, 0.12, (mkk - q.dl) / 0.42) * cu)); o3.updateMatrix(); strokes.setMatrixAt(i, o3.matrix); strokes.setColorAt(i, e > 0.99 && hash(i, fl) > 0.985 ? WHT : INKC); }
        strokes.instanceMatrix.needsUpdate = true; strokes.instanceColor.needsUpdate = true; }
    }
  };
});
