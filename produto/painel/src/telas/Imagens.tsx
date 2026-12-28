import { useState } from 'react';
import { api } from '../api';
import { useVideo } from '../video';
import { gravarImagem } from '../comum/midia';
import { avisar, copiar, falhou, Situacao, SoltarArquivo, TextoCopiado } from '../comum/pecas';
import { textoAjustar } from '../comum/pedidos';
import { plural, rascunho } from '../comum/util';
import { paraVideo } from '../rota';
import { imagensDoRoteiro, Roteiro as RoteiroDoMotor } from '../motor';
import { Montar } from './Montar';
import { cantosVerdes, FundoVerde } from '../estudio/FundoVerde';

export function TelaImagens() {
  const id = useVideo((s) => s.id)!, p = useVideo((s) => s.pasta)!, versoes = useVideo((s) => s.versoes);
  const [refazer, setRefazer] = useState<Record<string, string>>(() => rascunho.ler(`refazer.${id}`, {})), [indo, setIndo] = useState(''), [copiado, setCopiado] = useState(''), [verdes, setVerdes] = useState<Record<string, boolean>>({}), [verde, setVerde] = useState<{ cena: string; arquivo: string } | null>(null);
  const guardar = (r: Record<string, string>) => { setRefazer(r); rascunho.gravar(`refazer.${id}`, r); };
  // sem imagens.json ainda, a lista sai do roteiro: dá para enviar imagem antes de o Claude escrever os prompts
  const porCodigo = p.roteiro?.motor === 'cenas', cenas = p.roteiro?.cenas ?? [], num = (c: string) => cenas.findIndex((x) => x.id === c) + 1, lista = p.roteiro ? imagensDoRoteiro(RoteiroDoMotor.parse(p.roteiro)) : [];
  const tudo = [...lista, ...(p.imagensJson?.itens ?? []).filter((i) => !lista.some((x) => x.id === i.cena)).map((i) => ({ id: i.cena, cena: i.cena, tipo: 'cena' as const, nome: '', descricao: '' }))];
  const itens = tudo.map((x) => { const i = p.imagensJson?.itens.find((y) => y.cena === x.id); return { cena: x.id, nome: x.tipo === 'cena' ? (num(x.id) ? `Cena ${num(x.id)}` : x.id) : x.tipo === 'cenario' ? `Cenário da cena ${num(x.cena!)}` : x.tipo === 'camada' ? `Produto: ${x.nome}` : `Personagem: ${x.nome}`, descricao: x.descricao, arquivo: i?.arquivo ?? p.imagens.find((a) => a.replace(/^imagens\/|\.\w+$/g, '') === x.id) ?? `imagens/${x.id}.png`, prompt: i?.prompt ?? '', refazer: i?.refazer }; });
  if (!p.roteiro) return <main className="pagina estreita espera"><h1>Imagens</h1><p>As imagens saem do roteiro, que ainda não chegou.</p><a className="bm-botao" href={paraVideo(id, 'roteiro')}>Ir para o roteiro</a></main>;
  const tem = (a: string) => p.imagens.includes(a), prontas = itens.filter((i) => tem(i.arquivo)).length, manual = p.pedido?.imagens === 'manual', pedir = Object.entries(refazer).filter(([c]) => itens.some((i) => i.cena === c));
  const enviar = async (cena: string, arquivo: string, f: File) => { setIndo(cena); try { await gravarImagem(id, arquivo, f); if (cena in refazer) { const { [cena]: _, ...r } = refazer; guardar(r); } avisar('sucesso', 'Imagem guardada na pasta do vídeo.'); } catch (e) { falhou('A imagem não foi guardada')(e); } setIndo(''); };
  return <main className="pagina">
    <div className="cabeca"><div><h1>Imagens</h1><p className="bm-fraco">{!itens.length ? '' : <>{prontas} de {plural(itens.length, 'imagem pronta', 'imagens prontas')}. </>}{!itens.length ? '' : manual ? 'Copie cada texto, gere a imagem onde preferir e solte o arquivo aqui.' : 'O Claude gera pelo seu ChatGPT. Você também pode soltar um arquivo no lugar de qualquer uma.'}</p></div></div>
    {!itens.length && <p>{!porCodigo ? 'Este roteiro não usa imagens.' : p.imagensJson ? 'Este vídeo é só de texto e formas. Não há imagem para gerar.' : 'Os personagens, cenários e objetos são feitos no ChatGPT. O Claude escreve a lista depois que você aprova o roteiro, e ela aparece aqui.'}</p>}
    {!!itens.length && !p.imagensJson && <div className="bm-aviso"><span>O Claude ainda não escreveu os textos das imagens. Eles aparecem aqui depois da aprovação do roteiro.</span></div>}
    <ul className="grade-imagens">{itens.map((i) => { const ok = tem(i.arquivo), marcada = i.cena in refazer; return <li key={i.cena} data-alvo={i.cena} className={`bm-cena ${marcada ? 'mudou' : ''}`}>
      <header><b>{i.nome}</b><span className="bm-fraco" /><Situacao s={indo === i.cena ? 'andamento' : i.refazer || marcada ? 'problema' : ok ? 'pronta' : 'pendente'}>{indo === i.cena ? 'Guardando' : i.refazer || marcada ? 'Refazer' : ok ? 'Pronta' : 'Pendente'}</Situacao></header>
      <SoltarArquivo aceita="image/png,image/jpeg,image/webp" rotulo={ok ? 'Trocar arquivo' : 'Escolher arquivo'} aoReceber={(f) => enviar(i.cena, i.arquivo, f)}>{ok ? <img src={api.url(id, i.arquivo, versoes[i.arquivo])} alt={i.descricao} loading="lazy" onLoad={(e) => { const v = cantosVerdes(e.currentTarget); setVerdes((x) => (x[i.cena] === v ? x : { ...x, [i.cena]: v })); }} /> : <span>Solte a imagem aqui</span>}</SoltarArquivo>
      <p>{i.descricao}</p>
      {i.prompt && <details><summary>Texto para gerar</summary><p className="prompt">{i.prompt}</p></details>}
      <div className="bm-fila">{i.prompt && <button className="bm-botao" onClick={async () => { const deu = await copiar(i.prompt); avisar(deu ? 'sucesso' : 'erro', deu ? `Texto copiado: ${i.nome}.` : 'O navegador bloqueou a cópia. Abra o texto e copie à mão.'); }}>Copiar texto</button>}
        {ok && <button className="bm-botao" aria-pressed={marcada} onClick={() => { const { [i.cena]: x, ...r } = refazer; guardar(marcada ? r : { ...refazer, [i.cena]: '' }); }}>Refazer</button>}{ok && !porCodigo && verdes[i.cena] && <button className="bm-botao" onClick={() => setVerde({ cena: i.cena, arquivo: i.arquivo })}>Ajustar fundo verde</button>}</div>
      {marcada && <div className="bm-campo"><label htmlFor={`r-${i.cena}`}>O que mudar na imagem</label><input id={`r-${i.cena}`} type="text" value={refazer[i.cena]} onChange={(e) => guardar({ ...refazer, [i.cena]: e.target.value })} /></div>}
    </li>; })}</ul>
    {pedir.length ? <div className="bm-pedido"><b className="bm-num">{plural(pedir.length, 'imagem a refazer', 'imagens a refazer')}</b><button className="bm-botao acao" onClick={() => setCopiado(textoAjustar(id, p.roteiro!.cenas, { versao: 1, notas: [], livre: '' }, pedir.map(([cena, motivo]) => ({ cena, motivo }))))}>Copiar pedido ({pedir.length})</button></div>
      : <Montar falta={itens.length - prontas ? `${plural(itens.length - prontas, 'imagem pendente', 'imagens pendentes')}. O vídeo monta com um espaço marcado no lugar.` : ''} />}
    {verde && <FundoVerde {...verde} aoFechar={() => setVerde(null)} />}
    {copiado && <TextoCopiado texto={copiado} passo="Cole na conversa do Claude Code. A imagem nova entra no lugar da antiga." aoFechar={() => setCopiado('')} />}
  </main>;
}
