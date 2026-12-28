import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../api';
import type { Estado, Papel, Pedido, Promovido, Quem, VozConta } from '../tipos';
import { COMBINACOES, estilos, fontesDe, formatos, idDoDesenho, nomeDoDesenho, nomeDoEstilo, opcoesValidas, paletasDe, estiloDe, FONTES, GRUPOS_DE_FONTES } from '../motor';
import { Trilha } from './Caminho';
import { Amostra as Exemplo, EscolhaEstilo } from '../estilo/EscolhaEstilo'; import { nomesDoPedido } from '../estilo/pedido'; import type { Escolhido } from '../estilo/trocas';
import { Amostra, avisar, Dialogo, Escolha, falhou, SoltarArquivo, TextoCopiado } from '../comum/pecas';
import { contraste, num, plural, rascunho } from '../comum/util';
import { PAPEIS, textoCriar, TIPOS } from '../comum/pedidos';
import { ir, paraVideo } from '../rota';
import { ChaveVoz } from './Inicio';
import { BibliotecaVozes } from './Vozes';
import { Guia } from '../comum/Cursores';
import { EscolherReferencias, type Enviada } from './Referencias';

const DURACOES = [15, 30, 45, 60, 90, 180];
const OBJETIVOS = [{ v: 'vender', r: 'Vender' }, { v: 'ensinar', r: 'Ensinar' }, { v: 'divulgar', r: 'Divulgar' }, { v: 'contar', r: 'Contar história' }] as const;
/** O que vale escrever em cada caso. */
const DIVULGA: Record<Promovido['tipo'], { como: string; exemplo: string }> = {
  produto: { como: 'Diga o que é, do que é feito, as partes que tem e o que ele faz de diferente. Só o que é verdade.', exemplo: 'Ex.: fone sem fio que corta o barulho. Almofada macia, bateria de 30 horas, concha amarela.' },
  digital: { como: 'Diga o que a pessoa recebe, como acessa e o que consegue fazer com ele.', exemplo: 'Ex.: curso de bolos com 12 aulas em vídeo. Acesso pelo celular, com receitas para imprimir.' },
  servico: { como: 'Diga o que você faz, para quem, como funciona do pedido à entrega e onde atende.', exemplo: 'Ex.: conserto de ar-condicionado em casa. Marca pelo WhatsApp e o técnico vai no mesmo dia.' },
  outro: { como: 'Diga o que é, para quem é e o que a pessoa deve fazer depois de assistir.', exemplo: 'Ex.: campanha de doação de agasalhos. Entregar na escola até sexta.' },
};
const GUIA = [
  { alvo: 'combinacao', texto: 'O vídeo usa um estilo só. Para juntar personagem e produto na mesma história, escolha a combinação.' },
  { alvo: 'estilo', texto: 'Escolha a animação e o desenho das imagens. Câmera, luz, enquadramento e movimento ficam com o Claude, que decide cena a cena.' },
  { alvo: 'tema', texto: 'Escreva sobre o que é o vídeo e para quem ele é. Se ele divulga algo, descreva logo abaixo.' },
  { alvo: 'refs', texto: 'Envie fotos do produto, da pessoa, do mascote ou de um estilo, e diga o que é cada uma.' }, { alvo: 'visual', texto: 'Deixe cores e letras com o Claude ou escolha as suas.' },
  { alvo: 'voz', texto: 'O Claude escolhe as vozes depois do roteiro, e você ouve e troca antes de aprovar. Se preferir, escolha agora.' },
  { alvo: 'copiar', texto: 'Revise, copie o pedido e cole no Claude Code. O roteiro volta para você aprovar aqui, e o Claude continua sozinho depois do clique.' },
];
const limpo = (n: string) => n.normalize('NFD').replace(/[^\w.-]+/g, '-').toLowerCase();
const novo = (): Pedido => {
  const e = (estilos().find((x) => estiloDe(x.v).clipe) ?? estilos()[0]).v, p = paletasDe(e)[0];
  return { versao: 1, id: '', titulo: '', tema: '', objetivo: 'divulgar', estilo: e, desenho: estiloDe(e).desenhoPadrao, paletaLivre: true, fontesLivres: true, paleta: p.cores, fontes: fontesDe(e)[0].v, formato: '9:16', duracaoMedia: 30, imagens: 'automatico', voz: { modo: 'elevenlabs', escolha: 'claude', quem: [{ id: 'narrador', nome: 'Narrador' }] }, marca: {}, criadoEm: '' };
};

