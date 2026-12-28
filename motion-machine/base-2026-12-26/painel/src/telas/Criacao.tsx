import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../api';
import type { Estado, Pedido, Quem, VozConta } from '../tipos';
import { desenhoDe, estilos, fontesDe, formatos, idDoDesenho, nomeDoDesenho, nomeDoEstilo, opcoesValidas, paletasDe, estiloDe } from '../motor';
import { EscolhaEstilo } from '../estilo/EscolhaEstilo'; import { nomesDoPedido } from '../estilo/pedido'; import { mudadas, type Escolhido } from '../estilo/trocas';
import { receitaExemplo, urlExemplo } from '../exemplo/exemplo';
import { Previa } from '../estudio/Previa';
import { Amostra, avisar, Dialogo, Escolha, falhou, SoltarArquivo, TextoCopiado } from '../comum/pecas';
import { contraste, num, plural, rascunho } from '../comum/util';
import { textoCriar, TEXTOS } from '../comum/pedidos';
import { ir, paraVideo } from '../rota';
import { ChaveVoz } from './Inicio';
import { BibliotecaVozes } from './Vozes';
import { Guia } from '../comum/Cursores';
import { EscolherReferencias } from './Referencias';

const DURACOES = [15, 30, 45, 60, 90, 180];
const OBJETIVOS = [{ v: 'vender', r: 'Vender' }, { v: 'ensinar', r: 'Ensinar' }, { v: 'divulgar', r: 'Divulgar' }, { v: 'contar', r: 'Contar história' }] as const;
const GUIA = [
  { alvo: 'estilo', texto: 'Escolha a animação, depois o desenho das imagens e as opções. O padrão de cada estilo já vem marcado.' },
  { alvo: 'tema', texto: 'Escreva sobre o que é o vídeo e para quem ele é. Se já tem um roteiro, cole em “Já tenho um roteiro”.' }, { alvo: 'visual', texto: 'Escolha cores, fontes e o jeito do texto. A prévia ao lado muda junto.' },
  { alvo: 'refs', texto: 'Marque vídeos ou imagens de referência. O Claude segue o ritmo e o clima, sem copiar.' }, { alvo: 'voz', texto: 'Escolha a voz de cada pessoa, use sua gravação ou siga sem voz.' },
  { alvo: 'copiar', texto: 'Revise, copie o pedido e cole no Claude Code. O roteiro volta para você aprovar aqui.' },
];
const limpo = (n: string) => n.normalize('NFD').replace(/[^\w.-]+/g, '-').toLowerCase();
const novo = (): Pedido => {
  const e = estilos()[0].v, p = paletasDe(e)[0];
  return { versao: 1, id: '', titulo: '', tema: '', objetivo: 'divulgar', estilo: e, desenho: estiloDe(e).desenhoPadrao, opcoes: opcoesValidas(e), opcoesDesenho: {}, paleta: p.cores, fontes: fontesDe(e)[0].v, formato: '9:16', duracaoMedia: 30, imagens: 'automatico', voz: { modo: 'elevenlabs', quem: [{ id: 'narrador', nome: 'Narrador' }] }, marca: {}, criadoEm: '' };
};

/** Rascunho de versão anterior pode ter estilo ou desenho com o nome antigo. */
const doRascunho = (): Pedido => { const x = { ...novo(), ...rascunho.ler<Partial<Pedido>>('criacao', {}) }, e = estiloDe(x.estilo); return { ...x, estilo: e.id as Pedido['estilo'], desenho: idDoDesenho(x.desenho), opcoes: opcoesValidas(e.id, x.opcoes) }; };

