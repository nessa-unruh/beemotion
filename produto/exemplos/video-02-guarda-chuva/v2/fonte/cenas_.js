// ---------- cenas ----------
const S = 1.05, ANDA = articulado.passeio({ t0: -1.1, x0: 0, passos: 14, largura: 236, tempo: 0.44, para: false });
cena('c1', () => { // passeio confiante; a nuvem sobe atrás do telhado e percebe
  const z = vai(lt, 0, 1.15, 1.75, 1.02, curva.suave), up = curva.passa(passo(lt, 1.05, 1.4), 1.6) - 0.35 * passo(lt, 1.72, 1.8) + 0.5 * curva.passa(passo(lt, 1.95, 2.2)); camera(vai(lt, 0, 1.15, 520, 540), vai(lt, 0, 1.15, 900, 960), z, vai(lt, 0, 1.2, -4, 0));
  const X = media((x) => ANDA.x(x)), u = ANDA.u(lt), b = Math.cos((u - 0.3) * TAU);
  lugar({ rolar: 700 + X, solx: 190, soly: 560 });
  nuvenzinha({ x: 1330 - 470 * up, y: 690 + 12 * Math.sin(lt * 5), s: 0.72, k: 0.95, giro: -0.3 * (1 - passo(lt, 1.9, 2.2)), olhar: [-0.8, 0.5], olho: lt < 1.75 ? 1.25 : 1, palp: vai(lt, 1.95, 2.15, 0, 0.34), sobr: vai(lt, 1.95, 2.15, -0.1, 0.45), riso: vai(lt, 1.95, 2.2, -0.1, 1), abre: chaves(lt, [1.3, 0], [1.42, 0.35, 'chega'], [1.9, 0.3], [2.0, 0]), sx: 1 - 0.14 * assenta(lt - 1.4), sy: 1 + 0.2 * assenta(lt - 1.4) });
  galho(-1); teo(desloca(articulado.vai({ s: S, riso: 1.15, palp: 0.5, sobrY: 0.9 + 0.35 * b, sobr: -0.12, olhar: [0.5, 0], topete: 13 * Math.sin((u - 0.1) * TAU), cabeca: -0.1 }, ANDA, lt, { vivo: 1.4 }), 480 - X));
  luzQuente(0.9); grao(0.05); texto('c1-dia', { y: 300, tam: 100, ...T1, jeito: 'bloco' }); texto('c1-frase', { y: 412, tam: 100, ...T2, passo: 0.1, largura: 900 });
});
//C2
const FOGE = articulado.passeio({ t0: 2.02, x0: 470, passos: 3, largura: 175, tempo: 0.17, corre: false });
cena('c3', () => { // pingo no nariz, olha para cima, dilúvio, grito, tenta sair de fininho
  const plic = 0.5, chove = 1.25, grita = lt >= 1.33 && lt < 2.02, w = curva.chega(passo(lt, chove + 0.02, chove + 0.3)), ny = mistura(-60, 545, curva.passa(passo(lt, 0.72, 1.0), 1.3));
  const calma = { x: 470, s: S, vista: 0.3, riso: 0.95, palp: 0.42, sobrY: 0.4, olhar: [0.5, 0], molhado: w };
  let p = atua(calma,
    [plic + 0.07, 0.07, { palp: 1, quadril: 214, cabeca: 0.16, estica: 0.95, riso: -0.2, sobrY: -0.2 }, 'chega'], [0.7, 0.1, { palp: 0, olho: 1.2, vesgo: 0.75, olhar: [0.55, 0.75], quadril: 234, cabeca: 0.05, estica: 1, sobrY: 1, riso: -0.3 }],
    [0.92, 0.12, { vesgo: 0, olhar: [0.1, -1], cabeca: -0.3, iris: 0.75, olho: 1.28, abre: 0.3, sobrY: 1.5, inclina: -0.08, braP: [-0.35, 0.5], braL: [0.5, 0.7] }],
    [1.18, 0.14, { quadril: 168, estica: 0.86, cabeca: 0.1, inclina: 0.06, olho: 1.05, iris: 0.5, abre: 0.12, riso: -0.7, braP: [-0.5, 1.7], braL: [0.6, 1.9] }, 'suave'],
    [1.36, 0.1, { quadril: 236, estica: 1.18, cabeca: -0.05, inclina: 0, olho: 1.6, iris: 0.42, abre: 2.5, riso: 0.7, sobrY: 1.7, sobr: -0.35, olhar: [0, 0], braP: [-2.35, 0.15], braL: [2.35, 0.15], maoP: 'aberta', maoL: 'aberta', vista: 0, veia: 1 }],
    [2.08, 0.1, { quadril: 210, estica: 0.98, olho: 1.05, iris: 0.8, abre: 0, riso: -0.8, sobrY: 0.5, sobr: -0.2, vista: 0.75, veia: 0, braP: [-0.4, 0.9], braL: [0.55, 1.1], maoP: 'fechada', maoL: 'fechada', olhar: [0.3, -0.9], cabeca: 0.05 }]);
  if (grita) { p.molhado = 0; p.cabeca = 0.05 * Math.sin((lt - 1.33) * 40); }
  if (lt > 1.36 && grita) { const v = lt - 1.36; p.estica += 0.05 * Math.sin(v * 38); p.pulo = 90 * Math.abs(Math.sin(v * 9.8)); p.braP = [-2.35 + 0.28 * Math.sin(v * 44), 0.2]; p.braL = [2.35 + 0.28 * Math.sin(v * 44 + 2), 0.2]; const q = (s) => 0.7 * Math.sin(v * 31 + s); p.peP = { x: 470 - 62, y: -Math.max(0, 40 * Math.sin(v * 31)), r: 0.35 + q(0) * 0.5, chao: false }; p.peL = { x: 470 + 62, y: -Math.max(0, 40 * Math.sin(v * 31 + 3)), r: 0.35 + q(3) * 0.5, chao: false }; }
  const anda = lt > 2.02; if (anda) p = articulado.vai({ ...p, inclina: 0.3, quadril: 180, olhar: [0.3, -0.9], sobrY: 1 }, FOGE, lt, { vivo: 0.8 });
  const para = passo(lt, 2.86, 2.98); if (para) p = articulado.pose(p, { vista: 0.2, inclina: 0.1, quadril: 214, palp: 0.5, sobrY: -0.1, sobr: -0.15, olhar: [0, 0.05], olho: 1.1, riso: -0.9, braP: [0.02, 0.1], braL: [0.08, 0.1], cabeca: 0.1, iris: 0.9 }, curva.suave(para));
  const nx = 470 + (lt > 2.1 ? (FOGE.x(Math.max(2.1, lt - 0.14)) - 470) * 1 : 0) + 26 * assenta(lt - 2.75, 2, 6) * (lt > 2.75 ? 1 : 0), fx = 555;
  if (grita) camera(480, 935, 1.4 + 0.1 * passo(lt, 1.33, 2)); else camera(lt < chove ? vai(lt, 0.66, 1.05, 520, 540) : 540 + (nx - 470) * 0.75, lt < chove ? vai(lt, 0, 0.7, 900, 835) : 860, lt < chove ? vai(lt, 0.66, 1.05, 1.5, 1.0) : 1.04 + 0.05 * passo(lt, 2.8, 3.4)); sacode(chove, 20, 0.4); if (grita) treme(9, 3);
  const cz = 0.55 * passo(lt, 0.7, 1.4); if (grita) explode('#1f6fc4', '#39c0ee', 480, 900); else lugar({ cinza: cz, solx: 200, soly: 560 });
  if (lt > chove && !grita) poca(560, 1.15 * curva.chega(passo(lt, chove + 0.2, 3.2)));
  if (lt > chove) chuvinha(nx, grita ? 100 : ny + 60, grita ? CHAO : 760, grita ? 520 : 300, passo(lt, chove, chove + 0.08), { frente: false, n: 60 });
  teo(p);
  if (lt < plic) plano(1, () => { const q = gota(fx, mistura(-100, 1012, passo(lt, 0.12, plic) ** 2), 19); traco(q, 9, TI); pinta(q, '#a8e4ff'); }); borrifo(fx, 1010, 7, 90, (lt - plic) / 0.24, 1, 70); if (grita) for (let i = 0; i < 3; i++) borrifo(470, 900, 12, 330, ((lt * 2.6 + i / 3) % 1) * 0.98 + 0.01, 1, 270);
  if (lt > chove && !grita) chuvinha(nx, ny + 60, 760, 250, 0.8, { frente: true, n: 50 });
  if (!grita) nuvenzinha({ x: nx + 6 * tremor(lt * 2, 1) * w, y: ny - (grita ? 70 : 0), s: grita ? 1.05 : 0.9, raiva: 0.35 + 0.35 * w, sx: 1 + 0.12 * assenta(lt - chove), sy: 1 - 0.18 * assenta(lt - chove) + 0.03 * Math.sin(lt * 26) * w, giro: lt > 2.1 && lt < 2.9 ? 0.14 : 0, olhar: [entre01((p.x - nx) / 90, -1, 1), 0.85], palp: 0.25, sobr: 0.4, riso: 1, abre: lt > chove - 0.12 ? 0.95 : 0 });
  if (lt < 0.22) veu(1 - lt / 0.22, '#a9add2'); if (!grita) luzQuente(0.8 - cz); texto('c3-frase', { y: 300, tam: 150, ...T1, jeito: 'carimbo', giro: 3, treme: 3 });
});
const CORRE = articulado.passeio({ t0: -1.03, x0: 0, passos: 30, corre: true, largura: 400, tempo: 0.235, para: false });
cena('c4', () => { // perseguição: a rua corre, a nuvem não erra
  const foge = curva.parte(passo(lt, 2.42, 2.8)), entra = curva.chega(passo(lt, 0, 0.35)), px = mistura(150, 600, entra) + 40 * Math.sin(lt * 2.4) + 1100 * foge, nx = mistura(-300, 520, curva.chega(passo(lt, 0.05, 0.55))) + 130 * passo(lt, 0.5, 1.4) + 60 * Math.sin(lt * 2.4 - 0.5) + 1080 * curva.parte(passo(lt, 2.5, 2.84)), X = media((x) => CORRE.x(x)), u = CORRE.u(lt); camera(560, 930, 1.04 + 0.03 * Math.sin(lt * 5), -2.5 + 1.2 * Math.sin(lt * 3)); treme(2.2, 1);
  lugar({ rolar: 500 + X, cinza: 0.45, sol: 0 }); riscos(0.9, 20);
  const vira = passo(lt, 1.3, 1.42) * (1 - passo(lt, 2.1, 2.22)); chuvinha(nx + 60, 540, 760, 300, 1, { vento: -120, frente: false, n: 60, veloz: 3.6 });
  teo(desloca(articulado.vai({ s: S, molhado: 0.95, abre: mistura(0.85, 1.7, vira) + 0.2 * Math.sin(lt * 19), riso: mistura(-0.3, 0.2, vira), olho: mistura(1.2, 1.5, vira), iris: mistura(0.7, 0.45, vira), palp: 0, veia: vira > 0.5 ? 1 : 0, sobrY: 1.3 + 0.5 * vira, sobr: -0.35, olhar: [mistura(0.9, -0.5, vira), mistura(0, -1, vira)], topete: -20 }, CORRE, lt, { vivo: 1.35 }), px - CORRE.x(lt)));
  for (let k = 0; k < 14; k++) { const T = CORRE.toques[k + 4]; if (lt > T && lt < T + 0.32) borrifo(px + CORRE.x(T) - CORRE.x(lt) + 80, CHAO - 6, 6, 130, (lt - T) / 0.32); }
  chuvinha(nx + 40, 540, 760, 250, 0.75, { vento: -120, frente: true, n: 45, veloz: 3.6 });
  nuvenzinha({ x: nx, y: 460 - 26 * Math.sin(u * TAU), s: 0.95, raiva: 0.7, giro: 0.14, sx: 1.08 + 0.06 * Math.sin(lt * 19), sy: 0.94, olhar: [0.6, 0.8], palp: 0.2, sobr: 0.5, riso: 1, abre: 0.85 + 0.15 * Math.sin(lt * 15), bracos: [null, [300, 60 + 20 * Math.sin(lt * 14)]] });
  hidrante((((900 - lt * 2300) % 2600) + 2600) % 2600 - 500, 1.4, 1800); texto('c4-a', { y: 230, tam: 150, ...T1, giro: -2, passo: 0.05 }); texto('c4-b', { y: 230, tam: 150, ...T2, giro: 2, passo: 0.05, jeito: 'carimbo' });
});
//C5
const SEGURA = { braP: [0.95, 1.15], braL: [-0.62, 1.55] };
cena('c6', () => { // guarda-chuva sobe, a nuvem espreme, um pingo, murcha, sol
  const some = curva.suave(passo(lt, 0, 0.42)), espreme = passo(lt, 1.35, 1.5) * (1 - passo(lt, 2.0, 2.08)), murcha = curva.suave(passo(lt, 2.3, 2.75)), bom = curva.suave(passo(lt, 2.55, 2.95)), cz = 0.75 * (1 - bom); camera(540, mistura(980, 890, passo(lt, 0, 1.2)), vai(lt, 0.2, 1.2, 1.22, 1.03) + 0.05 * passo(lt, 1.3, 2.1) - 0.05 * bom, vai(lt, 0.2, 1.2, -4, 0)); sacode(2.72, 10, 0.4);
  lugar({ trecho: 1150, cinza: cz, sol: bom, solx: 800, soly: 560, arv: 1010, pos: 70 }); if (bom) { raios(790, 620, '#fff2b8', 0.2 * bom, { giro: 16 }); }
  const nx = 610 + 700 * curva.parte(passo(lt, 2.75, 3.4)), ny = 330 + 30 * murcha - 90 * passo(lt, 2.8, 3.4), ch = passo(lt, 0.3, 0.4) * (1 - passo(lt, 1.1, 1.3)); poca(540, 0.9);
  if (ch) chuvinha(600, 400, 600, 420, ch, { n: 60, chao: 620 });
  let p = atua({ x: 520, s: S * 0.96, vista: 0.6, ...SEGURA, molhado: vai(lt, 2.6, 3.3, 0.9, 0.35), riso: 0.6, palp: 0.3, sobrY: 0.5, olhar: [0.4, -0.3], quadril: 212, estica: 0.95 },
    [0.72, 0.2, { quadril: 234, estica: 1.07, inclina: -0.13, cabeca: -0.13, palp: 0.55, riso: 1.2, sobrY: 1.1 }], [1.45, 0.14, { olhar: [0.35, -1], palp: 0.2, inclina: -0.05, estica: 1, riso: 0.6 }], [2.28, 0.1, { olho: 1.25, palp: 0, sobrY: 1.6, abre: 0.25, riso: 0.2 }],
    [2.66, 0.12, { quadril: 176, estica: 0.86, abre: 0, riso: 1.1, palp: 0.7, sobrY: 0.2, olho: 1.05, braL: [-0.3, 1.9] }, 'suave'], [2.86, 0.12, { quadril: 236, estica: 1.12, inclina: -0.1, cabeca: -0.12, abre: 1.15, riso: 1.2, palp: 0.55, sobrY: 1.7, braL: [2.5, 0.3], maoL: 'aberta', olhar: [0.2, -0.3] }]);
  if (lt > 0.75 && lt < 1.3) { p.abre = 0.45 + 0.25 * Math.sin(lt * 34); p.estica += 0.015 * Math.sin(lt * 34); } if (lt > 2.86) { const v = lt - 2.86; p.pulo = 80 * Math.abs(Math.sin(v * 7.5)); p.estica = 1.05 + 0.08 * Math.sin(v * 15 + 0.8); p.braL = [1.95 + 0.35 * Math.sin(v * 17), 0.35]; p.abre = 1.0 + 0.2 * Math.sin(v * 30); }
  teo({ ...p, ...pes(520, 42, lt > 2.86 ? 0.3 : 0, lt > 2.86 ? 0.3 : 0), ...COMG({ gi: 0.06 + 0.05 * Math.sin(lt * 4) }) });
  if (lt > 1.98 && lt < 2.5) plano(1, () => { const u = passo(lt, 2.0, 2.22); if (u < 1) { const q = gota(620, mistura(420, 560, u * u), 20); traco(q, 9, TI); pinta(q, '#a8e4ff'); } }); borrifo(620, 560, 6, 90, (lt - 2.22) / 0.28);
  nuvenzinha({ x: nx + 9 * tremor(lt * 2, 3) * espreme, y: ny, s: 0.95 - 0.42 * murcha, sx: 1 - 0.36 * espreme + 0.12 * murcha * Math.sin(lt * 20) * (1 - passo(lt, 2.7, 2.9)), sy: 1 + 0.26 * espreme - 0.12 * murcha, raiva: 0.7 - 0.6 * murcha, olhar: lt < 1.35 ? [0, 0.8] : espreme ? [0, 0] : [-0.2, 0.9], palp: espreme ? 0.9 : 0.25 + 0.2 * murcha, palpB: espreme ? 0.4 : 0, sobr: espreme ? 0.6 : 0.4 - 0.9 * murcha, sobrY: murcha, riso: lt < 1.3 ? 0.8 : espreme ? -0.8 : -0.9, abre: lt < 1.2 ? 0.8 : 0, bochecha: 1 + espreme });
  if (some < 1) guardaFrente(540, mistura(960, 460, some), mistura(1560, 60, curva.vaivem(some)), 0.4 * some); clarao(2.72, 0.4, 0.55, '#fff2c0'); luzQuente(bom); texto('c6-frase', { y: 250, tam: 170, ...T2, giro: -2 });
});
cena('c7', () => { // silêncio, sol forte, só os olhos
  camera(560, 860, 1.42 + 0.06 * lt); lugar({ trecho: 1150, sol: 0, arv: null, pos: null }); solzao(860, 560, 150 + 8 * Math.sin(lt * 5)); raios(860, 480, '#fff6cf', 0.16, { giro: 5 });
  plano(1, (c) => { c.save(); c.globalAlpha = 0.35; c.fillStyle = '#4a2a6a'; c.fill(oval(540, CHAO + 8, 330, 34)); c.restore(); });
  const d = curva.suave(passo(lt, 0, 2.6)); teo({ x: 520, s: S, vista: 0.55, ...SEGURA, braL: [0.06, 0.12], molhado: 0.12, suor: 1, abre: lt > 2.35 ? 0.14 : 0, riso: -0.55, palp: 0.44, olho: 1.12, sobrY: -0.1, sobr: -0.2, quadril: 220 - 14 * d, estica: 1 - 0.05 * d, inclina: 0.04 + 0.05 * d, cabeca: 0.06 + 0.06 * d, topete: -14 * d, olhar: [chaves(lt, [0.55, 0], [0.63, -0.95, 'chega'], [1.2, -0.95], [1.3, 0.95, 'chega'], [1.95, 0.95], [2.05, 0, 'chega']), 0.03], ...COMG({ gi: 0.03, alto: 600 }) });
  luzQuente(1); g.save(); g.globalCompositeOperation = 'soft-light'; veu(0.4, '#ffd24a'); g.restore(); texto('c7-a', { y: 210, tam: 130, ...T1 }); texto('c7-b', { y: 210, tam: 145, ...T2 });
});
const VOLTA = articulado.passeio({ t0: 1.5, x0: 330, passos: 9, largura: 250, tempo: 0.36, para: false });
cena('c8', () => { // fecha, arremessa, sai; os olhos sobem atrás da lixeira
  const fecha = curva.chega(passo(lt, 0.02, 0.24)), voa = passo(lt, 0.62, 1.2), perto = curva.vaivem(passo(lt, 2.25, 2.75)); camera(mistura(540, 760, perto), mistura(910, 1220, perto), mistura(1.03, 1.75, perto), 2 * perto); sacode(1.2, 14, 0.4);
  lugar({ trecho: 2050, solx: 870, soly: 520, arv: 1040, pos: null }); const pulo = 30 * Math.max(0, Math.sin(entre01((lt - 1.2) / 0.22) * Math.PI)), sobe = curva.passa(passo(lt, 2.68, 2.92), 1.7), mais = curva.passa(passo(lt, 3.1, 3.26));
  if (lt > 2.62) nuvenzinha({ x: 770, y: 1400 - 190 * sobe - 40 * mais, s: 0.62, raiva: 0.25 + 0.3 * mais, olhar: [-0.8, 0], olho: 1.2, palp: 0.3 * mais, sobr: 0.55 * mais, riso: 1, abre: 0 });
  if (voa > 0 && voa < 1) plano(1, () => { g.save(); g.beginPath(); g.rect(-400, -900, 2000, 900 + CHAO - 40); g.clip(); em(mistura(740, 770, voa), 1200 - 2300 * voa * (1 - voa) + 140 * voa * voa, mistura(1.45, Math.PI, curva.suave(voa)), 1, 1, () => em(0, 200, 0, 1, 1, () => guarda(0.16, { alto: 440, larg: 340, cabo: 40 }))); g.restore(); });
  lixeira(770, CHAO - pulo); if (lt > 1.2) plano(1, () => { const q = CHAO - pulo - 268; g.save(); g.beginPath(); g.rect(600, q - 400, 400, 404); g.clip(); em(790, q + 60, 0.32 + 0.16 * assenta(lt - 1.2, 3, 6), 0.8, 0.8, () => em(0, 0, Math.PI, 1, 1, () => guarda(0, { alto: 300 }))); g.restore(); });
  let p = atua({ x: 330, s: S, vista: 0.45, braP: [1.05, 0.95], braL: [0.2, 0.3], molhado: 0.08, riso: -0.3, palp: 0.4, sobrY: -0.1, sobr: 0.2, olhar: [0.6, 0.1] },
    [0.46, 0.2, { vista: 0.9, inclina: -0.36, quadril: 182, estica: 0.93, braP: [-1.5, 0.7], braL: [1.35, 0.3], maoL: 'aberta', sobr: 0.45, riso: -0.9, palp: 0.25, cabeca: 0.12 }], [0.64, 0.1, { inclina: 0.55, quadril: 196, estica: 1.12, braP: [1.55, 0.08], braL: [-1.2, 0.5], maoP: 'aberta', abre: 1.1, riso: 0.2, sobr: 0.5, cabeca: 0.05 }, 'passa'],
    [1.12, 0.3, { inclina: 0.1, quadril: 226, estica: 1, braP: [0.3, 0.6], braL: [-0.2, 0.4], maoP: 'fechada', maoL: 'fechada', abre: 0, riso: 0.2, sobr: 0, vista: 0.5, sobrY: 0.6 }, 'suave'], [1.34, 0.14, { inclina: -0.12, estica: 1.05, quadril: 234, riso: 1.2, palp: 0.55, sobrY: 1, cabeca: -0.1, braP: [0.5, 1.7], braL: [-0.4, 1.4] }]);
  const k = curva.suave(passo(lt, 0.48, 0.62)) * (1 - curva.suave(passo(lt, 1.05, 1.3))), arma = passo(lt, 0.3, 0.46) * (1 - passo(lt, 0.5, 0.64)); const f = pes(330, 40 + 46 * k, 0.75 * k, 0); f.peL.x += 10 * k; f.peL.y = -55 * Math.sin(Math.PI * passo(lt, 0.3, 0.62)); if (f.peL.y < -2) f.peL.chao = false; f.peL.x += 26 * arma;
  if (lt < 1.5) teo({ ...p, ...f, ...(lt < 0.62 ? { leva: (x, y) => em(x, y, mistura(0.05, Math.PI - p.braP[0] - p.braP[1], curva.suave(passo(lt, 0.18, 0.4))), 1, 1, () => guarda(1 - fecha, { alto: mistura(610, 480, fecha) - 330 * Math.sin(Math.PI * passo(lt, 0.2, 0.44)), larg: 390, cabo: 40 })), atras: lt < 0.3 } : {}) });
  else if (lt < 2.75) { const u = VOLTA.u(lt); teo(articulado.vai({ ...p, x: 330, vira: true, palp: 0.55, riso: 1.2, sobrY: 1 + 0.3 * Math.cos(u * TAU), topete: 14 * Math.sin(u * TAU), cabeca: -0.12 }, VOLTA, lt, { vivo: 1.45 })); }
  if (lt > 1.2 && lt < 1.48) for (let i = 0; i < 7; i++) { const u = (lt - 1.2) / 0.28, a = -2.9 + i * 0.45, [x, y] = naTela(770, 1290); traco(poligono([[x + Math.cos(a) * (150 + 90 * u), y + Math.sin(a) * (110 + 90 * u)], [x + Math.cos(a) * (190 + 130 * u), y + Math.sin(a) * (150 + 130 * u)]]), 12 * (1 - u), '#fff8ec'); }
  luzQuente(0.9); if (perto > 0) vinheta(0.55 * perto, '#24133a', 330); texto('c8-frase', { y: 310, tam: 150, ...T1, giro: -2 });
});
cena('c9', () => { // a sombra chega; a câmera sobe e a nuvem é o céu
  const esc = curva.suave(passo(lt, 0.05, 0.6)), sobe = curva.vaivem(passo(lt, 0.78, 1.18)), raio = lt > 1.42; camera(540, mistura(960, 400, sobe), mistura(1.5, 1.0, sobe)); if (raio) sacode(1.42, 34, 0.5); treme(3 * passo(lt, 0.9, 1.4), 1.2); lugar({ trecho: 2050, cinza: esc, sol: 1 - esc, solx: 190, arv: null, pos: null });
  const c = curva.passa(passo(lt, 0.7, 1.2), 1.1); if (lt > 0.68) nuvenzinha({ x: 540, y: mistura(-900, 190, c), s: 2.75, k: 0.9, raiva: 1, olhar: [0, 0.9], olho: 1.05, palp: 0.36, palpB: 0.2, sobr: 0.62, riso: 1, abre: vai(lt, 1.15, 1.35, 0.1, 1, curva.passa), bochecha: 0.4, bracos: [[-300, 150], [300, 150]] });
  const p = atua({ x: 540, s: S, vista: 0.25, riso: 1.2, palp: 0.5, sobrY: 0.8, olhar: [0.5, 0], inclina: -0.08, estica: 1.03, cabeca: -0.08 }, [0.4, 0.2, { riso: -0.4, palp: 0.05, olhar: [0.3, 0], estica: 1, inclina: 0, cabeca: 0 }, 'suave'], [0.6, 0.12, { olhar: [0, -1], olho: 1.4, iris: 0.5, sobrY: 1.8, sobr: -0.3, cabeca: -0.22, estica: 1.08, abre: 0.4 }], [1.1, 0.28, { vista: 0, quadril: 138, estica: 0.84, olho: 1.65, iris: 0.36, abre: 0.7, riso: -0.6, veia: 1, cabeca: 0, braP: [-0.55, 2.35], braL: [0.55, 2.35], maoP: 'aberta', maoL: 'aberta' }, 'suave']);
  const tr = passo(lt, 0.75, 1.1); teo({ ...p, x: 540 + 7 * tr * Math.sin(lt * 75), topete: 10 * tremor(lt, 3) * esc, ...pes(540, 38) });
  if (raio && lt < 1.62) { const q = poligono(RAIO.map(([x, y]) => [x * 0.9 + 830, y * 1.35 + 640])); traco(q, 22, TI); pinta(q, '#ffe27a'); } if (raio) { clarao(1.42, 0.16, 0.9, '#fffbe0'); } veu(0.95 * curva.parte(passo(lt, 1.66, 1.8)), '#fffbe0');
});
const BOCA = [572, 1168];
cena('c10', () => { // temporal; a nuvem mora na cabeça dele e usa o guarda-chuva
  const mira = passo(lt, 1.75, 1.9), torce = curva.suave(passo(lt, 1.9, 2.2)) * (1 - passo(lt, 2.24, 2.3)), despeja = passo(lt, 2.24, 2.3) * (1 - passo(lt, 2.62, 2.8)), baque = lt > 2.26 ? assenta(lt - 2.26, 2.6, 5) : 0, jato = passo(lt, 3.06, 3.12) * (1 - passo(lt, 3.5, 3.62)), enche = curva.suave(passo(lt, 2.8, 3.04)) * (1 - passo(lt, 3.06, 3.16)), perto = curva.vaivem(passo(lt, 1.6, 2.3)), pul = Math.abs(Math.sin(lt * 5.2)) * (1 - passo(lt, 1.75, 1.85) + passo(lt, 3.6, 3.9));
  camera(540, mistura(820, 830, perto), vai(lt, 0, 0.8, 1.16, 1.02, curva.chega) + 0.26 * perto); sacode(2.26, 10, 0.35); lugar({ trecho: 2050, cinza: 1, sol: 0, arv: null, pos: 130 }); chuvinha(540, -300, CHAO, 1700, 0.8, { n: 90, frente: false, vento: -60, chao: 1600 }); poca(540, 1.9);
  const olhaC = passo(lt, 0.55, 0.65), pisca = (lt > 2.26 && lt < 3.02) || (lt > 3.7 && lt < 3.84) ? 1 : 0, est = 0.97 - 0.02 * pul - 0.16 * baque + 0.08 * enche - 0.08 * jato, qd = 208 - 22 * baque - 4 * pul; if (despeja > 0) chuvinha(560, 730, CHAO, 330, despeja, { frente: false, n: 70, veloz: 4 });
  teo({ x: 520, s: S, molhado: 1, vista: 0.15, quadril: qd, estica: est, riso: mistura(mistura(-0.7, 0.1, enche), -1.5, jato), abre: 0.5 * jato, bochecha: enche, palp: pisca ? 1 : 0.5, olho: 1.12, sobrY: -0.1, sobr: -0.12, olhar: olhaC ? [-0.05, 0.05] : [0, -1], cabeca: 0.06 + 0.14 * baque - 0.16 * enche + 0.1 * jato, inclina: 0.08 - 0.12 * enche + 0.1 * jato, braP: [0.0 + 0.03 * Math.sin(lt * 2) - 0.25 * baque, 0.08], braL: [0.06 + 0.03 * Math.sin(lt * 2) + 0.25 * baque, 0.08] });
  const topo = CHAO - S * (qd + (168 * est) + 34 + 318); // topo da cabeça
  const cy = topo - 40 - 14 * pul;
  nuvenzinha({ x: 548, y: cy, s: 0.7, sx: 1 + 0.05 * (1 - pul) - 0.3 * torce + 0.2 * baque, sy: 1 - 0.08 * (1 - pul) + 0.26 * torce - 0.18 * baque, giro: 0.06 * Math.sin(lt * 5.2) * (1 - mira) + 0.03 * tremor(lt * 3, 2) * torce, raiva: 0.15 + 0.3 * mira * (1 - passo(lt, 2.7, 3)), olhar: [0.1, mira * (1 - passo(lt, 3.6, 3.7))], palp: 0.25 * mira * (1 - passo(lt, 3.6, 3.8)), palpB: 0.62 * (1 - mira) + 0.62 * passo(lt, 3.6, 3.8), sobrY: 0.8 - 0.6 * torce, sobr: -0.15 + 0.6 * mira * (1 - passo(lt, 3.4, 3.6)), riso: 1, abre: torce > 0.05 ? 0 : 0.6 + 0.2 * pul, bochecha: 1.5, bracos: [[-250, 60 + 60 * Math.sin(lt * 10.4)], [166, 4]] });
  plano(1, () => em(664, cy, -0.2 + 0.08 * Math.sin(lt * 5.2), 0.64, 0.64, () => guarda(1, { alto: 390, larg: 370, cabo: 50 }))); plano(1, () => { const m = [664, cy + 2]; chapado(oval(m[0], m[1], 20, 18), '#eef0fb', '#b9c8ea', { linha: 6, tinta: TI, dx: -4, dy: -4 }); });
  chuvinha(540, -300, CHAO, 1700, 0.9, { n: 60, frente: true, vento: -60, chao: 1900 }); if (lt < 0.2) veu(1 - lt / 0.2, '#fffbe0'); if (lt > 3.9 && lt < 4.04) veu(0.3, '#dfe6ff'); vinheta(0.5, '#14143a', 520); if (despeja > 0) chuvinha(560, 740, CHAO, 290, 1 * despeja, { frente: true, n: 80, veloz: 4 });
  if (jato > 0) plano(1, () => { // jato inteiro, que engrossa e quebra em gotas na ponta
    const ini = curva.suave(passo(lt, 3.46, 3.66)), fim = passo(lt, 3.06, 3.24), P = (u) => [BOCA[0] + 430 * u, BOCA[1] - 150 * u + 420 * u * u + 5 * Math.sin(u * 22 - lt * 40) * u], L = [], A = [], B = []; if (fim - ini < 0.04) return;
    for (let i = 0; i <= 18; i++) { const u = mistura(ini, fim, i / 18), [x, y] = P(u), w = (9 + 15 * u) * Math.min(1, (18 - i) / 3 + 0.35); A.push([x, y - w]); B.unshift([x, y + w]); }
    chapado(forma([...A, ...B], true, 0.8), '#a8e4ff', '#6fc3ea', { linha: 8, tinta: TI, dx: 0, dy: -7 }); for (let i = 0; i < 6; i++) { const u = fim + 0.05 + 0.05 * i + 0.03 * sorte(i), [x, y] = P(u); L.push(gota(x, y + 24 * (sorte(i + 4) - 0.5) * 2, 15 - i)); } for (const q of L) traco(q, 8, TI); for (const q of L) pinta(q, '#a8e4ff'); });
  texto('c10-a', { y: 230, tam: 100, ...T1 }); texto('c10-b', { y: 345, tam: 132, ...T2, jeito: 'carimbo' });
});
