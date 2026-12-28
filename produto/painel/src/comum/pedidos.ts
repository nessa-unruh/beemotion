// Textos copiados para o Claude (CONTRATOS.md, seção 6). Funções puras, testadas em ferramentas/testar-pedidos.
import type { Notas, Papel, Pedido, Promovido, Roteiro } from '../tipos';
import { COMBINACOES, medidasDe } from '../motor';
import { num } from './util';

export type MarcaCena = { gostei?: boolean; sugestoes: string[]; livre: string; quem?: string };
export type Marcas = Record<string, MarcaCena>;
export const SUGESTOES = ['Trocar a frase', 'Encurtar', 'Deixar mais direto', 'Mudar a imagem', 'Remover a cena', 'Juntar com a próxima'];
export const marcaVazia: MarcaCena = { sugestoes: [], livre: '' };
const mudou = (m?: MarcaCena) => !!m && (m.sugestoes.length > 0 || !!m.livre.trim() || !!m.quem);
export const contarMudancas = (ms: Marcas, geral: string) => Object.values(ms).reduce((s, m) => s + m.sugestoes.length + (m.livre.trim() ? 1 : 0) + (m.quem ? 1 : 0), geral.trim() ? 1 : 0);
const umaLinha = (s: string) => s.trim().replace(/\s*\n+\s*/g, ' / ');
const cab = (cmd: string, id: string) => [`/estudio ${cmd}`, `Vídeo: ${id}`];