export function Criacao() {
  const [p, setP] = useState<Pedido>(doRascunho), [propria, setPropria] = useState(false), [indo, setIndo] = useState(false), [pronto, setPronto] = useState<Pedido | null>(null);
  const [estado, setEstado] = useState<Estado | null>(null), [vozes, setVozes] = useState<VozConta[] | null>(null), [erroVozes, setErroVozes] = useState('');
  // arquivos só vão para a pasta quando o vídeo é criado
  const [fonte, setFonte] = useState<File | null>(null), [logo, setLogo] = useState<{ f: File; url: string } | null>(null), [resumo, setResumo] = useState(false);
  const por = (x: Partial<Pedido>) => setP((a) => ({ ...a, ...x }));
  useEffect(() => { if (!pronto) rascunho.gravar('criacao', p); }, [p, pronto]);
  const verEstado = () => api.estado().then(setEstado, () => {});
  useEffect(() => { verEstado(); }, []);
  useEffect(() => { if (estado?.chaveVoz && p.voz.modo === 'elevenlabs') { setErroVozes(''); api.vozes().then(setVozes, (e) => setErroVozes(e.message)); } }, [estado?.chaveVoz, p.voz.modo]);
  const receita = useMemo(() => receitaExemplo(p), [p.estilo, p.desenho, p.opcoes, p.opcoesDesenho, p.paleta, p.fontes, p.formato, p.marca, p.estiloTexto]);

  const paletas = paletasDe(p.estilo), fontes = fontesDe(p.estilo), nPaleta = paletas.findIndex((x) => (['papel', 'tinta', 'destaque'] as const).every((k) => x.cores[k].toLowerCase() === p.paleta[k].toLowerCase()));
  const cr = contraste(p.paleta.papel, p.paleta.tinta), cenas = Math.max(3, Math.round(p.duracaoMedia / 3.5));
  const escolhido: Escolhido = { estilo: p.estilo, desenho: p.desenho, opcoes: p.opcoes ?? {}, opcoesDesenho: p.opcoesDesenho ?? {} }, comImagem = p.desenho !== 'texto-formas', nMudadas = mudadas(escolhido);
  const trocarEstilo = (n: Escolhido) => por({ ...n, ...(n.estilo !== p.estilo && p.fontes === estiloDe(p.estilo).fontes ? { fontes: estiloDe(n.estilo).fontes } : {}), ...(n.estilo === 'tipografia-animada' ? { estiloTexto: undefined } : {}) });
  const falta = !p.tema.trim() && !p.roteiroProprio?.trim();

  const enviar = async () => {
    setIndo(true);
    try {
      const nomeFonte = fonte && `fontes/${limpo(fonte.name)}`, nomeLogo = logo && `marca/logo.${logo.f.name.split('.').pop()!.toLowerCase()}`;
      const { id: _, ...corpo } = { ...p, fonteArquivo: nomeFonte ?? undefined, marca: { ...p.marca, logo: nomeLogo ?? undefined }, tema: p.tema.trim(), titulo: p.titulo.trim() || (p.tema.trim() || p.roteiroProprio!.trim()).split(/[\n.!?]/)[0].slice(0, 60), criadoEm: new Date().toISOString() };
      const { id } = await api.criar(corpo); if (nomeFonte) await api.gravar(id, nomeFonte, fonte!); if (nomeLogo) await api.gravar(id, nomeLogo, logo!.f); setResumo(false); setPronto({ ...corpo, id }); rascunho.apagar('criacao');
    } catch (e) { falhou('O pedido não foi criado')(e); }
    setIndo(false);
  };
  return <main className="criacao">
    <form onSubmit={(e) => { e.preventDefault(); if (!falta) setResumo(true); }}>
      <div className="cabeca"><h1>Como vai ser o vídeo?</h1></div>
      <div data-alvo="estilo"><EscolhaEstilo valor={escolhido} situacao={{ criando: true, base: '', prontas: 0 }} aoTrocar={trocarEstilo} /></div>
      <section data-alvo="tema">
        <h2>Sobre o que é o vídeo?</h2>
        <div className="bm-campo"><label htmlFor="tema">Tema</label><textarea id="tema" value={p.tema} onChange={(e) => por({ tema: e.target.value })} placeholder="Sobre o que é o vídeo? Diga para quem é e o que não pode faltar." /></div>
        <details open={!!p.roteiroProprio}><summary>Já tenho um roteiro</summary><div className="bm-campo"><label htmlFor="roteiro">Seu roteiro</label><textarea id="roteiro" value={p.roteiroProprio ?? ''} onChange={(e) => por({ roteiroProprio: e.target.value })} rows={6} /></div></details>
        <div className="bm-campo"><label htmlFor="nome">Nome do vídeo (opcional)</label><input id="nome" type="text" maxLength={60} value={p.titulo} onChange={(e) => por({ titulo: e.target.value })} /></div>
        <div className="grupo"><h3>Objetivo</h3><Escolha nome="Objetivo" valor={p.objetivo} itens={[...OBJETIVOS]} mudar={(objetivo) => por({ objetivo })} /></div>
      </section>
      <section data-alvo="visual">
        <h2>Cores e letras</h2>
        <div className="grupo"><h3>Paleta</h3>
          <div className="paletas">{paletas.map((x, i) => <label key={x.r} className="paleta"><input type="radio" name="paleta" checked={!propria && i === nPaleta} onChange={() => { setPropria(false); por({ paleta: x.cores }); }} /><Amostra p={x.cores} /><span>{x.r}</span></label>)}
            <label className="paleta"><input type="radio" name="paleta" checked={propria || nPaleta < 0} onChange={() => setPropria(true)} /><Amostra p={p.paleta} /><span>Suas cores</span></label></div>
          {(propria || nPaleta < 0) && <div className="cores">{([['papel', 'Papel'], ['tinta', 'Tinta'], ['destaque', 'Destaque']] as const).map(([k, r]) => <label key={k}>{r}<input type="color" value={p.paleta[k]} onChange={(e) => por({ paleta: { ...p.paleta, [k]: e.target.value } })} /></label>)}</div>}
          {cr < 4.5 && <div className="bm-aviso erro"><span>Papel e tinta têm contraste de {num(cr)}:1. O mínimo indicado para texto é 4,5:1.</span></div>}
        </div>
        <div className="bm-campo"><label htmlFor="fontes">Fontes</label><select id="fontes" value={p.fontes} onChange={(e) => por({ fontes: e.target.value })}>{fontes.map((f) => <option key={f.v} value={f.v}>{f.r}</option>)}</select></div>
        <div className="bm-fila">{fonte ? <><span>Título em {fonte.name}</span><button type="button" className="bm-botao limpo" onClick={() => setFonte(null)}>Remover fonte</button></> : <SoltarArquivo aceita=".woff2,.woff,.ttf,.otf" rotulo="Enviar minha fonte" aoReceber={async (f) => { try { await new FontFace('teste', await f.arrayBuffer()).load(); setFonte(f); } catch { avisar('erro', 'O arquivo não abriu como fonte. Use TTF, OTF, WOFF ou WOFF2.'); } }} />}</div>
        {p.estilo !== 'tipografia-animada' && <div className="grupo"><h3>Estilo de texto</h3><Escolha nome="Estilo de texto" valor={p.estiloTexto ?? 'palavra'} itens={(Object.keys(TEXTOS) as (keyof typeof TEXTOS)[]).map((v) => ({ v, r: TEXTOS[v] }))} mudar={(estiloTexto) => por({ estiloTexto })} /></div>}
      </section>
      <section data-alvo="refs">
        <h2>Referências (opcional)</h2>
        <EscolherReferencias valor={p.referencias ?? []} mudar={(referencias) => por({ referencias })} />
      </section>
      <section data-alvo="formato">
        <h2>Formato e duração</h2>
        {formatos().length > 1 ? <Escolha nome="Formato" valor={p.formato} itens={formatos()} mudar={(formato) => por({ formato })} /> : <p>{formatos()[0].r}</p>}
        <div className="grupo"><h3>Duração média</h3><div className="bm-fila"><Escolha nome="Duração" valor={p.duracaoMedia} itens={DURACOES.map((v) => ({ v, r: v < 120 ? `${v} s` : `${v / 60} min` }))} mudar={(duracaoMedia) => por({ duracaoMedia })} />
          <label className="livre">Outra, em segundos<input type="number" min={5} max={300} value={p.duracaoMedia} onChange={(e) => { const v = +e.target.value; if (v > 0) por({ duracaoMedia: Math.min(300, v) }); }} /></label></div>
          <p className="bm-fraco">Estimativa: cerca de {plural(cenas, 'cena', 'cenas')}{comImagem ? ` e até ${plural(cenas, 'imagem', 'imagens')}` : ', sem imagens'}. O número certo sai no roteiro.</p></div>
      </section>
      {comImagem && <section data-alvo="imagens">
        <h2>Imagens</h2>
        <Escolha nome="Imagens" valor={p.imagens} itens={[{ v: 'automatico', r: 'Automáticas, no meu ChatGPT' }, { v: 'manual', r: 'Eu mesmo envio' }]} mudar={(imagens) => por({ imagens })} />
        <p className="bm-fraco">{p.imagens === 'automatico' ? 'O Claude usa o seu ChatGPT, aberto no seu Chrome. Se o limite do plano acabar, dá para continuar enviando as imagens.' : 'O painel mostra o texto de cada imagem para você copiar e um espaço para soltar o arquivo.'}</p>
      </section>}
      <section data-alvo="voz">
        <h2>Voz</h2>
        <Escolha nome="Voz" valor={p.voz.modo} itens={[{ v: 'elevenlabs', r: 'ElevenLabs' }, { v: 'gravacao', r: 'Minha gravação' }, { v: 'sem', r: 'Sem voz' }]} mudar={(modo) => por({ voz: { ...p.voz, modo } })} />
        {p.voz.modo === 'elevenlabs' && estado && !estado.chaveVoz && <ChaveVoz tem={false} aoMudar={verEstado} />}
        {erroVozes && <div className="bm-aviso erro"><span>A lista de vozes não abriu: {erroVozes}</span></div>}
        {p.voz.modo !== 'sem' && <Elenco quem={p.voz.quem} mudar={(quem) => por({ voz: { ...p.voz, quem } })} vozes={p.voz.modo === 'elevenlabs' ? vozes : null} pedeVoz={p.voz.modo === 'elevenlabs'} />}
      </section>
      <section data-alvo="marca">
        <h2>Marca (opcional)</h2>
        <div className="dupla"><div className="bm-campo"><label htmlFor="arroba">Perfil</label><input id="arroba" type="text" maxLength={34} placeholder="@seuperfil" value={p.marca.arroba ?? ''} onChange={(e) => por({ marca: { ...p.marca, arroba: e.target.value || undefined } })} /></div>
          <div className="bm-campo"><label htmlFor="chamada">Chamada final</label><input id="chamada" type="text" maxLength={36} placeholder="Peça pelo link" value={p.marca.chamada ?? ''} onChange={(e) => por({ marca: { ...p.marca, chamada: e.target.value || undefined } })} /></div></div>
        <SoltarArquivo aceita="image/png,image/webp,image/svg+xml" rotulo={logo ? 'Trocar logo' : 'Enviar logo'} aoReceber={(f) => { if (!/\.(png|webp|svg)$/i.test(f.name)) return avisar('erro', 'Use um logo em PNG, WebP ou SVG.'); if (logo) URL.revokeObjectURL(logo.url); setLogo({ f, url: URL.createObjectURL(f) }); }}>{logo && <img className="logo-previa" src={logo.url} alt="Seu logo" />}</SoltarArquivo>
        {logo && <button type="button" className="bm-botao limpo" onClick={() => setLogo(null)}>Remover logo</button>}
      </section>
      <div className="bm-pedido" data-alvo="copiar"><span className="bm-fraco">{falta ? 'Escreva o tema para continuar.' : 'O Claude escreve só o roteiro. Nada é gerado antes da sua aprovação.'}</span><button className="bm-botao acao" disabled={falta || indo}>Revisar e copiar</button></div>
    </form>
    <Guia nome="criacao" passos={GUIA} />
    <aside data-alvo="previa"><Previa receita={receita} url={urlExemplo} /><p className="bm-fraco">{desenhoDe(p.desenho).motor ? 'Tema de exemplo, com a animação e as opções que você marcou.' : 'Tema de exemplo. O desenho aparece na cena de amostra.'}</p></aside>
    {resumo && <Dialogo titulo="Confira antes de copiar" larga travado={indo} aoFechar={() => setResumo(false)}><dl className="ficha">{([
      ['Tema', p.tema.trim() || 'Roteiro próprio'], ['Objetivo', OBJETIVOS.find((o) => o.v === p.objetivo)!.r], ['Animação', nomeDoEstilo(p.estilo)], ['Desenho', nomeDoDesenho(p.desenho)], ['Opções', nMudadas ? nomesDoPedido(p).opcoes : 'Padrão do estilo'], ['Texto', p.estilo === 'tipografia-animada' ? undefined : TEXTOS[p.estiloTexto ?? 'palavra']], ['Fontes', fonte?.name ?? fontes.find((f) => f.v === p.fontes)?.r],
      ['Formato', `${formatos().find((f) => f.v === p.formato)?.r ?? p.formato}, ${p.duracaoMedia} s`], ['Previsão', `Cerca de ${plural(cenas, 'cena', 'cenas')}${comImagem ? ` e até ${plural(cenas, 'imagem', 'imagens')}` : ''}`], ['Imagens', !comImagem ? 'Nenhuma' : p.imagens === 'automatico' ? 'Automáticas, no seu ChatGPT' : 'Você envia'],
      ['Voz', p.voz.modo === 'sem' ? 'Sem voz' : p.voz.modo === 'gravacao' ? 'Sua gravação' : p.voz.quem.map((q) => `${q.nome}: ${vozes?.find((v) => v.id === q.voz)?.nome ?? q.voz ?? 'voz a escolher'}`).join(', ')], ['Referências', p.referencias?.map((r) => r.nome).join(', ')], ['Marca', [p.marca.arroba, p.marca.chamada, logo && 'com logo'].filter(Boolean).join(', ')],
    ] as [string, string | undefined][]).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}<div><dt>Paleta</dt><dd><Amostra p={p.paleta} /></dd></div></dl>
      <div className="bm-fila"><button className="bm-botao acao" disabled={indo} onClick={enviar}>{indo ? 'Criando a pasta…' : 'Copiar pedido'}</button><button className="bm-botao limpo" disabled={indo} onClick={() => setResumo(false)}>Voltar e mudar</button></div></Dialogo>}
    {pronto && <TextoCopiado texto={textoCriar(pronto, nomesDoPedido(pronto))} passo="Cole na conversa do Claude Code, aberto na pasta do Beemotion. O roteiro aparece aqui quando ficar pronto." aoFechar={() => ir(paraVideo(pronto.id, 'roteiro'))} />}
  </main>;
}

