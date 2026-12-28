// Lista única de controles. O painel desenha a tela a partir dela, e o teste automático percorre a mesma lista.
import { LIMITES, OPCOES, type Cena } from '../motor/receita';
import { PARES } from '../motor/fontes';
type Base = { id: string; grupo: string; rotulo: string; campo: string; rever?: 'entrada' | 'cena'; visivel?: (c: Cena) => boolean; soCena?: boolean };
export type Controle = Base & ({ tipo: 'faixa'; lim: readonly [number, number]; passo: number; un?: string } | { tipo: 'opcoes'; ops: readonly string[]; nomes: Record<string, string> } | { tipo: 'texto'; max: number } | { tipo: 'cor' });
const NOMES: Record<string, string> = { papel: 'Papel', tinta: 'Tinta', destaque: 'Destaque', 'subir-desfoque': 'Subir com desfoque', impacto: 'Impacto', 'girar-queda': 'Cair girando', deslizar: 'Deslizar', 'expo.out': 'Rápida e suave', 'cubic.out': 'Suave', 'back.out': 'Passa e volta', elastica: 'Elástica', linear: 'Constante', nenhuma: 'Nenhuma', aproximar: 'Aproximar', afastar: 'Afastar', deslocar: 'Deslocar', tremor: 'Tremor', corte: 'Corte seco', 'varrer-cima': 'Varrer para cima', circulo: 'Círculo', chicote: 'Chicote', 'zoom-desfoque': 'Zoom com desfoque', rasgo: 'Rasgo de papel', quadrado: 'Quadrado', arco: 'Arco', raios: 'Raios', 'foto-grao': 'Foto com grão', halftone: 'Halftone', 'cor-chapada': 'Cor chapada', vapor: 'Vapor', brasas: 'Brasas', farinha: 'Farinha', nenhum: 'Nenhum', sino: 'Sino', ...Object.fromEntries(Object.entries(PARES).map(([k, v]) => [k, v.rotulo])) };
const op = (k: keyof typeof OPCOES) => ({ tipo: 'opcoes' as const, ops: OPCOES[k] as readonly string[], nomes: NOMES });
const fx = (k: keyof typeof LIMITES, passo: number, un = '') => ({ tipo: 'faixa' as const, lim: LIMITES[k], passo, un });
const img = (c: Cena) => !!c.imagem, forma = (c: Cena) => c.forma.tipo !== 'nenhuma';
const temEntrada = (c: Cena) => !!(c.imagem || c.texto.linha.trim() || c.texto.destaque.trim());

