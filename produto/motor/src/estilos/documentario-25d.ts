import { opcao, type Contexto, type EstiloPronto } from './tipos'; import { arrumar, porCenario, roda } from './pecas';

const CLIMA = { misterioso: ['frio', 1.05, 'calma'], emocionante: ['quente', 0.8, 'pulso'], solene: ['nenhum', 0.95, 'calma'], nostalgico: ['antigo', 0.75, 'calma'] } as const;
const LUZ = { 'foco-de-galeria': 'galeria', janela: 'janela', noite: 'noite', 'luz-de-vela': 'vela' } as const;
const PROF = { suave: 0.6, media: 1.3, forte: 2 } as const;
/** O personagem alterna de lado e de tamanho, e o texto ocupa o espaço livre. */
const lugar = (x: Contexto) => [{ x: 540, y: 1330, e: 1.1 }, { x: 690, y: 1290, e: 1.0 }, { x: 400, y: 1310, e: 1.02 }, { x: 540, y: 1430, e: 1.36 }, { x: 760, y: 1470, e: 0.8 }, { x: 360, y: 1380, e: 1.2 }, { x: 560, y: 1500, e: 0.76 }][x.i % 7];
function compor(x: Contexto) {
  const { c } = x, l = lugar(x), P = PROF[x.opcoes.profundidade as 'media'], el = x.opcoes.elementos, S = x.sorte, temFundo = porCenario(x, { desfoque: +(P * P * 1.3).toFixed(1), profundidade: 0.3 }); x.limpar('mol'); x.limpar('pap');
  c.fundo = 'tinta'; c.luz = temFundo ? 0 : 0.35; c.textura = 'nenhuma'; c.forma.tipo = 'nenhuma'; c.particulas = el === 'poeira-no-ar' ? 'poeira' : 'nenhuma';
  if (c.imagem) Object.assign(c.imagem, { x: l.x, y: l.y, escala: l.e, rotacao: 0, sombra: 'solta', moldura: el === 'molduras' ? 'quadro' : 'nenhuma', contorno: 0, cobrir: false, veu: 0 }); if (el === 'molduras' && c.imagem) Object.assign(c.imagem, { y: 1180, escala: 0.98, rotacao: x.i % 2 ? 1.5 : -1.5 });
  const outras = x.imagens.slice(1).concat(x.imagens.slice(0, 1)).filter(Boolean); if (el === 'fotos-antigas' && outras.length) [[215, 1000, 0.46, -11, 0.55], [880, 940, 0.42, 9, 0.5], [900, 1560, 0.5, 14, 0.7]].forEach(([px, py, e, r, pr], k) => x.item('mol', { tipo: 'imagem', nome: 'Foto antiga', arquivo: outras[k % outras.length], moldura: 'foto', x: px, y: py, escala: e, rotacao: r, profundidade: pr, desfoque: k === 2 ? 0 : P * 2, sombra: 'solta', som: k ? 'nenhum' : 'papel', inicio: 0.15 + k * 0.18, entrada: { tipo: 'girar-queda', duracao: 0.7, intensidade: 0.5, curva: 'expo.out' } }));
  if (el === 'papel-rasgado') [[540, 1880, 1500, 420, 0, 1.35, 'papel'], [90, 1180, 420, 560, -9, 0.6, 'destaque'], [1010, 900, 420, 460, 8, 0.55, 'papel']].forEach(([px, py, w, h, r, pr, cor], k) => x.item(k ? 'mol' : 'pap', { tipo: 'forma', nome: 'Papel rasgado', forma: 'papel', x: px, y: py, largura: w, altura: h, rotacao: r, cor, profundidade: pr, som: 'nenhum', inicio: 0.05 + k * 0.1, entrada: { tipo: 'deslizar', direcao: k === 0 ? 'baixo' : k === 1 ? 'esquerda' : 'direita', duracao: 0.7 } }));
  const n = x.letras; Object.assign(c.texto, { x: 60, y: 350, largura: 960, alturaMax: n <= 9 ? 270 : 360, modo: 'palavra' }); c.camera.espalhar = P; arrumar(x);
}
const luz = (x: Contexto) => { const { c } = x, k = CLIMA[x.opcoes.clima as 'solene'], l = lugar(x); c.iluminacao = { tipo: LUZ[x.opcoes.luz as 'janela'], forca: k[1], x: c.imagem ? l.x : 540, y: c.imagem ? l.y - 170 : 1000, filtro: k[0] }; x.acabamento({ grao: x.opcoes.clima === 'nostalgico' ? 0.75 : 0.35 }); c.texto.cor = 'papel'; c.texto.corDestaque = x.contraste(x.cor('destaque'), x.cor('tinta')) >= 5 ? 'auto' : 'papel'; if (x.principal && x.primeira) x.r.audio.musica = k[2]; Object.assign(c.movimento, { entrada: x.opcoes.clima === 'emocionante' ? roda(x, ['impacto', 'deslizar', 'crescer'] as const) : roda(x, ['subir-desfoque', 'surgir', 'deslizar', 'subir-desfoque', 'crescer'] as const), velocidade: x.opcoes.clima === 'emocionante' ? 1.1 : 0.7, intensidade: 0.5 }); };

