// "Silêncio": um homem que só quer dormir recebe um fone. Humor visual, 12 planos, contraste entre barulho e paz.
// ---------- mundo ----------
const X0 = 28, Y0 = 340, cx = (x) => X0 + x, cy = (y) => Y0 + y; // canto do conjunto personagem e poltrona no mundo
const PE = { vizinha_furadeira: 1330, vizinha_vergonha: 1330, vizinho_trombone: 1385, vizinho_vergonha: 1385, cachorro_latindo: 1325, cachorro_sentado: 1228, turma_dormindo: 850 };
const TIJOLOS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => 'tj' + i);
const c0 = curva.vaivem, forte = curva.chegaForte;
const heroi = (poses, o = {}) => personagem(poses.map(([q, n, f]) => [q, 'p_' + n, f]), 540, Y0, { base: 850, bases: { p_03_susto: 960 }, fixa: 'poltrona_vazia', chao: cy(1262), ...o });
const bicho = (n, x, pe, e, o = {}) => boneco(n, x, pe, e, { base: PE[n], ...o });
function sala({ buraco = false, desfoque = 0, k = 0.82, quadro = 0, semQuadro = false } = {}) {
  const S = 1.32, x = 540 - 512 * S, y = 960 - 768 * S; cenario('sala_limpa', { k, desfoque, folga: (1024 * S) / 1280 });
  if (buraco) figura('buraco', x + 507 * S, y + 690 * S + 20, S, { k, desfoque });
  else if (!semQuadro) plano(k, (c) => { const q = desfoque ? desfocada('quadro', desfoque) : { c: img('quadro'), m: 0 }, e = S; c.translate(x + 513 * S, y + 397 * S); c.rotate((quadro * Math.PI) / 180); c.shadowColor = 'rgba(8,16,22,.6)'; c.shadowBlur = 26 * K.z; c.shadowOffsetX = 12 * K.z; c.shadowOffsetY = 16 * K.z; const w = 356 + 2 * q.m, h = 222 + 2 * q.m; c.drawImage(q.c, (-178 - q.m) * e, -q.m * e, w * e, h * e); });
}
const primeiroPlano = (a = 1) => { g.save(); g.globalAlpha = a; figura('frente', 540, 1960 - (1465 - 768) * 1.18, 1.18, { k: 1.55, desfoque: 11 }); g.restore(); };
const pedra = (t0, o) => estilhacos(t0, TIJOLOS, o), po = (t0, o) => nuvem(t0, { imagem: 'poeira', ...o });
const nervo = (f, v = 1.6) => { K.tx += f * tremor(lt * v, 1); K.ty += f * tremor(lt * v * 0.95, 2); };

