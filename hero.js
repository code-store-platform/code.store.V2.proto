/* Hero engine.
   One number, T (0..7, counted in chapters), drives everything: which set is on stage, where its camera is,
   what the caption says. T advances by itself, and the visitor can step, drag or click it. The page never scrolls it.
   A set registers with H.def(id, build). build(ctx) returns { scene, camera, update(k, t, dt, P), portal(), textDepth, outStart }.
   Leaving a set, the camera flies at an aperture (a punched hole, a tape reel, a screen) through which the next set is
   already rendering; an iris opens from that aperture and the next set takes the stage. */
(function () {
  const T3 = THREE, K = window.K;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CH = [
    { y: '1890', name: 'Punched cards', scene: 'cards', bg: '#e2462c', fg: '#16130f', ul: '#fff4dc', line: 'A business rule was a row of holes in a card. To change the rule, you punched a new deck.' },
    { y: '1964', name: 'Mainframes', scene: 'main', bg: '#1f4fd6', fg: '#ffffff', ul: '#ff00b0', line: 'One computer per company, in a cold room. You booked time on it and waited for the printout.' },
    { y: '1981', name: 'Personal computers', scene: 'pc', bg: '#ffb81f', fg: '#16130f', ul: '#ff00b0', line: 'A computer on every desk. With a spreadsheet, anyone could build a small tool of their own.' },
    { y: '1995', name: 'The Internet', scene: 'net', bg: '#00857d', fg: '#ffffff', ul: '#ff00b0', line: 'Every desk connected to every other. Software stopped arriving in a box.' },
    { y: '2010', name: 'SaaS', scene: 'floor', bg: '#8fa8c2', fg: '#16130f', ul: '#ff00b0', line: 'Software moved onto someone else’s servers. You pay per seat, every month, and your data stays chained to their racks.' },
    { y: '2026', name: 'Custom software', scene: 'city', bg: '#cfe1ee', fg: '#16130f', ul: '#ff00b0', line: 'Then AI agents learned to write code. The chains came off, and so did the desks and the screens: software is written on demand and talks to other software.' },
    { y: 'Now', name: 'Agents everywhere', scene: 'city', bg: '#eed3a8', fg: '#16130f', ul: '#ff00b0', line: 'Agents run the town. They route the trucks, pay the invoices, order the goods, faster than anyone can check and confidently wrong.' },
    { y: 'Next', name: 'code.store', scene: 'city', bg: '#ff00b0', fg: '#16130f', ul: '#ffffff', line: 'Engineers in charge of the agents. Software you can run a business on.' }
  ];
  const N = CH.length, END = N - 0.0005, DUR = [6.5, 6.5, 6.5, 6.5, 7.3, 6.5, 7.3, 6.9]; /* the whole run is 54 s: 30 % faster than the 70 s first cut */
  const H = window.H; H.CH = CH; H.RM = RM;
  const ranges = [];
  CH.forEach((c, i) => { const r = ranges[ranges.length - 1]; if (r && r.id === c.scene) r.b = i + 1; else ranges.push({ id: c.scene, a: i, b: i + 1 }); });

  let hero, mount, say, renderer, rtA, rtB, rtF, rtG1, rtG2, quad, postCam, postScene, mComp, mBright, mBlur, textTex, textCanvas;
  let W = 1, Hh = 1, dpr = 1, tier = 2, active = true, ready = false, nogl = false;
  let T = 0, Tt = 0, playing = !RM, seeking = false, drag = null, cut = 0, cutTo = null, holdUntil = 0, lastT = 0, ci = -1, lastFrame = 0, qT = 0, qN = 0, qHold = 0, qUp = -99, qCap = 9, qLock = false, qSlow = 0, qGood = 0;
  let loading = false, stillDone = false, fN = 0, lastKt = 0, vsP = 1 / 60, rDiv = 1, rafN = 0, lastRaf = 0; const vsBuf = [];
  const TIERS = [1, 1.25, 1.5, 2], ptr = { x: 0, y: 0, tx: 0, ty: 0, rx: 0, ry: 0, on: 0, hot: 0, click: 0 }, P = { x: 0, y: 0, nx: 0, ny: 0, hot: 0, click: 0, kt: 0, aspect: 1, w: 1, h: 1, mobile: false, t: 0 };
  const cols = CH.map((c) => ({ bg: K.col(c.bg), fg: K.col(c.fg), ul: K.col(c.ul) }));
  const v3 = new T3.Vector3(), cA = new T3.Color(), cB = new T3.Color();

  /* ---------- post chain: set → bright pass → blur → composite (iris, headline, foreground, grain) ---------- */
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const IRIS = `
    uniform sampler2D tA; uniform sampler2D tB; uniform vec4 uIris; uniform float uIrisRound; uniform float uIrisOn; uniform float uAspect; uniform vec2 uPx;
    float iris(vec2 uv){
      if (uIrisOn < 0.5) return 0.0;
      vec2 p = (uv - uIris.xy) * vec2(uAspect, 1.0), b = uIris.zw * vec2(uAspect, 1.0);
      float r = uIrisRound * min(b.x, b.y); vec2 q = abs(p) - b + r;
      float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      return 1.0 - smoothstep(-uPx.y, uPx.y, sd);
    }`;
  function buildPost() {
    postCam = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1); postScene = new T3.Scene();
    quad = new T3.Mesh(new T3.PlaneGeometry(2, 2), null); quad.frustumCulled = false; postScene.add(quad);
    const iu = () => ({ tA: { value: null }, tB: { value: null }, uIris: { value: new T3.Vector4(0.5, 0.5, 0, 0) }, uIrisRound: { value: 0 }, uIrisOn: { value: 0 }, uAspect: { value: 1 }, uPx: { value: new T3.Vector2(0.001, 0.001) } });
    mBright = new T3.ShaderMaterial({ uniforms: Object.assign(iu(), { uTh: { value: 1.25 } }), vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: 'varying vec2 vUv;' + IRIS + ' uniform float uTh; void main(){ vec3 c = mix(texture2D(tA, vUv).rgb, texture2D(tB, vUv).rgb, iris(vUv)); float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(uTh, uTh + 0.7, l), 1.0); }' });
    mBlur = new T3.ShaderMaterial({ uniforms: { tD: { value: null }, uDir: { value: new T3.Vector2(1, 0) } }, vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: 'varying vec2 vUv; uniform sampler2D tD; uniform vec2 uDir; void main(){ vec3 c = texture2D(tD, vUv).rgb * 0.227; c += (texture2D(tD, vUv + uDir * 1.385).rgb + texture2D(tD, vUv - uDir * 1.385).rgb) * 0.316; c += (texture2D(tD, vUv + uDir * 3.231).rgb + texture2D(tD, vUv - uDir * 3.231).rgb) * 0.0703; gl_FragColor = vec4(c, 1.0); }' });
    mComp = new T3.ShaderMaterial({ vertexShader: VS, depthTest: false, depthWrite: false,
      uniforms: Object.assign(iu(), { tF: { value: null }, tG: { value: null }, tText: { value: null }, uText: { value: new T3.Color() }, uUnder: { value: new T3.Color() }, uTextN: { value: new T3.Color() }, uUnderN: { value: new T3.Color() }, uTextOn: { value: 1 },
        uFgOn: { value: 0 }, uScrim: { value: 0 }, uScrimCol: { value: new T3.Color() }, uScrimRect: { value: new T3.Vector4(0.25, 0.5, 0.2, 0.2) }, uTime: { value: 0 }, uBloom: { value: 0.2 }, uCA: { value: 0 }, uCut: { value: 0 }, uCutCol: { value: new T3.Color() }, uVig: { value: 0.1 }, uGrain: { value: 0.014 } }),
      fragmentShader: `varying vec2 vUv;` + IRIS + `
        uniform sampler2D tF; uniform sampler2D tG; uniform sampler2D tText; uniform vec3 uText; uniform vec3 uUnder; uniform vec3 uTextN; uniform vec3 uUnderN; uniform float uTextOn; uniform float uFgOn;
        uniform float uScrim; uniform vec3 uScrimCol; uniform vec4 uScrimRect; uniform float uTime; uniform float uBloom; uniform float uCA; uniform float uCut; uniform vec3 uCutCol; uniform float uVig; uniform float uGrain;
        vec3 px(vec2 uv){ return mix(texture2D(tA, uv).rgb, texture2D(tB, uv).rgb, iris(uv)); }
        vec3 toS(vec3 c){ c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
        float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        void main(){
          vec2 d = vUv - 0.5; vec3 c;
          if (uCA > 0.001) { vec2 o = d * uCA * 0.03; c = vec3(px(vUv + o).r, px(vUv).g, px(vUv - o).b); } else c = px(vUv);
          c += texture2D(tG, vUv).rgb * uBloom;
          c *= 1.0 - uVig * smoothstep(0.35, 0.95, length(d * vec2(1.0, 0.85)) * 1.25);
          vec4 tx = texture2D(tText, vUv); float ir = iris(vUv);
          if (uScrim > 0.001) { vec2 q = (abs(vUv - uScrimRect.xy) - uScrimRect.zw) * vec2(uAspect, 1.0); float m = 1.0 - smoothstep(-0.02, 0.2, max(q.x, q.y)); c = mix(c, uScrimCol, m * uScrim * (1.0 - ir)); }
          c = mix(c, mix(uText, uTextN, ir), tx.r * tx.a * uTextOn); c = mix(c, mix(uUnder, uUnderN, ir), tx.g * tx.a * uTextOn);
          if (uFgOn > 0.5) { vec4 f = texture2D(tF, vUv); float m = 1.0 - ir; c = f.rgb * m + c * (1.0 - f.a * m); }
          c = mix(c, uCutCol, uCut);
          vec3 s = toS(min(c, vec3(1.0)));
          s += (hash(vUv * 917.0 + fract(uTime) * 61.0) - 0.5) * uGrain;
          gl_FragColor = vec4(s, 1.0);
        }` });
  }
  function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(postScene, postCam); }

  /* ---------- headline: the DOM lays it out, WebGL paints it, so set pieces can pass in front of it ---------- */
  function splitWords() {
    const walk = (node) => { [...node.childNodes].forEach((ch) => {
      if (ch.nodeType === 3) { const frag = document.createDocumentFragment(); ch.textContent.split(/(\s+)/).forEach((w) => { if (!w) return; if (/^\s+$/.test(w)) frag.appendChild(document.createTextNode(' ')); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.appendChild(s); } }); node.replaceChild(frag, ch); }
      else if (ch.nodeType === 1) walk(ch);
    }); };
    walk(say);
  }
  function drawText() {
    if (!textCanvas) return;
    const c = textCanvas, g = c.getContext('2d'), R = hero.getBoundingClientRect();
    const nw = Math.max(2, Math.round(W * dpr)), nh = Math.max(2, Math.round(Hh * dpr)); if (c.width !== nw || c.height !== nh) textTex.dispose();
    c.width = nw; c.height = nh; g.clearRect(0, 0, c.width, c.height);
    g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    let iT = 1e9, iB = -1e9, iL = 1e9, iR = -1e9;
    say.querySelectorAll('.w').forEach((el) => {
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
      g.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + fs + 'px ' + cs.fontFamily; try { g.letterSpacing = cs.letterSpacing; } catch (e) {}
      const m = g.measureText(el.textContent), asc = m.fontBoundingBoxAscent || fs * 0.8, desc = m.fontBoundingBoxDescent || fs * 0.2;
      const x = r.left - R.left, base = r.top - R.top + (r.height - (asc + desc)) / 2 + asc, sx = m.width > 0 ? Math.min(1, r.width / m.width) : 1;
      g.save(); g.translate(x, base); g.scale(sx, 1); g.fillStyle = '#f00'; g.fillText(el.textContent, 0, 0); g.restore();
      iT = Math.min(iT, base - (m.actualBoundingBoxAscent || asc * 0.9)); iB = Math.max(iB, base); iL = Math.min(iL, x); iR = Math.max(iR, x + r.width);
      if (el.closest('u')) { g.fillStyle = '#0f0'; g.fillRect(x, base + fs * 0.09, r.width, Math.max(1.5, fs * 0.085)); }
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    /* where the headline's ink sits (top of the tallest letter to the last baseline), the right margin and the control bar: sets line things up with these */
    { const nav = hero.querySelector('.nav'), ctl = hero.querySelector('.ctl'), nr = nav ? nav.getBoundingClientRect() : null, cr = ctl ? ctl.getBoundingClientRect() : null;
      if (iB > iT) H.layout = { say: { l: iL, t: iT, r: iR, b: iB }, navR: nr ? nr.right - R.left : W * 0.967, ctlT: cr ? cr.top - R.top : Hh * 0.92 }; }
    textTex.needsUpdate = true;
    const sr = say.getBoundingClientRect(); mComp.uniforms.uScrimRect.value.set((sr.left + sr.width / 2 - R.left) / W, 1 - (sr.top + sr.height / 2 - R.top) / Hh, sr.width / 2 / W, sr.height / 2 / Hh);
  }

  /* ---------- sizing and quality ---------- */
  function size() {
    const r = hero.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); Hh = Math.max(1, Math.round(r.height));
    dpr = Math.max(1, Math.min(TIERS[tier], window.devicePixelRatio || 1, Math.sqrt(5.2e6 / (W * Hh))));
    renderer.setPixelRatio(dpr); renderer.setSize(W, Hh, false);
    const pw = Math.round(W * dpr), ph = Math.round(Hh * dpr);
    [rtA, rtB, rtF].forEach((t) => t.setSize(pw, ph)); [rtG1, rtG2].forEach((t) => t.setSize(Math.max(2, pw >> 2), Math.max(2, ph >> 2)));
    H.U.uRes.value.set(pw, ph);
    /* touch each target now, so its memory is claimed here and not on the first frame of the first transition */
    [rtA, rtB, rtF].forEach((t) => { renderer.setRenderTarget(t); renderer.clear(); }); renderer.setRenderTarget(null);
    P.w = W; P.h = Hh; P.aspect = W / Hh; P.mobile = W < 820;
    Object.values(H.defs).forEach((d) => d.inst && fit(d.inst));
    drawText();
  }
  function fit(inst) {
    const c = inst.camera; c.aspect = W / Hh;
    if (P.mobile) c.setViewOffset(W, Hh, 0, -Hh * (inst.shiftY ?? 0.17), W, Hh); else c.setViewOffset(W, Hh, -W * (inst.shiftX ?? 0.17), 0, W, Hh);
    c.updateProjectionMatrix(); inst.resize && inst.resize(W, Hh, P);
  }
  function ensure(def) {
    if (!def) return null; if (def.inst || def.failed) return def.inst;
    try { const b0 = performance.now(); def.inst = def.build({ renderer, H, P }); (H.perf = H.perf || {})[def.id] = Math.round(performance.now() - b0); fit(def.inst); try { def.feast = H.feast ? H.feast(def.id, def.inst) : null; } catch (e) { console.warn('feast ' + def.id, e); } renderer.compile(def.inst.scene, def.inst.camera); qHold = performance.now() / 1000 + 1.5; qT = 0; qN = 0; }
    catch (e) { def.failed = true; console.error('set ' + def.id, e); }
    return def.inst;
  }
  /* Draw a set once, off-screen, so its shaders are linked, its textures and buffers are on the GPU and its shadow map exists.
     Paid here it is a pause before the film starts; paid later it is a freeze in the middle of a transition. */
  function prerender(inst) {
    if (!inst || inst._pre) return; inst._pre = true; const texs = new Set(), unc = [], hid = [];
    try { P.kt = 0; inst.update(0.02, 0, 0, P); } catch (e) { console.warn('prerender', e); }
    /* everything is drawn this once, hidden or out of view or not: what first shows mid-film must not have to compile then */
    inst.scene.traverse((o) => { if (!o.visible && !o.isLight) { o.visible = true; hid.push(o); } if (!o.material) return; if (o.frustumCulled) { o.frustumCulled = false; unc.push(o); }
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (!m) return; for (const k in m) { const v = m[k]; if (v && v.isTexture) texs.add(v); } if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k] && m.uniforms[k].value; if (v && v.isTexture) texs.add(v); } }); });
    texs.forEach((t) => { if (t.isRenderTargetTexture || !t.image || !(t.image.width > 0)) return; try { renderer.initTexture(t); } catch (e) {} });
    try { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(rtA); renderer.render(inst.scene, inst.camera); renderer.setRenderTarget(null); } catch (e) { console.warn('prerender', e); }
    unc.forEach((o) => (o.frustumCulled = true)); hid.forEach((o) => (o.visible = false)); inst._sh = 0;
  }
  /* Before the film starts: build every set, wait for its pictures, link its shaders in the background, draw it once.
     The first frame holds still meanwhile and a line fills along the bottom of the stage. */
  async function preload() {
    loading = true; stillDone = false; hero.classList.add('is-loading'); const n = ranges.length, bar = (p) => hero.style.setProperty('--load', p.toFixed(3)), tick = () => new Promise((r) => setTimeout(r, 0)), t0 = performance.now(), insts = () => ranges.map((r) => H.defs[r.id] && H.defs[r.id].inst).filter(Boolean);
    try { bar(0.06); await new Promise((r) => { requestAnimationFrame(() => setTimeout(r, 0)); setTimeout(r, 150); }); /* a tab in the background gets no frames: carry on loading anyway */
      for (let i = 1; i < n; i++) { ensure(H.defs[ranges[i].id]); bar(0.06 + 0.34 * i / (n - 1)); await tick(); }
      const waits = (K.pending || []).slice(); insts().forEach((q) => { if (q.ready) waits.push(q.ready); if (renderer.compileAsync) waits.push(renderer.compileAsync(q.scene, q.camera).catch(() => 0)); });
      await Promise.race([Promise.all(waits), new Promise((r) => setTimeout(r, 7000))]); await tick(); stillDone = false; bar(0.55);
      const all = insts(); for (let i = 0; i < all.length; i++) { prerender(all[i]); bar(0.55 + 0.45 * (i + 1) / all.length); await tick(); }
    } catch (e) { console.warn('preload', e); }
    (H.perf = H.perf || {}).preload = Math.round(performance.now() - t0);
    loading = false; hero.classList.remove('is-loading'); lastFrame = performance.now() / 1000; qHold = lastFrame + 1.5; qT = qN = qSlow = qGood = 0;
  }

  /* ---------- playhead ---------- */
  function goto(i, hard) {
    i = K.clamp(i, 0, N - 1); const target = i + 0.002; holdUntil = 0;
    if (RM || nogl || hard || Math.abs(target - T) > 1.7) { cutTo = target; cut = Math.max(cut, 0.001); seeking = false; }
    else { Tt = target; seeking = true; }
  }
  function step(dir) { const f = T - Math.floor(T), base = Math.floor(T + 0.02); goto(dir > 0 ? base + 1 : (f > 0.3 ? base : base - 1)); }
  H.goto = goto; H.step = step; H.set = (v) => { T = Tt = K.clamp(v, 0, END); cut = 0; cutTo = null; seeking = false; };
  H.state = () => ({ T, Tt, playing, ci, dpr, W, Hh, tier, loading, hz: Math.round(1 / vsP), every: rDiv, sound: audio ? { on: sndOn, paused: audio.paused, muted: audio.muted, at: +audio.currentTime.toFixed(2), film: +filmTime(Tt).toFixed(2), vol: +sndVol.toFixed(2), src: audio.src.split('/').pop(), ready: audio.readyState, dur: audio.duration } : null });
  H.lock = (i) => { qLock = true; if (i != null) { tier = i; size(); } };

  function rangeAt(v) { for (let i = ranges.length - 1; i >= 0; i--) if (v >= ranges[i].a) return i; return 0; }
  function project(inst, kt) {
    const q = inst.portal && inst.portal(); if (!q) return null;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let sx = -1; sx <= 1; sx += 2) for (let sy = -1; sy <= 1; sy += 2) {
      v3.copy(q.c).addScaledVector(q.hx, sx).addScaledVector(q.hy, sy).project(inst.camera);
      const u = v3.x * 0.5 + 0.5, v = v3.y * 0.5 + 0.5; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v);
    }
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, hx: (x1 - x0) / 2, hy: (y1 - y0) / 2, round: q.round || 0 };
  }

  /* ---------- music: silent until asked for, and in step with the film ----------
     The track starts with the film, muted (browsers allow nothing else before a click). The toggle only opens the sound, so what is
     heard is always the bar the picture is on. It pauses with the film, follows a jump on the timeline, and plays out over the last frame. */
  let audio = null, sndOn = false, sndVol = 0, sndRun = null, sndBtn = null;
  const filmTime = (v) => { const i = Math.min(N - 1, Math.max(0, Math.floor(v))); let s = 0; for (let j = 0; j < i; j++) s += DUR[j]; return s + (v - i) * DUR[i]; };
  function sound() {
    if (audio) return audio; audio = new Audio(); audio.preload = 'auto'; audio.loop = false; audio.muted = true; try { audio.volume = 0; } catch (e) {}
    /* the track as supplied is Opus in an MP4; where that cannot be played there is an AAC copy. Both carry the .mp4 name, the one the host serves */
    const aac = K.url('music-aac.mp4'); let fell = !audio.canPlayType('audio/mp4; codecs="opus"'); audio.addEventListener('error', () => { if (!fell) { fell = true; audio.src = aac; audio.load(); } });
    audio.src = fell ? aac : K.url('music.mp4'); return audio;
  }
  function paintSound() { if (!sndBtn) return; sndBtn.setAttribute('aria-pressed', sndOn ? 'true' : 'false'); sndBtn.setAttribute('aria-label', sndOn ? 'Sound is on. Turn the music off' : 'Sound is off. Turn the music on'); const b = sndBtn.querySelector('b'); if (b) b.textContent = sndOn ? 'on' : 'off'; }
  function toggleSound() {
    sndOn = !sndOn; paintSound(); const a = sound(); a.muted = !sndOn; if (!sndOn) return;
    /* this click is what lets the browser play at all: start here, in step, and stop again at once if the film is paused */
    const run = playing && active && !loading; try { if (a.readyState > 0 && Tt < END - 0.001) a.currentTime = Math.min(filmTime(Tt), (a.duration || 1e9) - 0.05); } catch (e) {}
    const p = a.play(); if (p && p.then) p.then(() => { if (!run) a.pause(); }, () => { sndOn = false; a.muted = true; paintSound(); });
  }
  function syncAudio(dt) {
    if (!audio) { if (loading || (!ready && !nogl)) return; sound(); }
    const run = playing && active && !loading && !document.hidden && !(drag && drag.moved), ended = Tt >= END - 0.001, target = sndOn && run ? 0.85 : 0;
    sndVol += (target - sndVol) * (1 - Math.exp(-dt * (target > sndVol ? 5 : 10))); if (Math.abs(target - sndVol) < 0.004) sndVol = target;
    try { audio.volume = sndVol; } catch (e) {} audio.muted = !sndOn;
    if (run !== sndRun) { sndRun = run; hero.classList.toggle('snd-run', run); }
    if (run) {
      if (!ended && audio.readyState > 0 && !audio.seeking && Math.abs(audio.currentTime - filmTime(Tt)) > 0.75) { try { audio.currentTime = Math.min(filmTime(Tt), (audio.duration || 1e9) - 0.05); } catch (e) {} }
      if (audio.paused && !audio.ended) { const p = audio.play(); if (p && p.catch) p.catch(() => {}); }
    } else if (!audio.paused && (sndVol <= 0.01 || !sndOn)) audio.pause();
  }

  function frame(now) {
    const t = now / 1000; let dt = Math.min(0.05, Math.max(0, t - lastFrame)); const raw = t - lastFrame; lastFrame = t;
    syncAudio(dt);
    if (nogl) { /* no WebGL: the statement on the era's colour; caption and timeline still play and step */
      if (cutTo != null) { T = Tt = cutTo; cutTo = null; cut = 0; } else if (playing && active) Tt = Math.min(END, Tt + dt / DUR[Math.min(N - 1, Math.floor(Tt))]);
      T = Tt; seeking = false; ui(); return; }
    if (!ready || !active) return;
    if (loading) { if (stillDone) return; stillDone = true; }
    /* adaptive quality. The target is the display's own rate, or 60 a second on faster displays. If a fifth of the frames in a second
       miss it, the resolution steps down at once; it steps back up only after six clean seconds, and gives up on a level that failed twice.
       Frames slower than 10 fps are a hidden or throttled tab, not a slow GPU, and are ignored; nothing changes in mid-transition. */
    if (!qLock && !loading && raw > 0.004 && raw < 0.1 && t > qHold) { const tp = Math.min(0.0182, vsP * rDiv); qT += raw; qN++; if (raw > tp * 1.45) qSlow++;
      if (qT > 1 && lastKt <= 0) { const slow = qSlow / qN; qT = 0; qN = 0; qSlow = 0;
        if (slow > 0.2 && tier > 0) { tier--; if (t - qUp < 14) qCap = tier; qGood = 0; size(); qHold = t + 0.7; }
        else if (slow < 0.04) { if (++qGood >= 6 && tier < Math.min(qCap, TIERS.length - 1) && TIERS[tier] < (window.devicePixelRatio || 1) && TIERS[tier] < Math.sqrt(5.2e6 / (W * Hh))) { tier++; qUp = t; qGood = 0; size(); qHold = t + 0.7; } }
        else qGood = 0; } }

    /* playhead */
    if (cutTo != null) { cut = Math.min(1, cut + dt / 0.2); if (cut >= 1) { T = Tt = cutTo; cutTo = null; } }
    else { cut = Math.max(0, cut - dt / 0.5);
      if (drag && drag.moved) Tt = K.clamp(drag.T0 - (drag.x - drag.x0) / W * 1.5, 0, END);
      else if (playing && !seeking && t > holdUntil) Tt = Math.min(END, Tt + dt / DUR[Math.min(N - 1, Math.floor(Tt))]); }
    const before = T; T += (Tt - T) * (1 - Math.exp(-dt * (seeking ? 3.4 : drag ? 14 : 10)));
    if (seeking && Math.abs(Tt - T) < 0.006) seeking = false;
    const speed = dt > 0 ? Math.abs(T - before) / dt : 0;

    ptr.x += (ptr.tx - ptr.x) * (1 - Math.exp(-dt * 4)); ptr.y += (ptr.ty - ptr.y) * (1 - Math.exp(-dt * 4));
    const tt = RM ? 0 : t; P.x = RM ? 0 : ptr.x + Math.sin(tt * 0.31) * 0.06; P.y = RM ? 0 : ptr.y + Math.cos(tt * 0.23) * 0.05; P.t = tt;
    /* where the pointer is on the picture (clip space), how present it is, and whether it just clicked */
    ptr.hot += ((ptr.on && !RM ? 1 : 0) - ptr.hot) * (1 - Math.exp(-dt * 6)); P.nx = ptr.rx; P.ny = -ptr.ry; P.hot = ptr.hot; P.click = ptr.click; ptr.click = 0;

    /* which set is on stage, and is the next one visible through its aperture */
    const si = rangeAt(T), R = ranges[si], def = H.defs[R.id], inst = ensure(def);
    if (!inst) { /* a set that failed to load is stepped over, not waited for */ if (si < ranges.length - 1 && (playing || seeking)) T = Tt = Math.min(END, R.b + 0.002); ui(); return; }
    const k = T - R.a, len = R.b - R.a, out = inst.outStart ?? 0.42, nextDef = si < ranges.length - 1 ? H.defs[ranges[si + 1].id] : null;
    const kt = nextDef ? K.clamp((k - (len - out)) / out) : 0;
    let next = null;
    if (nextDef && k > len - out - 0.3) next = ensure(nextDef);
    /* in a transition two sets are on screen at once: their shadow maps take turns, one a frame */
    const both = !!(next && kt > 0); fN++; lastKt = kt; renderer.shadowMap.autoUpdate = false;
    if (both) { P.kt = 0; next.update(k - len, tt, RM ? 0 : dt, P); nextDef.feast && nextDef.feast(k - len, tt, P); renderer.shadowMap.needsUpdate = !next._sh || (fN & 1) === 0; next._sh = 1; renderer.setRenderTarget(rtB); renderer.render(next.scene, next.camera); }
    P.kt = kt; inst.update(k, tt, RM ? 0 : dt, P); def.feast && def.feast(k, tt, P);
    renderer.shadowMap.needsUpdate = !inst._sh || !both || (fN & 1) === 1; inst._sh = 1; renderer.setRenderTarget(rtA); renderer.render(inst.scene, inst.camera); renderer.shadowMap.needsUpdate = false;

    /* foreground matte: pieces flagged on layer 2, cut off at the headline's depth, drawn again over the type */
    const fgOn = !!inst.textDepth && !P.mobile;
    if (fgOn) {
      const cam = inst.camera, far = cam.far, bg = inst.scene.background, fog = inst.scene.fog;
      cam.far = inst.textDepth; cam.layers.set(2); cam.updateProjectionMatrix(); inst.scene.background = null; inst.scene.fog = null;
      renderer.setRenderTarget(rtF); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(inst.scene, cam);
      cam.far = far; cam.layers.set(0); cam.updateProjectionMatrix(); inst.scene.background = bg; inst.scene.fog = fog;
    }

    /* iris from the aperture */
    const irisAt = inst.irisAt ?? 0.3, e = kt > 0 ? K.ease(K.smooth(1 - irisAt, 1, kt)) : 0;
    let iris = null; if (e > 0) iris = project(inst, kt);
    [mBright, mComp].forEach((m) => { const u = m.uniforms; u.tA.value = rtA.texture; u.tB.value = rtB.texture; u.uAspect.value = W / Hh; u.uPx.value.set(1.5 / (W * dpr), 1.5 / (Hh * dpr));
      u.uIrisOn.value = iris ? 1 : 0;
      if (iris) { const g = Math.pow(e, 2.2); u.uIris.value.set(K.lerp(iris.cx, 0.5, g), K.lerp(iris.cy, 0.5, g), K.lerp(iris.hx, 0.75, g), K.lerp(iris.hy, 0.75, g)); u.uIrisRound.value = K.lerp(iris.round, 0, g); } });
    pass(mBright, rtG1); mBlur.uniforms.tD.value = rtG1.texture; mBlur.uniforms.uDir.value.set(4 / (W * dpr), 0); pass(mBlur, rtG2);
    mBlur.uniforms.tD.value = rtG2.texture; mBlur.uniforms.uDir.value.set(0, 4 / (Hh * dpr)); pass(mBlur, rtG1);

    /* headline ink follows the era */
    /* headline ink follows the era: inside one set it eases between chapters, across an iris it flips exactly at the iris edge */
    const a = Math.min(N - 1, Math.floor(T)), b = Math.min(N - 1, a + 1), same = CH[a].scene === CH[b].scene, f = same ? K.smooth(0.3, 0.7, T - a) : 0, cu = mComp.uniforms;
    cu.uText.value.copy(cA.copy(cols[a].fg).lerp(cols[b].fg, f)); cu.uUnder.value.copy(cB.copy(cols[a].ul).lerp(cols[b].ul, f)); cu.uTextN.value.copy(cols[b].fg); cu.uUnderN.value.copy(cols[b].ul);
    cu.tF.value = rtF.texture; cu.uFgOn.value = fgOn ? 1 : 0; cu.tG.value = rtG1.texture; cu.tText.value = textTex; cu.uTime.value = tt;
    cu.uCA.value = RM ? 0 : K.clamp(speed * 0.9 - 0.2, 0, 1) * 0.8; cu.uCut.value = K.ease(cut); cu.uCutCol.value.copy(cols[K.clamp(Math.floor(cutTo ?? T), 0, N - 1)].bg);
    cu.uBloom.value = inst.bloom ?? 0.2; cu.uVig.value = inst.vig ?? 0.1;
    cu.uScrim.value = typeof inst.scrim === 'function' ? inst.scrim(k) : (inst.scrim || 0); cu.uScrimCol.value.copy(cA.copy(cols[a].bg).lerp(cols[b].bg, f)); if (inst.tint) cu.uScrimCol.value.copy(inst.tint);
    pass(mComp, null);

    ui();
  }

  /* ---------- interface ---------- */
  let els = {};
  function ui() {
    const idx = K.clamp(Math.floor(T + 0.06), 0, N - 1);
    if (idx !== ci) {
      ci = idx; const c = CH[idx];
      els.year.textContent = c.y; els.name.textContent = c.name; els.line.textContent = c.line;
      hero.style.setProperty('--fg', c.fg); hero.style.setProperty('--bg', c.bg); hero.dataset.ch = idx; hero.classList.toggle('is-end', idx === N - 1);
      els.ticks.forEach((b, i) => { if (i === idx) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    }
    els.ticks.forEach((b, i) => { const f = K.clamp(T - i).toFixed(3); if (b._f !== f) { b._f = f; b.style.setProperty('--f', f); } });
    const atEnd = Tt >= END - 0.001, st = atEnd ? 'replay' : playing ? 'pause' : 'play';
    if (els.play.dataset.st !== st) { els.play.dataset.st = st; els.play.setAttribute('aria-label', st === 'replay' ? 'Replay from 1890' : st === 'pause' ? 'Pause' : 'Play'); }
    const offers = T > N - 0.5; if (hero.classList.contains('has-offers') !== offers) hero.classList.toggle('has-offers', offers);
  }
  function bind() {
    els = { year: hero.querySelector('.era-year'), name: hero.querySelector('.era-name'), line: hero.querySelector('.era-line'), play: hero.querySelector('.ctl-play'), ticks: [...hero.querySelectorAll('.tl button')] };
    els.ticks.forEach((b, i) => b.addEventListener('click', () => goto(i)));
    hero.querySelector('.ctl-prev').addEventListener('click', () => step(-1));
    hero.querySelector('.ctl-next').addEventListener('click', () => step(1));
    sndBtn = hero.querySelector('.snd'); if (sndBtn) { sndBtn.addEventListener('click', toggleSound); paintSound(); }
    els.play.addEventListener('click', () => { if (Tt >= END - 0.001) { playing = !RM; goto(0, true); } else playing = !playing; });
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); ptr.tx = ptr.rx = ((e.clientX - r.left) / r.width - 0.5) * 2; ptr.ty = ptr.ry = ((e.clientY - r.top) / r.height - 0.5) * 2; ptr.on = e.pointerType !== 'touch' && !e.target.closest('.nav,.foot') ? 1 : 0; if (drag) { drag.x = e.clientX; if (!drag.moved && Math.abs(drag.x - drag.x0) > 8) { drag.moved = true; seeking = false; hero.classList.add('dragging'); try { hero.setPointerCapture(e.pointerId); } catch (err) {} } } });
    hero.addEventListener('pointerleave', () => { ptr.tx = 0; ptr.ty = 0; ptr.on = 0; });
    hero.addEventListener('pointerdown', (e) => { if (e.button || RM || e.target.closest('a,button')) return; drag = { x0: e.clientX, x: e.clientX, T0: Tt, moved: false }; });
    const end = () => { if (drag && drag.moved) { holdUntil = performance.now() / 1000 + 1.4; hero.classList.remove('dragging'); } else if (drag) ptr.click = 1; drag = null; };
    hero.addEventListener('pointerup', end); hero.addEventListener('pointercancel', end);
    document.addEventListener('keydown', (e) => { if (!active || e.altKey || e.metaKey || e.ctrlKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') { step(1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); } });
    new IntersectionObserver((es) => { active = es[0].intersectionRatio > 0.2 && !document.hidden; }, { threshold: [0, 0.2, 0.5] }).observe(hero);
    document.addEventListener('visibilitychange', () => { if (document.hidden && audio && !audio.paused) audio.pause(); if (document.hidden) active = false; else { const r = hero.getBoundingClientRect(); active = r.bottom > innerHeight * 0.2 && r.top < innerHeight * 0.8; } });
    let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(size, 80); });
  }

  function fail() { nogl = true; if (hero) hero.classList.add('nogl'); }
  function boot() {
    hero = document.getElementById('hero'); if (!hero) return; mount = hero.querySelector('.gl'); say = document.getElementById('say');
    bind(); ui();
    H.tick = frame; lastFrame = performance.now() / 1000;
    /* what the display runs at is the short end of the recent gaps between callbacks. On displays faster than 60 Hz the film is drawn
       every second or third callback: an even 60 a second looks smoother than an uneven 100 */
    const loop = (now) => { requestAnimationFrame(loop); const d = (now - lastRaf) / 1000; lastRaf = now;
      if (d > 0.003 && d < 0.05) { vsBuf.push(d); if (vsBuf.length > 50) vsBuf.shift(); if (vsBuf.length >= 12 && rafN % 20 === 0) { const s = vsBuf.slice().sort((a, b) => a - b); vsP = s[Math.floor(s.length * 0.2)]; rDiv = Math.max(1, Math.round(0.0162 / vsP)); } }
      if (++rafN % rDiv) return; frame(now); };
    requestAnimationFrame(loop);
    if (!window.THREE) return fail();
    try { renderer = new T3.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' }); } catch (e) { return fail(); }
    if (!renderer.capabilities.isWebGL2) return fail();
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T3.PCFSoftShadowMap; renderer.setClearColor(0x000000, 1);
    renderer.domElement.setAttribute('aria-hidden', 'true'); mount.appendChild(renderer.domElement);
    const hf = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
    const mk = (o) => new T3.WebGLRenderTarget(4, 4, Object.assign({ minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, samples: 4, type: hf ? T3.HalfFloatType : T3.UnsignedByteType }, o));
    rtA = mk(); rtB = mk(); rtF = mk({ type: T3.UnsignedByteType }); rtG1 = mk({ samples: 0, depthBuffer: false }); rtG2 = mk({ samples: 0, depthBuffer: false });
    H.U.tNext.value = rtB.texture;
    buildPost(); splitWords();
    textCanvas = document.createElement('canvas'); textCanvas.width = textCanvas.height = 2; textTex = new T3.CanvasTexture(textCanvas); textTex.minFilter = textTex.magFilter = T3.LinearFilter; textTex.generateMipmaps = false;
    tier = (window.devicePixelRatio || 1) >= 1.75 ? 3 : 2; if (Math.min(innerWidth, innerHeight) < 600) tier = 2;
    const fonts = document.fonts ? Promise.all(['italic 400 40px Fraunces', '800 40px Fraunces', '500 20px "JetBrains Mono"', '700 20px "JetBrains Mono"', '600 20px "Space Grotesk"', '700 20px "Space Grotesk"'].map((f) => document.fonts.load(f).catch(() => 0))) : Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(() => {
      size(); const first = ensure(H.defs[ranges[0].id]); if (!first) return fail();
      hero.classList.add('gl-on'); ready = true; lastFrame = performance.now() / 1000; H.loaded = window.HERO_NOWARM ? Promise.resolve() : preload();
      document.fonts && document.fonts.ready.then(drawText);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
})();