export default {
  id: 'documentario-25d', nome: 'Documentário 2.5D', como: 'Foto separada em camadas, com profundidade, luz de cena e câmera passeando', bom: 'História, arte, biografias, mistério', grupo: 'Contar', pronto: true, clipe: true,
  fontes: 'gloock+instrument-sans', trilha: 'calma', desenhoPadrao: 'foto-realista', desenhosRecomendados: ['foto-realista', '3d-cinema', 'foto-pb-grao', 'tinta-oleo', 'gravura-antiga'],
  opcoes: [
    opcao('clima', 'Clima', 'misterioso=Misterioso, emocionante=Emocionante, solene=Solene, nostalgico=Nostálgico'),
    opcao('luz', 'Luz', 'foco-de-galeria=Foco de galeria, janela=Janela, noite=Noite, luz-de-vela=Luz de vela'),
    opcao('camera', 'Câmera', 'variada=Variada, aproximar=Aproximar, afastar=Afastar, lateral=Lateral, sobrevoo=Sobrevoo', { noEditor: true }),
    opcao('elementos', 'Elementos', 'poeira-no-ar=Poeira no ar, fotos-antigas=Fotos antigas, papel-rasgado=Papel rasgado, molduras=Molduras'),
    opcao('profundidade', 'Profundidade', 'media=Média, suave=Suave, forte=Forte', { noEditor: true }),
  ],
  base: (x) => { const { c } = x; c.luz = 0; c.texto.sombra = 1; c.movimento = { ...c.movimento, entrada: 'subir-desfoque', curva: 'cubic.out', intensidade: 0.5, velocidade: 0.7, atraso: 110, direcao: 'auto' }; c.camera = { tipo: 'aproximar', intensidade: 1.3, vida: 1, espalhar: 1.3 }; c.transicao = x.primeira ? { tipo: 'corte', duracao: 0.4 } : { tipo: roda(x, ['chicote', 'zoom-desfoque', 'corte', 'piscada'] as const), duracao: 0.6 }; },
  regras: {
    clima: luz, luz, camera: (x, v) => { x.c.camera = { ...x.c.camera, tipo: v === 'lateral' ? (x.i % 2 ? 'orbita' : 'deslocar') : v === 'variada' ? roda(x, ['aproximar', 'orbita', 'aproximar', 'afastar', 'deslocar', 'sobrevoo'] as const) : (v as 'afastar'), intensidade: v === 'lateral' ? 1.5 : 1.4 }; },
    elementos: compor, profundidade: compor,
  },
} satisfies EstiloPronto;
