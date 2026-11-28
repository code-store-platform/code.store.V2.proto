/* Between eras: creative destruction, played as paper collage in front of the lens.
   Something from the era that is ending drifts across the frame; the figure of the era that is beginning comes after it,
   takes it in five bites, and goes. No logos, and nobody eats a person: people do the eating, period objects get eaten.
     1890  Herman Hollerith eats the clerk's ledger.
     1964  Thomas J. Watson eats a punched card.
     1981  Bill Gates eats a mainframe console.
     1995  Tim Berners-Lee eats a desktop PC.
     2010  Marc Benioff eats an install disc.
     2026  a prompt eats a subscription invoice.
   Heads are cut out of free-licence portraits (credits at the foot of the page) and split at the mouth line. */
(() => {
  const paper = (w, h, draw) => K.tex(w, h, (g) => { g.clearRect(0, 0, w, h); draw(g); });
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
  /* a bound account book */
  const LEDGER = () => [paper(760, 540, (g) => { rr(g, 6, 6, 748, 528, 22); g.fillStyle = '#243a31'; g.fill(); const R = K.rng(3); for (let i = 0; i < 1600; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)'; g.fillRect(8 + R() * 740, 8 + R() * 520, 2 + R() * 14, 2); }
    g.fillStyle = '#6b3f22'; rr(g, 6, 6, 120, 528, 22); g.fill(); [[620, 6], [620, 400]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x + 134, y); g.lineTo(x + 134, y + 134); g.lineTo(x, y === 6 ? y : y + 134); g.lineTo(y === 6 ? x : x + 134, y === 6 ? y : y + 134); g.closePath(); g.fill(); });
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(126, 6, 5, 528); g.strokeStyle = '#c9a24a'; g.lineWidth = 4; [90, 180, 360, 450].forEach((y) => { g.beginPath(); g.moveTo(10, y); g.lineTo(124, y); g.stroke(); });
    g.fillStyle = '#efe6cf'; rr(g, 230, 150, 400, 220, 8); g.fill(); g.strokeStyle = '#8a2b1f'; g.lineWidth = 5; g.strokeRect(246, 166, 368, 188); g.fillStyle = '#1d1a16'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 82px ' + K.SERIF; g.fillText('LEDGER', 430, 236); g.font = 'italic 500 44px ' + K.SERIF; g.fillText('accounts, 1889', 430, 308); }), 760 / 540];
  /* an 80-column card */
  const CARD = () => [paper(900, 400, (g) => { g.fillStyle = '#eadfbe'; g.beginPath(); g.moveTo(52, 4); g.lineTo(896, 4); g.lineTo(896, 396); g.lineTo(4, 396); g.lineTo(4, 52); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,45,20,0.35)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#7b3a2c'; g.font = '700 21px ' + K.MONO; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('HOLLERITH TABULATING CARD · 80 COLUMNS', 70, 26); const R = K.rng(8);
    for (let r = 0; r < 10; r++) for (let c = 0; c < 56; c++) { const x = 24 + c * 15.4, y = 58 + r * 33.4; if (R() < 0.13) { g.fillStyle = '#231a12'; g.fillRect(x - 1, y - 9, 9, 22); } else { g.fillStyle = 'rgba(123,58,44,0.6)'; g.font = '500 15px ' + K.MONO; g.fillText(String(r), x, y + 2); } } }), 900 / 400];
  /* a prompt with an appetite: the card opens along the line between what was asked and what was done */
  const PROMPT = () => paper(760, 460, (g) => { rr(g, 6, 6, 748, 448, 30); g.fillStyle = '#12151b'; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#1b2029'; rr(g, 6, 6, 748, 70, 30); g.fill(); g.fillStyle = '#ff00b0'; g.beginPath(); g.arc(50, 42, 12, 0, 7); g.fill();
    g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = '600 30px ' + K.MONO; g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillText('agent · make, not buy', 78, 43);
    g.font = '700 44px ' + K.MONO; g.fillStyle = '#ff6bd0'; g.fillText('>', 40, 152); g.fillStyle = '#fff'; g.fillText('build our own CRM', 84, 152);
    g.fillStyle = '#7ee2a2'; g.fillText('✓', 40, 322); g.fillStyle = '#fff'; g.fillText('live in 3 weeks', 84, 322); g.font = '500 30px ' + K.MONO; g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillText('€ 65 per seat → € 0', 84, 392); });
  /* software you had to install */
  const DISC = () => [paper(600, 600, (g) => { const c = 300; g.beginPath(); g.arc(c, c, 292, 0, 7); if (g.createConicGradient) { const cg = g.createConicGradient(0.6, c, c); ['#dfe3e8', '#f6d7e6', '#cfe6f4', '#f3f0c9', '#e3e6ea', '#cdeed8', '#e6d5f3', '#f4f6f8', '#dfe3e8'].forEach((col, i, a) => cg.addColorStop(i / (a.length - 1), col)); g.fillStyle = cg; } else g.fillStyle = '#dfe3e8'; g.fill();
    for (let r = 80; r < 290; r += 3) { g.strokeStyle = 'rgba(255,255,255,' + (r % 9 ? 0.05 : 0.14) + ')'; g.lineWidth = 1; g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); }
    /* the printed side */
    g.save(); g.beginPath(); g.arc(c, c, 286, 0, 7); g.clip(); g.fillStyle = '#f7f5ef'; g.fillRect(0, 0, 600, 250); g.fillStyle = '#1f4fd6'; g.fillRect(0, 196, 600, 54); g.fillStyle = '#16130f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 54px ' + K.SERIF; g.fillText('Business Suite 4.0', c, 122); g.font = '700 26px ' + K.MONO; g.fillStyle = '#fff'; g.fillText('INSTALL · DISC 1 OF 4', c, 224); g.fillStyle = 'rgba(22,19,15,0.75)'; g.font = '500 22px ' + K.MONO; g.fillText('CD-ROM · licence key inside', c, 62); g.restore();
    g.font = '500 20px ' + K.MONO; g.fillStyle = 'rgba(22,19,15,0.6)'; g.textAlign = 'center'; g.fillText('requires 64 MB of memory and a free weekend', c, 470);
    g.strokeStyle = 'rgba(22,19,15,0.3)'; g.lineWidth = 3; g.beginPath(); g.arc(c, c, 291, 0, 7); g.stroke(); g.fillStyle = 'rgba(235,238,242,0.96)'; g.beginPath(); g.arc(c, c, 70, 0, 7); g.fill(); g.strokeStyle = 'rgba(22,19,15,0.25)'; g.beginPath(); g.arc(c, c, 70, 0, 7); g.stroke(); g.beginPath(); g.arc(c, c, 44, 0, 7); g.stroke();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(c, c, 26, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }), 1];
  /* software you only ever rent */
  const INVOICE = () => [paper(720, 520, (g) => { g.fillStyle = '#fbfaf5'; g.beginPath(); g.moveTo(8, 8); g.lineTo(712, 8); g.lineTo(712, 496); for (let x = 712; x > 8; x -= 32) { g.lineTo(x - 16, 512); g.lineTo(x - 32, 496); } g.lineTo(8, 496); g.closePath(); g.fill(); g.strokeStyle = 'rgba(22,19,15,0.25)'; g.lineWidth = 3; g.stroke();
    g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#16130f'; g.font = '800 46px ' + K.SERIF; g.fillText('Subscription invoice', 40, 64); g.fillStyle = 'rgba(22,19,15,0.3)'; g.fillRect(40, 104, 640, 3);
    g.font = '500 30px ' + K.MONO; g.fillStyle = '#16130f'; [['37 seats × € 65', '€ 2 405'], ['seats in use: 14', ''], ['price change', '+12 %'], ['data export', 'not on plan']].forEach(([a, b], i) => { g.textAlign = 'left'; g.fillText(a, 40, 156 + i * 54); g.textAlign = 'right'; g.fillText(b, 680, 156 + i * 54); });
    g.fillStyle = 'rgba(22,19,15,0.3)'; g.fillRect(40, 360, 640, 3); g.font = '700 38px ' + K.MONO; g.fillStyle = '#16130f'; g.textAlign = 'left'; g.fillText('every month', 40, 410); g.textAlign = 'right'; g.fillText('€ 2 694', 680, 410);
    g.save(); g.translate(500, 250); g.rotate(-0.2); g.strokeStyle = '#e2311d'; g.lineWidth = 6; g.strokeRect(-150, -38, 300, 76); g.fillStyle = '#e2311d'; g.textAlign = 'center'; g.font = '700 34px ' + K.MONO; g.fillText('RENEWS ITSELF', 0, 2); g.restore(); }), 720 / 520];
  const DEF = {
    cards: { head: ['p-hollerith', 0.84, 0.625, 0.471], draw: LEDGER, vw: 0.26, crumb: '#e7dcc0' },
    main: { head: ['p-watson', 0.839, 0.632, 0.523], draw: CARD, vw: 0.34, crumb: '#eadfbe' },
    pc: { head: ['p-gates', 0.852, 0.599, 0.514], flip: true, cut: 'c360', vw: 0.25, crumb: '#b9bcba' },
    net: { head: ['p-tbl', 0.832, 0.621, 0.498], cut: 'pcxt', vw: 0.23, crumb: '#d9d4c6' },
    floor: { head: ['p-benioff', 0.759, 0.639, 0.655], flip: true, draw: DISC, vw: 0.21, crumb: '#e3e6ea' },
    city: { prompt: true, draw: INVOICE, vw: 0.27, crumb: '#fbfaf5' }
  };
  H.feast = (id, inst) => {
    const d = DEF[id]; if (!d || !inst || !inst.camera) return null; const cam = inst.camera; if (!cam.parent) inst.scene.add(cam);
    const eater = d.prompt ? K.puppet(PROMPT(), { h: 0.17, asp: 760 / 460, mouth: 0.5, mx: 0.22, fw: 0.9 }) : K.puppet('img/c/' + d.head[0], { h: 0.3, asp: d.head[1], mouth: d.head[2], mx: d.head[3], flip: d.flip });
    let victim; if (d.cut) victim = K.emblem(K.cutout('img/c/' + d.cut, { done: (a) => victim && victim.userData.fit(a) }), d.vw, 1); else { const [tex, asp] = d.draw(); victim = K.emblem(tex, d.vw, asp); }
    return K.feast({ camera: cam, eater, victim, vw: d.vw, x: 0.02, y: 0.17, my: (inst.shiftY ?? 0.17) + 0.03, k0: 0.1, k1: 0.56, crumb: d.crumb, seed: id.length * 7 + 1 });
  };
})();