// ---------- 0 · gancho: ele quase dorme e a broca atravessa a parede ----------
cena('gancho', () => {
  const soco = curva.chega(passo(lt, 1.38, 1.6)), rum = passo(lt, 0.55, 1.3); camera(vai(lt, 0, 1.2, 505, 530), vai(lt, 0, 1.25, 900, 835) - 60 * soco, vai(lt, 0, 1.3, 1.5, 1.2, curva.suave) + 0.16 * soco); nervo(rum * 5, 1.3); sacode(1.36, 34, 0.7);
  sala({ quadro: lt < 1.36 ? rum * (5 * tremor(lt, 5) - 6 * rum) : -13 + 9.6 * assenta(lt - 1.36, 2, 3) });
  const b = passo(lt, 1.34, 1.43); if (b > 0) plano(0.93, (c) => { const v = lt > 1.43 ? 5 : 0, S = 0.5, im = img('broca'); c.translate(mistura(-560, 95, curva.chega(b)) + v * tremor(lt * 3, 1), cy(72) + v * tremor(lt * 3, 2)); c.drawImage(im, 0, 0, 430, 1254, 0, -627 * S, 430 * S, 1254 * S); c.scale(1, Math.floor(t * 30) % 2 ? 1 : -1); c.drawImage(im, 428, 0, 826, 1254, 428 * S - 1, -627 * S, 826 * S, 1254 * S); });
  heroi([[0, '01_dormindo', 0], [0.2, '02_ronco', 0.45], [0.78, '01_dormindo', 0.35], [1.06, '02_ronco', 0.4], [1.42, '03_susto', 2.1]], { ritmo: 5, pulo: lt > 1.42 ? 46 * Math.sin(passo(lt, 1.42, 1.84) * Math.PI) : 0, nervoso: lt > 1.42 ? 1 : rum * 0.4 });
  pedra(1.36, { x: 130, y: cy(90), n: 16, forca: 760, vx: 20, escala: 0.24 }); po(1.35, { x: 120, y: cy(90), escala: 0.6, dura: 0.8 }); po(1.4, { x: 220, y: cy(40), escala: 0.36, dura: 0.7, giro: 2 });
  if (rum > 0) plano(1.05, (c) => { for (let i = 0; i < 30; i++) { const u = (lt * 1.4 + sorte(i)) % 1; c.fillStyle = `rgba(235,220,200,${rum * 0.7 * (1 - u)})`; c.fillRect(150 + sorte(i * 3) * 800, 430 + u * u * 700, 3 + sorte(i) * 5, 3 + sorte(i + 9) * 5); } });
  sol(); primeiroPlano(); texto('gancho-1', { y: 270, tam: 84, cai: 1.38, passo: 0 }); texto('gancho-2', { y: 392, tam: 104, cor: 'destaque', cai: 1.38, passo: 0.15 });
});
// ---------- 1 · close do susto ----------
cena('susto', () => {
  camera(540, 960, 1); sala({ desfoque: 22, k: 0.5, semQuadro: true }); veu(0.25); camera(540, 960, mistura(1.2, 1.42, forte(passo(lt, 0, 0.22))) + 0.1 * lt, -3 + 5 * lt + 1.2 * tremor(lt, 6)); nervo(9);
  boneco('heroi_13_close', 540, 960 - 768 * 1.02 + 70 + 1536 * 1.02, 1.02, { base: 1536, estica: 1 + 0.03 * assenta(lt, 4, 5) + 0.008 * tremor(lt * 1.4, 2), inclina: 10 * tremor(lt * 1.2, 3), onda: 2.4, sombra: 0 });
  pedra(-0.12, { x: 40, y: 300, n: 9, forca: 600, vx: 260, escala: 0.36, k: 1.5, semente: 8 }); po(-0.1, { x: 60, y: 420, escala: 0.9, dura: 1, k: 1.4 }); g.globalCompositeOperation = 'overlay'; veu(0.12, '#ff7828');
});
// ---------- 2 · três barulhos, cada um entra maior que o anterior ----------
cena('barulhos', () => {
  const b2 = forte(passo(lt, 1.25, 1.6)), b3 = forte(passo(lt, 2.45, 2.8)); camera(mistura(mistura(430, 690, b2), 540, b3), 950, mistura(1.13, 0.95, curva.suave(passo(lt, 2.4, 2.9))) + 0.02 * Math.sin(lt * 3), mistura(mistura(-2.4, 2.4, b2), 0, b3)); sacode(0.12, 26); sacode(1.37, 26); sacode(2.66, 22); nervo(4, 1);
  sala({ quadro: -9 + 5 * tremor(lt * 0.8, 3), desfoque: 5 }); heroi([[0, '04_travesseiro', 1.2], [1.25, '04_travesseiro', 1.5], [2.5, '04_travesseiro', 1.5], [3.55, '05_grito', 1.2]], { nervoso: 1.1, ritmo: 9 }); sol(0.8);
  const a = curva.passa(passo(lt, 0, 0.26), 1.5); bicho('vizinha_furadeira', mistura(-560, 185, a) + 5 * tremor(lt * 2.5, 1), 1905, 1.06, { k: 1.22, giro: mistura(-16, -3, a) + 1.2 * tremor(lt * 2, 2), estica: 1 + 0.012 * tremor(lt * 3, 5), onda: 2, sombra: 0.4 }); po(0.1, { x: 420, y: 1100, escala: 0.45, dura: 0.8, k: 1.2 });
  if (lt > 1.22) { const b = curva.passa(passo(lt, 1.25, 1.5), 1.5), s = Math.max(0, Math.sin((lt - 1.45) * 9.5)); bicho('vizinho_trombone', mistura(1660, 800, b), 1925, 0.94, { k: 1.22, vira: true, giro: mistura(16, 2, b) - 5 * s, estica: 1 + 0.045 * s, inclina: -16 * s, sombra: 0.4 });
    if (lt > 1.5) plano(1.22, (c) => { for (let i = 0; i < 4; i++) { const u = ((lt - 1.5) * 1.3 + i * 0.25) % 1; c.save(); c.translate(330 - u * 260 + i * 30, 900 - u * 420); c.rotate(Math.sin(u * 9 + i) * 0.4); c.globalAlpha = Math.sin(u * Math.PI) * 0.95; c.fillStyle = cor(i % 2 ? 'destaque' : 'papel'); c.font = '400 170px sans-serif'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 14; c.fillText(i % 2 ? '♪' : '♫', 0, 0); c.restore(); } }); }
  if (lt > 2.4) { const u = lt - 2.45, c = u > 0.3 ? ((u - 0.3) % 0.34) / 0.34 : 0; bicho('cachorro_latindo', 540 + 14 * Math.sin(u * 9), mistura(2900, 1915, curva.chega(passo(u, 0, 0.3))) - (u > 0.3 ? Math.sin(c * Math.PI) * 70 : 0), 0.72, { k: 1.35, estica: 1 + 0.09 * Math.sin(c * Math.PI) - (c < 0.14 && u > 0.3 ? 0.07 : 0), giro: 6 * Math.sin(u * 9), sombra: 0.35 }); }
  texto('barulho-1', { y: 325, tam: 132, treme: 5, passo: 0.06 }); texto('barulho-2', { y: 325, tam: 132, cor: 'destaque', treme: 2, passo: 0.06 }); texto('barulho-3', { y: 325, tam: 132, treme: 2, passo: 0.06 });
});
// ---------- 3 · grito ----------
cena('grito', () => {
  camera(540, vai(lt, 0, 0.2, 900, 850, forte), mistura(1.1, 1.52, forte(passo(lt, 0, 0.22))) + 0.08 * lt, 1.6 * tremor(lt, 4)); nervo(13); sala({ quadro: -14 + 9 * tremor(lt, 3), desfoque: 9 }); ondas(540, 880, 0.34); heroi([[-1, '05_grito', 0], [0, '05_grito', 1.8]], { nervoso: 1.8 });
  bicho('vizinha_furadeira', 20 + 7 * tremor(lt * 2.5, 1), 1980, 1.1, { k: 1.25, desfoque: 7, giro: -7, onda: 3, sombra: 0 }); bicho('vizinho_trombone', 1090, 1990, 1.05, { k: 1.25, desfoque: 7, vira: true, giro: 6 + 4 * Math.sin(lt * 19), sombra: 0 }); sol(0.6); texto('grito-1', { y: 365, tam: 186, cor: 'destaque', jeito: 'carimbo', treme: 11, giro: -3 });
});
// ---------- 4 · a caixa cai no colo, abre e a câmera entra na luz ----------
cena('caixa', () => {
  camera(540, mistura(vai(lt, 0, 2, 1010, 960), cy(760), curva.suave(passo(lt, 1.7, 2.6))), 1.06 + 0.1 * passo(lt, 0, 2) + 0.5 * curva.suave(passo(lt, 1.75, 2.7)) + 2.6 * curva.parte(passo(lt, 2.6, 3.12))); sacode(0.76, 30, 0.6); sala({ quadro: -8 + 2 * Math.sin(lt * 2.4) * Math.exp(-lt) });
  heroi([[-1, '04_travesseiro', 0], [0.4, '08_maos', 0.6], [0.76, '06_caixa', 2], [1.95, '07_caixa_aberta', 1.1]], { ritmo: lt < 0.7 ? 8 : 3 });
  if (lt < 0.78 && lt > 0.5) plano(1, (c) => { const p = passo(lt, 0.5, 0.77); c.translate(cx(514), mistura(-420, cy(752), p * p)); c.rotate((1 - p) * 0.35); c.drawImage(img('caixa'), -130, -113); });
  for (const [x, r] of [[360, 0], [740, 2]]) po(0.76, { x, y: cy(860), escala: 0.32, dura: 0.7, sobe: 60, giro: r }); sol();
  const l = passo(lt, 1.95, 2.25) * (0.72 + 0.1 * Math.sin(lt * 9)); if (l > 0) jorro(...naTela(cx(508), cy(725)), l); primeiroPlano(1 - passo(lt, 1.8, 2.3)); veu(curva.parte(passo(lt, 2.75, 3.15)), '#ffe296'); texto('caixa-1', { y: 270, tam: 84, passo: 0.07 }); texto('caixa-2', { y: 388, tam: 150, cor: 'destaque', passo: 0.12 });
});
// ---------- 5 · o produto sobe da caixa, se abre em partes e se fecha ----------
const PARTES = ['parte_almofada', 'parte_alto_falante', 'parte_placa', 'parte_concha'];
cena('produto', () => {
  const ent = passo(lt, 0.95, 1.35), e = curva.suave(ent); camera(540, mistura(cy(640), cy(660), passo(lt, 0, 1)), 1.36 + 0.05 * lt); sala({ desfoque: lt < 1 ? 9 : 22, semQuadro: lt > 1 }); if (lt < 1.3) { heroi([[-1, '08_maos', 0], [0.05, '08_maos', 1.2]], { ritmo: 3 }); sol(); }
  if (e > 0) { veu(0.62 * e, '#1e0c04'); const q = g.createRadialGradient(540, 900, 0, 540, 900, 1050); q.addColorStop(0, `rgba(255,150,46,${0.8 * e})`); q.addColorStop(0.55, `rgba(214,84,26,${0.6 * e})`); q.addColorStop(1, 'rgba(40,10,4,0)'); g.fillStyle = q; g.fillRect(0, 0, LARG, ALT); raios(540, 900, '#ffc766', 0.075 * e, { giro: 5 }); }
  if (lt < 1.36 || lt > 5.6) { let s, y, lado = 1, r, a = 1; if (lt < 1.36) { const v = c0(passo(lt, 0.88, 1.3)); s = mistura(mistura(0.12, 0.3, curva.passa(passo(lt, 0, 0.45), 1.6)), 0.86, v); y = mistura(naTela(540, cy(700))[1] - 130 * curva.chega(passo(lt, 0, 0.5)) - 14 * Math.sin(lt * 5), 900, v); lado = 1 - 0.3 * (1 - curva.chega(passo(lt, 0, 0.7))); r = 8 * Math.sin(lt * 4) * (1 - ent); a = 1 - passo(lt, 1.27, 1.36); } else { const u = lt - 5.6, f = curva.parte(passo(lt, 5.98, 6.25)); s = mistura(0.8 * (1 + 0.16 * assenta(u, 3.4, 7)), 0.27, f); y = mistura(890 - 10 * Math.sin(u * 3), 760, f); r = -6 * assenta(u, 2.4, 6) - 3; }
    g.save(); g.globalAlpha = a; g.translate(540, y); g.rotate((r * Math.PI) / 180); g.scale(s * lado, s); g.shadowColor = 'rgba(20,6,0,.55)'; g.shadowBlur = 70; g.shadowOffsetY = 50; g.drawImage(img('fone_inteiro'), -627, -627); g.restore(); }
  partes(PARTES, { abre: 1.25, focos: [1.6, 2.4, 3.4, 4.5], fecha: 5.42, tamanho: 1.52, distancia: 454, dx: 60 });
  for (const p of ['parte-1', 'parte-2', 'parte-3', 'parte-4']) etiqueta(p); clarao(5.6, 0.3, 0.75); clarao(0, 0.3, 1); faiscas(5.6, 540, 890);
});
// ---------- 6 · ele põe o fone e o mundo escurece ----------
cena('coloca', () => {
  const s = curva.suave(passo(lt, 1, 1.7)); camera(520, mistura(830, 790, passo(lt, 0, 2)), 1.34 + 0.06 * lt); sacode(0.98, 14, 0.5); sala({ desfoque: s > 0.5 ? 14 : 4 }); heroi([[-1, '08_maos', 0], [0.2, '09_colocando', 1.5], [0.98, '10_paz', 1.5]], { ritmo: lt > 1 ? 1.7 : 4 }); sol();
  if (lt < 0.24) { const p = curva.parte(passo(lt, 0, 0.22)); em(mistura(540, 520, p), mistura(740, 560, p), -0.2 * (1 - p), mistura(0.62, 0.34, p), mistura(0.62, 0.34, p), (c) => c.drawImage(img('fone_inteiro'), -627, -627)); } if (s) vinheta(0.72 * s, '#081028', 260); texto('coloca-1', { y: 330, tam: 112 });
});
// ---------- 7 · close da paz: plano longo depois de tanto corte ----------
cena('paz', () => {
  camera(540, 960, 1); sala({ desfoque: 22, k: 0.5, semQuadro: true }); veu(0.42, '#080e26'); sol(1.1); camera(540, 950, 1 + 0.07 * curva.suave(passo(lt, 0, DUR)), -1.2 + lt * 0.8); boneco('heroi_14_close_paz', 540, -14 + 1536 * 1.29, 1.29, { base: 1536, respira: 0.8 + 0.8 * Math.sin(lt * 2.3), peito: 0.6, inclina: 7 * Math.sin(lt * 1.15), sombra: 0 });
  const q = g.createLinearGradient(0, 1150, 0, 1920); q.addColorStop(0, 'rgba(10,14,34,0)'); q.addColorStop(1, 'rgba(10,14,34,.75)'); g.fillStyle = q; g.fillRect(0, 1150, LARG, 770); texto('paz-1', { y: 1482, tam: 210, cor: 'destaque' });
});
// ---------- 8 · a parede cai e ele não ouve ----------
cena('parede', () => {
  const pre = passo(lt, 0, 0.3), caiu = lt > 0.36; camera(540, vai(lt, 0, 3.1, 960, 930), vai(lt, 0, 0.5, 1.12, 1, curva.chega) + 0.035 * lt); if (lt < 0.32) nervo(pre * 6); sacode(0.32, 30, 0.9); sala({ buraco: caiu, quadro: -8 - 30 * curva.parte(pre) });
  if (lt > 0.75) { const L = lt - 0.9; bicho('vizinha_vergonha', 178, 1575, 0.94, { k: 0.92, respira: 0.5 + 0.5 * Math.sin(lt * 3), inclina: 4 * Math.sin(lt * 1.7), estica: 1 + 0.03 * assenta(L, 2.5, 5), sombra: 0.45 }); bicho('vizinho_vergonha', 868, 1580, 0.97, { k: 0.92, vira: true, respira: 0.5 + 0.5 * Math.sin(lt * 2.6 + 1), inclina: -5 * Math.sin(lt * 1.5), estica: 1 + 0.03 * assenta(L, 2.2, 5), sombra: 0.45 }); }
  pedra(0.33, { x: 540, y: cy(330), n: 34, forca: 1250, escala: 0.62, k: 0.95, lento: 0.8, dura: 1.7, semente: 5 }); for (const [x, y, s, d, r] of [[540, 300, 1.35, 2, 0], [200, 620, 0.9, 2.1, 1.5], [890, 620, 0.9, 2.1, 3], [540, 40, 1, 1.7, 4]]) po(0.34, { x, y: cy(y), escala: s, dura: d, giro: r, k: 0.95, cresce: 1.2 });
  heroi([[0, '10_paz', 0]], { ritmo: 1.7 }); if (lt > 0.9) { const p = passo(lt, 1, 1.3); bicho('cachorro_sentado', 900, 1800, 0.44, { k: 1.12, estica: mistura(0.7, 1, curva.passa(p, 2)), inclina: 16 * Math.sin(Math.max(0, lt - 1.6) * 2), sombra: 0.5 * p }); }
  for (const [x, v, s] of [[60, -420, 9], [1030, 420, 12]]) pedra(0.34, { x, y: cy(320), n: 6, forca: 900, vx: v, escala: 0.55, k: 1.4, lento: 0.75, dura: 1.5, semente: s }); sol(1.2); vinheta(0.5 * (1 - 0.5 * passo(lt, 0.9, 1.6)), '#081028', 350); texto('parede-1', { y: 280, tam: 104 }); texto('parede-2', { y: 404, tam: 138, cor: 'destaque' });
});
// ---------- 9 · ele espia ----------
cena('espia', () => { camera(540, 960, 1.02 + 0.05 * lt); sala({ buraco: true, desfoque: 22, k: 0.5 }); veu(0.2, '#080e26'); K.r = 1.4 - lt; boneco('heroi_15_close_espia', 540, -14 + 1536 * 1.29, 1.29, { base: 1536, estica: 1 + 0.02 * assenta(lt, 3, 6), inclina: 5 * Math.sin(lt * 2), respira: 0.5, sombra: 0 }); sol(0.8); });
// ---------- 10 · levanta a concha: o barulho volta inteiro e some ----------
cena('volta', () => {
  const on = lt > 0.16 && lt < 1.34, s = Math.max(0, Math.sin((lt - 0.2) * 11)); camera(540, 935, 1.04 + (on ? 0.05 * forte(passo(lt, 0.16, 0.3)) : 0), on ? 0.9 * tremor(lt, 7) : 0); sacode(0.16, 24); if (on) nervo(8); sala({ buraco: true });
  if (on) { bicho('vizinha_furadeira', 150 + 6 * tremor(lt * 2.5, 1), 1590, 0.98, { k: 0.92, onda: 2.4, giro: -2, estica: 1 + 0.03 * assenta(lt - 0.16) }); bicho('vizinho_trombone', 850, 1590, 0.98, { k: 0.92, vira: true, giro: -6 * s, estica: 1 + 0.05 * s, inclina: -14 * s }); ondas(540, 760, 0.2); }
  else { bicho('vizinha_vergonha', 178, 1575, 0.94, { k: 0.92, respira: 0.5, estica: 1 - 0.04 * assenta(lt - 1.34, 3, 6) }); bicho('vizinho_vergonha', 868, 1580, 0.97, { k: 0.92, vira: true, respira: 0.5, estica: 1 - 0.04 * assenta(lt - 1.34, 3, 6) }); }
  heroi([[-1, '11_espia', 0], [0.14, '12_levanta', 1.5], [1.32, '10_paz', 1.6]], { ritmo: lt < 1.3 ? 7 : 1.8, nervoso: on ? 1.2 : 0 }); if (on) { const c = ((lt - 0.16) % 0.32) / 0.32; bicho('cachorro_latindo', 905, 1800 - 60 * Math.sin(c * Math.PI), 0.46, { k: 1.12, vira: true, estica: 1 + 0.08 * Math.sin(c * Math.PI) }); } else bicho('cachorro_sentado', 900, 1800, 0.44, { k: 1.12, estica: 1 + 0.05 * assenta(lt - 1.34) }); po(0.16, { x: 200, y: 700, escala: 0.4, dura: 0.8, k: 0.95 }); sol();
});
// ---------- 11 · todos de fone ----------
cena('todos', () => {
  camera(540, vai(lt, 0, 2.6, 1010, 965, curva.suave), vai(lt, 0, 2.6, 1.14, 1, curva.suave) + 0.012 * lt); sala({ buraco: true }); heroi([[-1, '10_paz', 0]], { ritmo: 1.6 }); bicho('turma_dormindo', 545, 1815, 0.86, { k: 1.13, respira: 0.7 + 0.7 * Math.sin(lt * 1.6 + 0.6), inclina: 3 * Math.sin(lt * 0.8), sombra: 0 }); sol(0.7);
  g.save(); g.globalCompositeOperation = 'multiply'; const q = g.createLinearGradient(0, 0, 0, 1920); q.addColorStop(0, 'rgb(88,98,158)'); q.addColorStop(0.55, 'rgb(186,160,176)'); q.addColorStop(1, 'rgb(214,178,160)'); g.globalAlpha = 0.62; g.fillStyle = q; g.fillRect(0, 0, LARG, ALT); g.restore(); brilho(560, 960, 560, '#ffbe64', 0.2); veu(1 - curva.suave(passo(lt, 0, 0.45)), '#080a18'); texto('final-1', { y: 326, tam: 210, cor: 'destaque' });
  g.font = fonte('titulo', 74); g.fillStyle = cor('papel'); g.textAlign = 'center'; for (let i = 0; i < 3; i++) { const v = (lt - 0.9) * 0.42 + i / 3; if (v < i / 3 || lt < 1.1) continue; const w = v % 1; g.save(); g.globalAlpha = Math.sin(w * Math.PI) * 0.85 * passo(lt, 1.1, 1.5); g.translate(700 + w * 150 + 20 * Math.sin(w * 7 + i), 760 - w * 250); g.rotate(0.25 * Math.sin(w * 6 + i)); g.scale(0.55 + w * 0.75, 0.55 + w * 0.75); g.fillText('z', 0, 0); g.restore(); }
});