function Elenco({ quem, mudar, vozes, pedeVoz }: { quem: Quem[]; mudar: (q: Quem[]) => void; vozes: VozConta[] | null; pedeVoz: boolean }) {
  const [aberta, setAberta] = useState<number | null>(null);
  const por = (i: number, x: Partial<Quem>) => mudar(quem.map((q, j) => (j === i ? { ...q, ...x } : q)));
  const mais = () => { let n = 1; while (quem.some((q) => q.id === `p${n}`)) n++; mudar([...quem, { id: `p${n}`, nome: `Personagem ${n}` }]); };
  const usadas = quem.map((q) => q.voz).filter(Boolean), repetida = usadas.some((v, i) => usadas.indexOf(v) !== i);
  return <div className="elenco">
    {quem.map((q, i) => { const v = vozes?.find((x) => x.id === q.voz); return <div key={q.id} className="fala-quem">
      <div className="bm-campo"><label htmlFor={`n-${q.id}`}>{i ? 'Personagem' : 'Quem narra'}</label><input id={`n-${q.id}`} type="text" maxLength={30} value={q.nome} onChange={(e) => por(i, { nome: e.target.value })} onBlur={() => { if (!q.nome.trim()) por(i, { nome: i ? `Personagem ${i}` : 'Narrador' }); }} /></div>
      {pedeVoz && (vozes ? <button type="button" className="bm-botao" onClick={() => setAberta(i)}>{q.voz ? `Voz: ${v?.nome ?? q.voz}` : 'Escolher voz'}</button>
        : <div className="bm-campo"><label htmlFor={`v-${q.id}`}>Identificador da voz no ElevenLabs</label><input id={`v-${q.id}`} type="text" value={q.voz ?? ''} onChange={(e) => por(i, { voz: e.target.value.trim() || undefined })} /></div>)}
      {i > 0 && <button type="button" className="bm-botao limpo icone" aria-label={`Remover ${q.nome}`} onClick={() => mudar(quem.filter((_, j) => j !== i))}><Trash2 size={18} /></button>}
    </div>; })}
    <button type="button" className="bm-botao" onClick={mais}><Plus size={18} aria-hidden="true" />Adicionar personagem</button>
    {repetida && <div className="bm-aviso"><span>Duas pessoas estão com a mesma voz.</span></div>}
    {quem.length > 3 && <div className="bm-aviso"><span>Muitas vozes em um vídeo curto podem confundir quem assiste.</span></div>}
    {aberta !== null && vozes && <BibliotecaVozes vozes={vozes} atual={quem[aberta]?.voz} aoFechar={() => setAberta(null)} aoEscolher={(voz) => { por(aberta, { voz }); setAberta(null); }} />}
  </div>;
}