/** Rascunho de versão anterior pode ter estilo ou desenho com o nome antigo. */
const doRascunho = (): Pedido => { const x = { ...novo(), ...rascunho.ler<Partial<Pedido>>('criacao', {}) }, e = estiloDe(x.estilo); return { ...x, estilo: e.id as Pedido['estilo'], desenho: idDoDesenho(x.desenho), opcoes: undefined, opcoesDesenho: undefined, estiloTexto: undefined, voz: { ...x.voz, escolha: x.voz.escolha ?? (x.voz.quem.some((q) => q.voz) ? 'pessoa' : 'claude') } }; };

export function Criacao() {
  const [p, setP] = useState<Pedido>(doRascunho), [propria, setPropria] = useState(false), [indo, setIndo] = useState(false), [pronto, setPronto] = useState<Pedido | null>(null);
  const [estado, setEstado] = useState<Estado | null>(null), [vozes, setVozes] = useState<VozConta[] | null>(null), [erroVozes, setErroVozes] = useState('');
  // arquivos só vão para a pasta quando o vídeo é criado
  const [fonte, setFonte] = useState<File | null>(null), [logo, setLogo] = useState<{ f: File; url: string } | null>(null), [enviadas, setEnviadas] = useState<Enviada[]>([]), [resumo, setResumo] = useState(false);
  const por = (x: Partial<Pedido>) => setP((a) => ({ ...a, ...x }));
  useEffect(() => { if (!pronto) rascunho.gravar('criacao', p); }, [p, pronto]);
  const verEstado = () => api.estado().then(setEstado, () => {});
  useEffect(() => { verEstado(); }, []);
  useEffect(() => { if (estado?.chaveVoz && p.voz.modo === 'elevenlabs') { setErroVozes(''); api.vozes().then(setVozes, (e) => setErroVozes(e.message)); } }, [estado?.chaveVoz, p.voz.modo]);

  const paletas = paletasDe(p.estilo), fontes = fontesDe(p.estilo), nPaleta = p.paletaLivre ? -2 : propria ? -1 : paletas.findIndex((x) => (['papel', 'tinta', 'destaque'] as const).every((k) => x.cores[k].toLowerCase() === p.paleta[k].toLowerCase()));
  const cr = contraste(p.paleta.papel, p.paleta.tinta), cenas = Math.max(3, Math.round(p.duracaoMedia / 3.5));
  const escolhido: Escolhido = { estilo: p.estilo, desenho: p.desenho, opcoes: opcoesValidas(p.estilo), opcoesDesenho: {} }, comImagem = p.desenho !== 'texto-formas', claudeEscolhe = p.voz.modo === 'elevenlabs' && p.voz.escolha !== 'pessoa';
  const combinar = (tipo: string) => { const c = COMBINACOES.find((x) => x.id === tipo); if (!c) return por({ combinacao: undefined }); const serve = (c.estilos as readonly string[]).includes(p.estilo), e = estiloDe(c.estilos[0]); por({ combinacao: { tipo: c.id, produto: '', fotos: [] }, promovido: p.promovido ?? { tipo: 'produto', descricao: '' }, ...(serve ? {} : { estilo: e.id as Pedido['estilo'], desenho: e.desenhoPadrao, fontes: e.fontes as Pedido['fontes'] }) }); };
  const trocarEstilo = (n: Escolhido) => por({ estilo: n.estilo, desenho: n.desenho, ...(n.estilo !== p.estilo && (p.fontesLivres || p.fontes === estiloDe(p.estilo).fontes) ? { fontes: estiloDe(n.estilo).fontes } : {}) });
  const divulga = p.promovido, semDescricao = !!p.combinacao && !divulga?.descricao.trim(), mostraProduto = divulga?.tipo === 'produto' && comImagem, aparencia = divulga?.aparencia ?? 'real';
  const papeis: Papel[] = comImagem ? ['produto', 'pessoa', 'mascote', 'logo', 'ambiente', 'estilo', 'outro'] : ['estilo', 'logo', 'outro'], fotos = enviadas.filter((x) => x.papel === 'produto');
  const falta = (!p.tema.trim() && !p.roteiroProprio?.trim()) || semDescricao;

  const enviar = async () => {
    setIndo(true);
    try {
      const nomeFonte = fonte && `fontes/${limpo(fonte.name)}`, arqLogo = logo?.f ?? enviadas.find((x) => x.papel === 'logo' && /\.(png|webp)$/i.test(x.f.name))?.f, nomeLogo = arqLogo && `marca/logo.${arqLogo.name.split('.').pop()!.toLowerCase()}`;
      const anexos = enviadas.map((x, i) => ({ arquivo: `anexos/ref-${i + 1}.${x.f.name.split('.').pop()!.toLowerCase()}`, nome: x.f.name, papel: papeis.includes(x.papel) ? x.papel : 'outro' as Papel, nota: x.nota.trim() })), descricao = divulga?.descricao.trim() ?? '', { id: _, opcoes: _o, opcoesDesenho: _d, estiloTexto: _t, ...corpo } = { ...p, voz: claudeEscolhe ? { ...p.voz, quem: [] } : p.voz, coresExtras: p.paletaLivre || !p.coresExtras?.length ? undefined : p.coresExtras, combinacao: p.combinacao ? { ...p.combinacao, produto: descricao, fotos: anexos.filter((a) => a.papel === 'produto').slice(0, 8).map((a) => a.arquivo) } : undefined, promovido: divulga && descricao ? { tipo: divulga.tipo, descricao, ...(mostraProduto ? { aparencia } : {}) } : undefined, anexos: anexos.length ? anexos : undefined, fonteArquivo: nomeFonte ?? undefined, marca: { ...p.marca, logo: nomeLogo ?? undefined }, tema: p.tema.trim(), titulo: p.titulo.trim() || (p.tema.trim() || p.roteiroProprio!.trim()).split(/[\n.!?]/)[0].slice(0, 60), criadoEm: new Date().toISOString() };
      const { id } = await api.criar(corpo); if (nomeFonte) await api.gravar(id, nomeFonte, fonte!); if (nomeLogo) await api.gravar(id, nomeLogo, arqLogo!); for (const [i, a] of anexos.entries()) await api.gravar(id, a.arquivo, enviadas[i].f); setResumo(false); setPronto({ ...corpo, id }); rascunho.apagar('criacao');
    } catch (e) { falhou('O pedido não foi criado')(e); }
    setIndo(false);
  };
  return <main className="criacao">
    <form onSubmit={(e) => { e.preventDefault(); if (!falta) setResumo(true); }}>
      <div className="cabeca"><h1>Como vai ser o vídeo?</h1><Trilha atual={0} /></div>
      <section data-alvo="combinacao">
        <h2>Tipo de vídeo</h2>
        <div className="combina" role="group" aria-label="Tipo de vídeo">{[{ id: '', nome: 'Um estilo só', como: 'O vídeo inteiro segue a animação que você escolher', pronto: true }, ...COMBINACOES].map((c) => <button type="button" key={c.id} aria-pressed={(p.combinacao?.tipo ?? '') === c.id} disabled={!c.pronto} onClick={() => combinar(c.id)}><b>{c.nome}{!c.pronto && <em>Próximo</em>}</b><span>{c.como}</span></button>)}</div>
      </section>
      <div data-alvo="estilo"><EscolhaEstilo so={p.combinacao ? COMBINACOES.find((c) => c.id === p.combinacao!.tipo)!.estilos : undefined} valor={escolhido} situacao={{ criando: true, base: '', prontas: 0 }} aoTrocar={trocarEstilo} /></div>
      <section data-alvo="tema">
        <h2>Sobre o que é o vídeo?</h2>
        <div className="bm-campo"><label htmlFor="tema">Tema</label><textarea id="tema" value={p.tema} onChange={(e) => por({ tema: e.target.value })} placeholder="Sobre o que é o vídeo? Diga para quem é e o que não pode faltar." /></div>
        <details open={!!p.roteiroProprio}><summary>Já tenho um roteiro</summary><div className="bm-campo"><label htmlFor="roteiro">Seu roteiro</label><textarea id="roteiro" value={p.roteiroProprio ?? ''} onChange={(e) => por({ roteiroProprio: e.target.value })} rows={6} /></div></details>
        <div className="grupo"><h3>O que você divulga?</h3>
          <Escolha nome="O que você divulga" valor={divulga?.tipo ?? ''} itens={[...(p.combinacao ? [] : [{ v: '' as const, r: 'Nada' }]), ...(Object.keys(TIPOS) as Promovido['tipo'][]).map((v) => ({ v, r: TIPOS[v] }))]} mudar={(tipo) => por({ promovido: tipo ? { ...divulga, tipo, descricao: divulga?.descricao ?? '' } : undefined })} />
          {divulga && <div className="bm-campo"><label htmlFor="divulga">Descreva</label><textarea id="divulga" rows={3} maxLength={400} aria-describedby="divulga-como" placeholder={DIVULGA[divulga.tipo].exemplo} value={divulga.descricao} onChange={(e) => por({ promovido: { ...divulga, descricao: e.target.value } })} /><small id="divulga-como" className="bm-fraco">{DIVULGA[divulga.tipo].como}</small></div>}</div>
        {mostraProduto && <div className="grupo"><h3>Como o produto aparece?</h3><Escolha nome="Como o produto aparece" valor={aparencia} itens={[{ v: 'real', r: 'Real, igual às fotos' }, { v: 'desenhado', r: 'Desenhado, no estilo do vídeo' }]} mudar={(v) => por({ promovido: { ...divulga!, aparencia: v } })} />
          <p className="bm-fraco">{aparencia === 'real' ? (fotos.length ? 'O Claude melhora luz e fundo das fotos, sem mudar o produto.' : 'Envie fotos do produto logo abaixo. Podem ser do celular.') : 'As fotos ajudam o desenho a manter forma e cores.'}</p></div>}
        <div className="bm-campo"><label htmlFor="nome">Nome do vídeo (opcional)</label><input id="nome" type="text" maxLength={60} value={p.titulo} onChange={(e) => por({ titulo: e.target.value })} /></div>
        <div className="grupo"><h3>Objetivo</h3><Escolha nome="Objetivo" valor={p.objetivo} itens={[...OBJETIVOS]} mudar={(objetivo) => por({ objetivo })} /></div>
      </section>
      <section data-alvo="refs">
        <h2>Fotos e referências (opcional)</h2>
        <p className="bm-fraco">Envie o que ajuda o Claude a acertar e diga o que é cada arquivo.</p>
        <EscolherReferencias enviadas={enviadas} mudarEnviadas={setEnviadas} papeis={papeis} novoPapel={comImagem && (p.combinacao || divulga?.tipo === 'produto') ? 'produto' : 'estilo'} valor={p.referencias ?? []} mudar={(referencias) => por({ referencias })} />
      </section>
      <section data-alvo="visual">
        <h2>Cores e letras</h2>
        <div className="grupo"><h3>Cores</h3>
          <div className="paletas"><label className="paleta"><input type="radio" name="paleta" checked={!!p.paletaLivre} onChange={() => { setPropria(false); por({ paletaLivre: true }); }} /><i className="amostra livres" aria-hidden="true" /><span>Livres, o Claude escolhe</span></label>
            <label className="paleta"><input type="radio" name="paleta" checked={nPaleta === -1} onChange={() => { setPropria(true); por({ paletaLivre: false }); }} /><Amostra p={p.paleta} /><span>Minhas cores</span></label>
            {paletas.map((x, i) => <label key={x.r} className="paleta"><input type="radio" name="paleta" checked={i === nPaleta} onChange={() => { setPropria(false); por({ paletaLivre: false, paleta: x.cores, coresExtras: undefined }); }} /><Amostra p={x.cores} /><span>{x.r}</span></label>)}</div>
          {p.paletaLivre ? <p className="bm-fraco">O Claude monta as cores para o tema e o estilo. Você vê no roteiro, antes de aprovar.</p> : nPaleta === -1 && <div className="cores">{([['papel', 'Clara'], ['tinta', 'Escura'], ['destaque', 'Destaque']] as const).map(([k, r]) => <label key={k}>{r}<input type="color" value={p.paleta[k]} onChange={(e) => por({ paleta: { ...p.paleta, [k]: e.target.value } })} /></label>)}
            {(p.coresExtras ?? []).map((c, i) => <label key={i}>Cor {i + 4}<span className="bm-fila"><input type="color" value={c} onChange={(e) => por({ coresExtras: p.coresExtras!.map((x, k) => (k === i ? e.target.value : x)) })} /><button type="button" className="bm-botao limpo icone" aria-label={`Tirar a cor ${i + 4}`} onClick={() => por({ coresExtras: p.coresExtras!.filter((_, k) => k !== i) })}><Trash2 size={16} /></button></span></label>)}
            {(p.coresExtras?.length ?? 0) < 5 && <button type="button" className="bm-botao" onClick={() => por({ coresExtras: [...(p.coresExtras ?? []), '#3aa6a0'] })}><Plus size={16} aria-hidden="true" />Cor</button>}</div>}
          {!p.paletaLivre && cr < 4.5 && <div className="bm-aviso erro"><span>As cores clara e escura têm contraste de {num(cr)}:1. O mínimo indicado para texto é 4,5:1.</span></div>}
        </div>
        <div className="grupo"><h3>Letras</h3>
          <div className="letras-grade" role="radiogroup" aria-label="Letras"><button type="button" role="radio" aria-checked={!!p.fontesLivres} onClick={() => por({ fontesLivres: true })}><b className="livre-letra">O Claude escolhe</b><small>Letra que combina com o estilo</small></button>
            {GRUPOS_DE_FONTES.flatMap((g) => fontes.filter((f) => g.de.some((k) => f.v.startsWith(k + '+'))).map((f) => { const t = FONTES[f.v].titulo; return <button type="button" key={f.v} role="radio" aria-checked={!p.fontesLivres && p.fontes === f.v} onClick={() => por({ fontesLivres: false, fontes: f.v })}><b style={{ fontFamily: `"${t.familia}"`, fontWeight: t.peso, textTransform: t.caixaAlta ? 'uppercase' : undefined }}>Olha isso!</b><small>{f.r.split(' + ')[0]} · {g.r.toLowerCase()}</small></button>; }))}</div></div>
        <div className="bm-fila">{fonte ? <><span>Título em {fonte.name}</span><button type="button" className="bm-botao limpo" onClick={() => setFonte(null)}>Remover fonte</button></> : <SoltarArquivo aceita=".woff2,.woff,.ttf,.otf" rotulo="Enviar minha fonte" aoReceber={async (f) => { try { await new FontFace('teste', await f.arrayBuffer()).load(); setFonte(f); } catch { avisar('erro', 'O arquivo não abriu como fonte. Use TTF, OTF, WOFF ou WOFF2.'); } }} />}</div>
      </section>
      <section data-alvo="formato">
        <h2>Formato e duração</h2>
        {formatos().length > 1 ? <Escolha nome="Formato" valor={p.formato} itens={formatos()} mudar={(formato) => por({ formato })} /> : <p>{formatos()[0].r}</p>}
        <div className="grupo"><h3>Duração média</h3><div className="bm-fila"><Escolha nome="Duração" valor={p.duracaoMedia} itens={DURACOES.map((v) => ({ v, r: v < 120 ? `${v} s` : `${v / 60} min` }))} mudar={(duracaoMedia) => por({ duracaoMedia })} />
          <label className="livre">Outra, em segundos<input type="number" min={5} max={300} value={p.duracaoMedia} onChange={(e) => { const v = +e.target.value; if (v > 0) por({ duracaoMedia: Math.min(300, v) }); }} /></label></div>
          <p className="bm-fraco">Estimativa: cerca de {plural(cenas, 'cena', 'cenas')}{comImagem ? ` e de ${cenas * 2} a ${cenas * 3} imagens` : ', sem imagens'}. O número certo sai no roteiro.</p></div>
      </section>
      {comImagem && <section data-alvo="imagens">
        <h2>Imagens</h2>
        <Escolha nome="Imagens" valor={p.imagens} itens={[{ v: 'automatico', r: 'Automáticas, no meu ChatGPT' }, { v: 'manual', r: 'Eu mesmo envio' }]} mudar={(imagens) => por({ imagens })} />
        <div className="bm-aviso"><span><b>{p.imagens === 'automatico' ? 'Precisa do ChatGPT aberto no seu Chrome.' : 'Você gera as imagens e solta aqui.'}</b> {p.imagens === 'automatico' ? 'Os personagens, cenários e objetos são feitos lá, com a extensão Claude in Chrome. É a etapa mais demorada, e o plano gratuito tem limite de imagens. Se ele acabar, dá para continuar depois ou enviar as que faltam. Não tem ChatGPT? Escolha “Eu mesmo envio”.' : 'Depois que você aprovar o roteiro, o painel mostra o texto de cada imagem para copiar e um espaço para soltar o arquivo. Gere no programa que preferir. O vídeo só fica pronto com elas.'}</span>{p.imagens === 'automatico' && <a className="bm-botao" href="#/comecar/chatgpt">Como conectar</a>}</div>
      </section>}
      <section data-alvo="voz">
        <h2>Voz</h2>
        <Escolha nome="Voz" valor={p.voz.modo === 'elevenlabs' ? (claudeEscolhe ? 'claude' : 'pessoa') : p.voz.modo} itens={[{ v: 'claude', r: 'O Claude escolhe' }, { v: 'pessoa', r: 'Eu escolho agora' }, { v: 'gravacao', r: 'Minha gravação' }, { v: 'sem', r: 'Sem voz' }]} mudar={(v) => por({ voz: { ...p.voz, modo: v === 'claude' || v === 'pessoa' ? 'elevenlabs' : v, escolha: v === 'claude' ? 'claude' : 'pessoa' } })} />
        {claudeEscolhe && <p className="bm-fraco">Junto com o roteiro, o Claude indica uma voz para cada personagem. Você ouve e troca antes de aprovar. Nenhuma fala é gerada antes disso.</p>}
        {p.voz.modo === 'elevenlabs' && estado && !estado.chaveVoz && <><ChaveVoz tem={false} aoMudar={verEstado} /><a className="cc-liga" href="#/comecar/voz">Ver como criar a chave</a></>}
        {erroVozes && <div className="bm-aviso erro"><span>A lista de vozes não abriu: {erroVozes}</span></div>}
        {p.voz.modo !== 'sem' && !claudeEscolhe && <Elenco quem={p.voz.quem} mudar={(quem) => por({ voz: { ...p.voz, quem } })} vozes={p.voz.modo === 'elevenlabs' ? vozes : null} pedeVoz={p.voz.modo === 'elevenlabs'} />}
      </section>
      <section data-alvo="marca">
        <h2>Marca (opcional)</h2>
        <div className="dupla"><div className="bm-campo"><label htmlFor="arroba">Perfil</label><input id="arroba" type="text" maxLength={34} placeholder="@seuperfil" value={p.marca.arroba ?? ''} onChange={(e) => por({ marca: { ...p.marca, arroba: e.target.value || undefined } })} /></div>
          <div className="bm-campo"><label htmlFor="chamada">Chamada final</label><input id="chamada" type="text" maxLength={36} placeholder="Peça pelo link" value={p.marca.chamada ?? ''} onChange={(e) => por({ marca: { ...p.marca, chamada: e.target.value || undefined } })} /></div></div>
        <SoltarArquivo aceita="image/png,image/webp,image/svg+xml" rotulo={logo ? 'Trocar logo' : 'Enviar logo'} aoReceber={(f) => { if (!/\.(png|webp|svg)$/i.test(f.name)) return avisar('erro', 'Use um logo em PNG, WebP ou SVG.'); if (logo) URL.revokeObjectURL(logo.url); setLogo({ f, url: URL.createObjectURL(f) }); }}>{logo && <img className="logo-previa" src={logo.url} alt="Seu logo" />}</SoltarArquivo>
        {logo && <button type="button" className="bm-botao limpo" onClick={() => setLogo(null)}>Remover logo</button>}
      </section>
      <div className="bm-pedido" data-alvo="copiar"><span className="bm-fraco">{falta ? (semDescricao ? 'Descreva o que você divulga para continuar.' : 'Escreva o tema para continuar.') : 'O Claude escreve só o roteiro. Nada é gerado antes da sua aprovação.'}</span><button className="bm-botao acao" disabled={falta || indo}>Revisar e copiar</button></div>
    </form>
    <Guia nome="criacao" passos={GUIA} />
    <aside data-alvo="previa"><div className="previa-viva clipe" key={p.estilo}><Exemplo a={estiloDe(p.estilo)} /></div>{!(p.paletaLivre && p.fontesLivres) && <Letras p={p} />}<p className="bm-fraco legenda-previa">{p.formato !== '9:16' && `O exemplo é vertical. O seu vídeo sai em ${formatos().find((f) => f.v === p.formato)?.r.toLowerCase()}. `}{estiloDe(p.estilo).clipe ? 'Exemplo do estilo. O seu vídeo segue esta linguagem, com história, personagens, cores e letras próprios.' : 'Desenho do estilo, parado. O exemplo em movimento entra quando houver um à altura.'}</p></aside>
    {resumo && <Dialogo titulo="Confira antes de copiar" larga travado={indo} aoFechar={() => setResumo(false)}><dl className="ficha">{([
      ['Tema', p.tema.trim() || 'Roteiro próprio'], ['Objetivo', OBJETIVOS.find((o) => o.v === p.objetivo)!.r], ['Tipo de vídeo', p.combinacao ? COMBINACOES.find((c) => c.id === p.combinacao!.tipo)!.nome : 'Um estilo só'], ['Divulga', divulga?.descricao.trim() && `${TIPOS[divulga.tipo]}: ${divulga.descricao.trim()}`], ['Produto', mostraProduto && divulga?.descricao.trim() ? (aparencia === 'real' ? 'Real, igual às fotos' : 'Desenhado') : undefined], ['Imagens suas', enviadas.map((x) => `${PAPEIS[papeis.includes(x.papel) ? x.papel : 'outro']}${x.nota.trim() ? ` (${x.nota.trim()})` : ''}`).join(', ')], ['Animação', nomeDoEstilo(p.estilo)], ['Desenho', nomeDoDesenho(p.desenho)], ['Letras', fonte?.name ?? (p.fontesLivres ? 'O Claude escolhe' : fontes.find((f) => f.v === p.fontes)?.r)],
      ['Formato', `${formatos().find((f) => f.v === p.formato)?.r ?? p.formato}, ${p.duracaoMedia} s`], ['Previsão', `Cerca de ${plural(cenas, 'cena', 'cenas')}${comImagem ? ` e de ${cenas * 2} a ${cenas * 3} imagens` : ''}`], ['Imagens', !comImagem ? 'Nenhuma' : p.imagens === 'automatico' ? 'Automáticas, no seu ChatGPT' : 'Você envia'],
      ['Voz', p.voz.modo === 'sem' ? 'Sem voz' : p.voz.modo === 'gravacao' ? 'Sua gravação' : claudeEscolhe ? 'O Claude escolhe, e você ouve antes de aprovar' : p.voz.quem.map((q) => `${q.nome}: ${vozes?.find((v) => v.id === q.voz)?.nome ?? q.voz ?? 'voz a escolher'}`).join(', ')], ['Referências', p.referencias?.map((r) => r.nome).join(', ')], ['Marca', [p.marca.arroba, p.marca.chamada, logo && 'com logo'].filter(Boolean).join(', ')],
    ] as [string, string | undefined][]).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}<div><dt>Cores</dt><dd>{p.paletaLivre ? 'Livres, o Claude escolhe' : <Amostra p={p.paleta} />}</dd></div></dl>
      <div className="bm-fila"><button className="bm-botao acao" disabled={indo} onClick={enviar}>{indo ? 'Criando a pasta…' : 'Copiar pedido'}</button><button className="bm-botao limpo" disabled={indo} onClick={() => setResumo(false)}>Voltar e mudar</button></div></Dialogo>}
    {pronto && <TextoCopiado texto={textoCriar(pronto, nomesDoPedido(pronto))} passo="Cole na conversa do Claude Code, aberto na pasta do Beemotion. O roteiro aparece aqui quando ficar pronto." aoFechar={() => ir(paraVideo(pronto.id, 'pedido'))} />}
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

/** Cores e letras escolhidas, onde a prévia é o clipe do estilo e não muda com elas. */
function Letras({ p }: { p: Pedido }) { const f = FONTES[p.fontes]; return <div className="letras-previa" style={{ background: p.paleta.papel, color: p.paleta.tinta }}><span style={{ fontFamily: `"${f.titulo.familia}"`, fontWeight: f.titulo.peso, textTransform: f.titulo.caixaAlta ? 'uppercase' : undefined }}>Suas letras, <b style={{ color: p.paleta.destaque, fontWeight: 'inherit' }}>suas cores</b></span></div>; }