export const DA_CENA: Controle[] = [
  { id: 'linha', grupo: 'Texto', rotulo: 'Frase', campo: 'texto.linha', tipo: 'texto', max: 48, soCena: true },
  { id: 'destaque', grupo: 'Texto', rotulo: 'Palavra em destaque', campo: 'texto.destaque', tipo: 'texto', max: 36, soCena: true },
  { id: 'etiqueta', grupo: 'Texto', rotulo: 'Etiqueta do topo', campo: 'etiqueta', tipo: 'texto', max: 34, soCena: true },
  { id: 'fantasma', grupo: 'Texto', rotulo: 'Palavra gigante ao fundo', campo: 'fantasma', tipo: 'texto', max: 8, soCena: true },
  { id: 'tamanho', grupo: 'Texto', rotulo: 'Tamanho', campo: 'texto.tamanho', ...fx('textoTamanho', 0.05, '×') },
  { id: 'textoY', grupo: 'Texto', rotulo: 'Altura na tela', campo: 'texto.y', ...fx('textoY', 10, 'px') },
  { id: 'entrada', grupo: 'Movimento', rotulo: 'Entrada', campo: 'movimento.entrada', ...op('entrada'), rever: 'entrada', visivel: temEntrada },
  { id: 'curva', grupo: 'Movimento', rotulo: 'Curva', campo: 'movimento.curva', ...op('curva'), rever: 'entrada', visivel: (c) => temEntrada(c) || forma(c) },
  { id: 'intensidade', grupo: 'Movimento', rotulo: 'Intensidade', campo: 'movimento.intensidade', ...fx('intensidade', 0.05, '×'), rever: 'entrada', visivel: temEntrada },
  { id: 'velocidade', grupo: 'Movimento', rotulo: 'Velocidade', campo: 'movimento.velocidade', ...fx('velocidade', 0.05, '×'), rever: 'entrada', visivel: temEntrada },
  { id: 'atraso', grupo: 'Movimento', rotulo: 'Atraso entre palavras', campo: 'movimento.atraso', ...fx('atraso', 5, 'ms'), rever: 'entrada', visivel: (c) => !!(c.texto.linha.trim() || c.texto.destaque.trim().length > 1) },
  { id: 'camera', grupo: 'Câmera e transição', rotulo: 'Câmera', campo: 'camera.tipo', ...op('camera'), rever: 'cena' },
  { id: 'cameraInt', grupo: 'Câmera e transição', rotulo: 'Força da câmera', campo: 'camera.intensidade', ...fx('cameraIntensidade', 0.05, '×'), rever: 'cena', visivel: (c) => c.camera.tipo !== 'nenhuma' },
  { id: 'transicao', grupo: 'Câmera e transição', rotulo: 'Como a cena entra', campo: 'transicao.tipo', ...op('transicao'), rever: 'entrada' },
  { id: 'transicaoDur', grupo: 'Câmera e transição', rotulo: 'Duração da transição', campo: 'transicao.duracao', ...fx('transicaoDuracao', 0.05, 's'), rever: 'entrada', visivel: (c) => c.transicao.tipo !== 'corte' },
  { id: 'duracao', grupo: 'Câmera e transição', rotulo: 'Duração da cena', campo: 'duracao', ...fx('duracao', 0.25, 's') },
  { id: 'tratamento', grupo: 'Imagem', rotulo: 'Tratamento', campo: 'imagem.tratamento', ...op('tratamento'), visivel: img },
  { id: 'ponto', grupo: 'Imagem', rotulo: 'Tamanho do ponto', campo: 'imagem.ponto', ...fx('ponto', 1, 'px'), visivel: (c) => c.imagem?.tratamento === 'halftone' },
  { id: 'contorno', grupo: 'Imagem', rotulo: 'Contorno de recorte', campo: 'imagem.contorno', ...fx('contorno', 1, 'px'), visivel: img },
  { id: 'fundoVerde', grupo: 'Imagem', rotulo: 'Remoção do fundo verde', campo: 'imagem.fundoVerde', ...fx('fundoVerde', 0.05), visivel: img },
  { id: 'imgX', grupo: 'Imagem', rotulo: 'Posição horizontal', campo: 'imagem.x', ...fx('imagemX', 10, 'px'), visivel: img },
  { id: 'imgY', grupo: 'Imagem', rotulo: 'Posição vertical', campo: 'imagem.y', ...fx('imagemY', 10, 'px'), visivel: img },
  { id: 'escala', grupo: 'Imagem', rotulo: 'Escala', campo: 'imagem.escala', ...fx('imagemEscala', 0.02, '×'), visivel: img },
  { id: 'rotacao', grupo: 'Imagem', rotulo: 'Rotação', campo: 'imagem.rotacao', ...fx('rotacao', 1, '°'), visivel: img },
  { id: 'fundo', grupo: 'Fundo e formas', rotulo: 'Cor do fundo', campo: 'fundo', ...op('fundo') },
  { id: 'forma', grupo: 'Fundo e formas', rotulo: 'Forma', campo: 'forma.tipo', ...op('forma') },
  { id: 'formaCor', grupo: 'Fundo e formas', rotulo: 'Cor da forma', campo: 'forma.cor', ...op('fundo'), visivel: forma },
  { id: 'formaTam', grupo: 'Fundo e formas', rotulo: 'Tamanho da forma', campo: 'forma.tamanho', ...fx('formaTamanho', 10, 'px'), visivel: forma },
  { id: 'particulas', grupo: 'Fundo e formas', rotulo: 'Partículas', campo: 'particulas', ...op('particulas'), rever: 'cena' },
  { id: 'efeito', grupo: 'Fundo e formas', rotulo: 'Som extra da cena', campo: 'efeito', ...op('efeito'), rever: 'cena' },
];
export const DO_VIDEO: Controle[] = [
  { id: 'papel', grupo: 'Cores', rotulo: 'Papel', campo: 'paleta.papel', tipo: 'cor' }, { id: 'tinta', grupo: 'Cores', rotulo: 'Tinta', campo: 'paleta.tinta', tipo: 'cor' }, { id: 'corDestaque', grupo: 'Cores', rotulo: 'Destaque', campo: 'paleta.destaque', tipo: 'cor' },
  { id: 'fontes', grupo: 'Letras e textura', rotulo: 'Par de fontes', campo: 'fontes', ...op('fontes') }, { id: 'grao', grupo: 'Letras e textura', rotulo: 'Grão do filme', campo: 'estilo.grao', ...fx('grao', 0.05) },
  { id: 'trilha', grupo: 'Som', rotulo: 'Volume da trilha', campo: 'audio.trilha', ...fx('volume', 0.05, '×') }, { id: 'efeitos', grupo: 'Som', rotulo: 'Volume dos efeitos', campo: 'audio.efeitos', ...fx('volume', 0.05, '×') }, { id: 'bpm', grupo: 'Som', rotulo: 'Andamento', campo: 'audio.bpm', ...fx('bpm', 1, 'BPM') },
];