export const textoReferencia = (r: { id: string; nome: string }) => ['/estudio referencia', `Referência: ${r.id}`, `Nome: ${r.nome}`, '', 'Analise os quadros, as cores, os cortes e o ritmo e grave a ficha do estilo. Copie só a linguagem visual, sem personagens, logos ou artes.'].join('\n');
export const TIPOS: Record<Promovido['tipo'], string> = { produto: 'Produto físico', digital: 'Produto digital', servico: 'Serviço', outro: 'Outro' };
export const PAPEIS: Record<Papel, string> = { produto: 'Produto', pessoa: 'Pessoa', mascote: 'Mascote', logo: 'Logo', ambiente: 'Ambiente', estilo: 'Estilo visual', outro: 'Outro' };
const OBJETIVOS = { vender: 'Vender', ensinar: 'Ensinar', divulgar: 'Divulgar', contar: 'Contar uma história' };
export function textoCriar(p: Pedido, nomes: { estilo: string; desenho: string; fontes: string; tecnica?: string }) {
  const l = [...cab('criar', p.id), '', `Tema: ${umaLinha(p.tema)}`];
  if (p.promovido) l.push(`O que divulga: ${TIPOS[p.promovido.tipo]}. ${umaLinha(p.promovido.descricao)}`);
  if (p.promovido?.aparencia) l.push(`Aparência do produto: ${p.promovido.aparencia === 'real' ? 'real, fiel às fotos' : 'desenhado, no mesmo desenho do vídeo'}`);
  l.push(`Objetivo: ${OBJETIVOS[p.objetivo]}`, `Estilo: ${nomes.estilo}`, ...(p.combinacao ? [`Combinação: ${COMBINACOES.find((c) => c.id === p.combinacao!.tipo)!.nome}`, ...(p.promovido ? [] : [`Produto: ${umaLinha(p.combinacao.produto)}`]), `Fotos do produto: ${p.combinacao.fotos.length ? p.combinacao.fotos.join(', ') : 'nenhuma enviada'}`] : ['Combinação: nenhuma. Use só este estilo no vídeo inteiro']), `Desenho: ${nomes.desenho}`, 'Direção: livre. Câmera, luz, enquadramento, composição, texto e movimento você decide cena a cena', ...(nomes.tecnica ? [`Técnica das imagens: ${nomes.tecnica}`] : []), p.paletaLivre ? 'Cores: livres. Monte a paleta do vídeo e escreva em cores, no roteiro.json' : `Cores: papel ${p.paleta.papel}, tinta ${p.paleta.tinta}, destaque ${p.paleta.destaque}${p.coresExtras?.length ? `, e também ${p.coresExtras.join(', ')}` : ''}`,
    p.fontesLivres ? 'Letras: livres. Escolha a que combina com o desenho e escreva em fontes, no roteiro.json' : `Letras: ${nomes.fontes}`, `Formato: ${medidasDe(p.formato).nome}, ${medidasDe(p.formato).largura}x${medidasDe(p.formato).altura}${p.formato === '9:16' ? '' : '. Componha as cenas e peça as imagens para esta proporção'}`, `Duração média: ${p.duracaoMedia} s`, `Imagens: ${p.desenho === 'texto-formas' ? 'nenhuma, só texto e formas' : p.imagens === 'automatico' ? 'personagens, cenários e objetos feitos no ChatGPT pelo Chrome' : 'personagens, cenários e objetos em imagem, eu mesmo envio pelo painel'}`);
  l.push(p.voz.modo === 'elevenlabs' ? (p.voz.escolha === 'claude' ? 'Voz: ElevenLabs, você escolhe. Depois do roteiro, defina uma voz para cada personagem em elenco. Eu ouço no painel antes de aprovar' : 'Voz: ElevenLabs') : p.voz.modo === 'gravacao' ? 'Voz: gravação própria' : 'Voz: sem voz');
  if (p.voz.modo !== 'sem') for (const q of p.voz.quem) l.push(`- ${q.nome} (${q.id})${q.voz ? `, voz ${q.voz}` : ''}`);
  if (p.fonteArquivo) l.push(`Fonte própria: ${p.fonteArquivo}`);
  if (p.anexos?.length) l.push('Imagens enviadas:', ...p.anexos.map((a) => `- ${a.arquivo}, ${PAPEIS[a.papel].toLowerCase()}${a.nota.trim() ? `: ${umaLinha(a.nota)}` : ''}`));
  if (p.referencias?.length) l.push('Referências guardadas:', ...p.referencias.map((r) => `- ${r.nome} (${r.id}), ${r.uso === 'estilo' ? 'seguir o estilo' : 'usar como assunto'}${r.nota?.trim() ? `: ${umaLinha(r.nota)}` : ''}`));
  if (p.marca.logo) l.push(`Logo: ${p.marca.logo}`);
  if (p.marca.arroba) l.push(`Perfil: ${p.marca.arroba}`);
  if (p.marca.chamada) l.push(`Chamada final: ${umaLinha(p.marca.chamada)}`);
  if (p.roteiroProprio?.trim()) l.push('', 'Roteiro próprio, para usar como base:', p.roteiroProprio.trim());
  l.push('', 'Todas as escolhas estão em pedido.json, na pasta do vídeo. Escreva só o roteiro e espere a aprovação no painel antes de gerar imagem ou voz.');
  return l.join('\n');
}
export function textoMudancas(id: string, r: Roteiro, ms: Marcas, geral: string, nomeDe: (q: string) => string) {
  const l = [...cab('mudancas', id), `Versão do roteiro: ${r.revisao}`];
  if (geral.trim()) l.push('', 'Vídeo inteiro', `- ${umaLinha(geral)}`);
  r.cenas.forEach((c, i) => { const m = ms[c.id]; if (!mudou(m)) return; l.push('', `Cena ${i + 1} (${c.id})`, ...m.sugestoes.map((s) => `- ${s}`)); if (m.quem) l.push(`- Quem fala: ${nomeDe(m.quem)} (${m.quem})`); if (m.livre.trim()) l.push(`- ${umaLinha(m.livre)}`); });
  const ok = r.cenas.flatMap((c, i) => (ms[c.id]?.gostei && !mudou(ms[c.id]) ? [i + 1] : []));
  if (ok.length) l.push('', `Manter como estão: ${ok.length === 1 ? 'cena' : 'cenas'} ${ok.join(', ')}`);
  return l.join('\n');
}
export const textoAprovado = (id: string, r: Roteiro) => [...cab('aprovado', id), `Versão do roteiro: ${r.revisao}`, '', 'Roteiro aprovado. Pode gerar as imagens e a voz e montar o vídeo.'].join('\n');
/** Teste das conexões: confere Claude, Chrome e ChatGPT sem gerar nada. */
export const textoConexoes = '/estudio conexoes';
/** Para quando o Claude não estava esperando: funciona também em conversa nova. */
export const textoContinuar = (id: string) => cab('continuar', id).join('\n');
export function textoAjustar(id: string, cenas: { id: string }[], n: Notas, refazer: { cena: string; motivo: string }[]) {
  const l = cab('ajustar', id), abertas = n.notas.filter((x) => x.situacao === 'aberta');
  if (n.livre.trim()) l.push('', 'Vídeo inteiro', `- ${umaLinha(n.livre)}`);
  const ids = [...new Set([...cenas.map((c) => c.id), ...abertas.map((x) => x.cena), ...refazer.map((x) => x.cena)])];
  for (const c of ids) {
    const ns = abertas.filter((x) => x.cena === c).sort((a, b) => a.t - b.t), rs = refazer.filter((x) => x.cena === c); if (!ns.length && !rs.length) continue;
    const i = cenas.findIndex((x) => x.id === c); l.push('', i >= 0 ? `Cena ${i + 1} (${c})` : `Imagem ${c}`);
    for (const x of ns) l.push(`- Aos ${num(x.t, 2)} s da cena${x.alvo ? `, ${x.alvo === 'imagem' ? 'na imagem' : 'no texto'}` : ''}: ${umaLinha(x.texto)} [nota ${x.id}]`);
    for (const x of rs) l.push(`- Imagem: refazer${x.motivo.trim() ? `, ${umaLinha(x.motivo)}` : ''}`);
  }
  if (abertas.length) l.push('', 'Mude só o que está marcado e deixe as notas atendidas com a situação "resolvida" em notas.json. Não altere ajustes.json.');
  return l.join('\n');
}
