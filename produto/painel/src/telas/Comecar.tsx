// Primeiros passos: abre sozinho na primeira vez e fica no menu "Como começar". Cada conexão tem o seu passo a passo.
import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Copy, ExternalLink, Folder, Monitor } from 'lucide-react';
import { api } from '../api';
import type { Estado } from '../tipos';
import { ir, paraPasso, PASSOS_DE_INICIO, type PassoDeInicio } from '../rota';
import { avisar, copiar, Escolha, falhou, Situacao } from '../comum/pecas';
import { textoConexoes } from '../comum/pedidos';
import { rascunho } from '../comum/util';
import { Caminho } from './Caminho';
import { ChaveVoz } from './Inicio';

const NOMES: Record<PassoDeInicio, string> = { inicio: 'Como funciona', claude: 'Claude Code', chatgpt: 'ChatGPT no Chrome', voz: 'ElevenLabs', video: 'Primeiro vídeo' };
const LIGA = { claude: 'https://claude.ai/download', extensao: 'https://chromewebstore.google.com/detail/claude/fcoeoabgfenejglbffodgkkbkcdhcgfn', chatgpt: 'https://chatgpt.com', eleven: 'https://elevenlabs.io/app/developers/api-keys' };
type Saida = 'automatico' | 'manual';
const guardado = () => rascunho.ler<{ imagens?: Saida }>('criacao', {});

const Fora = ({ href, children }: { href: string; children: ReactNode }) => <a className="bm-botao" href={href} target="_blank" rel="noreferrer">{children}<ExternalLink size={16} aria-hidden="true" /></a>;
const Copiar = ({ texto, children }: { texto: string; children: ReactNode }) => <button type="button" className="bm-botao" onClick={async () => { const ok = await copiar(texto); avisar(ok ? 'sucesso' : 'erro', ok ? 'Copiado.' : 'O navegador bloqueou a cópia. Selecione o texto e copie à mão.'); }}><Copy size={16} aria-hidden="true" />{children}</button>;
const Passo = ({ t, children }: { t: string; children?: ReactNode }) => <li><h3>{t}</h3>{children}</li>;

export function Comecar({ passo }: { passo: PassoDeInicio }) {
  const [estado, setEstado] = useState<Estado | null>(null), [imagens, setImagens] = useState<Saida>(() => guardado().imagens ?? 'automatico');
  const carregar = () => api.estado().then(setEstado, falhou('Não foi possível ver as conexões'));
  // enquanto esta tela está aberta, o que o Claude confere aparece sozinho
  useEffect(() => { rascunho.gravar('comecou', true); carregar(); const i = setInterval(() => api.estado().then(setEstado, () => {}), 3000); return () => clearInterval(i); }, []);
  useEffect(() => { scrollTo(0, 0); }, [passo]);
  const escolher = (v: Saida) => { setImagens(v); rascunho.gravar('criacao', { ...guardado(), imagens: v }); };
  const c = estado?.conexoes, claude = c?.claude === 'ok', chrome = c?.chrome === 'ok', chatgpt = c?.chatgpt === 'ok', voz = !!estado?.chaveVoz;
  const sinal: Partial<Record<PassoDeInicio, { s: 'pronta' | 'pendente' | 'problema'; r: string }>> = {
    claude: claude ? { s: 'pronta', r: 'Conectado' } : { s: 'pendente', r: 'Falta conectar' },
    chatgpt: imagens === 'manual' ? { s: 'pronta', r: 'Você envia' } : chrome && chatgpt ? { s: 'pronta', r: 'Conectado' } : c?.chrome === 'falta' || c?.chatgpt === 'falta' ? { s: 'problema', r: 'Precisa de atenção' } : { s: 'pendente', r: 'Falta conectar' },
    voz: voz ? { s: 'pronta', r: 'Chave guardada' } : { s: 'pendente', r: 'Opcional' },
  };
  const n = PASSOS_DE_INICIO.indexOf(passo), antes = PASSOS_DE_INICIO[n - 1], depois = PASSOS_DE_INICIO[n + 1], pasta = estado?.pasta ?? '';

  return <main className="pagina comecar">
    <nav className="cc-lista" aria-label="Primeiros passos"><h1>Como começar</h1><ol>{PASSOS_DE_INICIO.map((p, i) => <li key={p}><a href={paraPasso(p)} aria-current={p === passo ? 'step' : undefined}><i aria-hidden="true">{i + 1}</i><span><b>{NOMES[p]}</b>{sinal[p] && <Situacao s={sinal[p]!.s}>{sinal[p]!.r}</Situacao>}</span></a></li>)}</ol></nav>
    <section className="cc-passo" aria-labelledby="cc-t">
      {passo === 'inicio' && <>
        <h2 id="cc-t">Você pede, o Claude cria, você aprova</h2>
        <p className="cc-abre">O Beemotion trabalha junto com o Claude Code. Aqui você escolhe, aprova e ajusta. Lá, o Claude escreve e monta o vídeo.</p>
        <Caminho />
        <h3>O que você precisa ter</h3>
        <ul className="cc-tem"><li><b>Aplicativo do Claude, com plano pago</b><span>É quem cria os vídeos. Obrigatório.</span></li><li><b>ChatGPT no Google Chrome</b><span>Faz os personagens, cenários e objetos. O plano gratuito tem limite de imagens. Sem ChatGPT, você mesmo envia as imagens.</span></li><li><b>ElevenLabs, com plano pago</b><span>Faz a narração, os efeitos e a música. Opcional: dá para gravar a sua voz ou fazer vídeo sem voz.</span></li></ul>
      </>}

      {passo === 'claude' && <>
        <h2 id="cc-t">Conectar o Claude Code</h2>
        <p className="cc-abre">O Claude precisa abrir a pasta do Beemotion no seu computador. É nela que ficam os vídeos e as instruções dele.</p>
        <ol className="cc-faz">
          <Passo t="Instale o aplicativo do Claude e entre na sua conta"><p>Já tem? Vá para o próximo. O aplicativo precisa de um plano pago.</p><Fora href={LIGA.claude}>Baixar o Claude</Fora></Passo>
          <Passo t="Abra a aba Code"><p>Fica no topo da barra lateral. Se as abas mostrarem só desenhos, passe o mouse em cima para ver o nome.</p></Passo>
          <Passo t="Escolha Local e a pasta Beemotion"><p>Os dois botões ficam na linha junto da caixa de mensagem. No primeiro, escolha <b>Local</b>. No segundo, clique em <b>Open folder…</b> e selecione esta pasta:</p>
            <div className="cc-pasta"><Folder size={18} aria-hidden="true" /><code>{pasta || 'Procurando a pasta…'}</code>{pasta && <Copiar texto={pasta}>Copiar caminho</Copiar>}</div>
            <p className="bm-fraco">Na janela do Windows, cole o caminho na barra de endereço e tecle Enter.</p>
            <figure className="cc-figura" aria-hidden="true"><div className="cc-caixa">Escreva para o Claude…</div><div className="cc-linha"><span className="certo"><Monitor size={14} />Local</span><span className="certo"><Folder size={14} />Beemotion</span></div><figcaption>Desenho ilustrativo. Antes de enviar, confira estes dois nomes.</figcaption></figure></Passo>
          <Passo t="Envie esta mensagem para testar"><p>Cole na conversa e envie. Se o Claude perguntar se você confia na pasta ou se pode rodar o Beemotion, confirme.</p><Teste /></Passo>
        </ol>
        <Resultado ok={claude} sim="O Claude abriu a pasta certa e já falou com o Beemotion." nao="Esperando o primeiro sinal do Claude. Esta tela muda sozinha." ajuda={<><li>Confira se aparece <b>Local</b> e não <b>Cloud</b>. Na nuvem, o Claude não enxerga o seu computador.</li><li>Confira se a pasta escolhida é a do caminho acima, e não uma de dentro dela.</li><li>Abra uma conversa nova depois de trocar a pasta.</li></>} />
      </>}

      {passo === 'chatgpt' && <>
        <h2 id="cc-t">Conectar o ChatGPT</h2>
        <p className="cc-abre">Os personagens, cenários e objetos dos vídeos são feitos no ChatGPT. Escolha quem vai pedir as imagens.</p>
        <Escolha nome="Quem pede as imagens" valor={imagens} itens={[{ v: 'automatico', r: 'O Claude, no meu ChatGPT' }, { v: 'manual', r: 'Eu mesmo envio' }]} mudar={escolher} />
        {imagens === 'manual' ? <ol className="cc-faz">
          <Passo t="Aprove o roteiro do vídeo"><p>O Claude escreve o texto de cada imagem.</p></Passo>
          <Passo t="Abra a etapa Imagens e copie cada texto"><p>Cole no ChatGPT ou no programa de imagem que você usa.</p></Passo>
          <Passo t="Solte cada arquivo no lugar dele"><p>Peça fundo transparente quando o texto pedir. O vídeo só fica pronto com todas as imagens.</p></Passo>
        </ol> : <>
          <ol className="cc-faz">
            <Passo t="Instale a extensão do Claude no Google Chrome"><p>Clique em <b>Usar no Chrome</b> e entre com a mesma conta do aplicativo do Claude.</p><Fora href={LIGA.extensao}>Abrir a página da extensão</Fora><p className="bm-fraco">Se a página abrir em outro navegador, copie o endereço e cole no Chrome.</p></Passo>
            <Passo t="Ligue o Claude in Chrome no aplicativo do Claude"><p>Em <b>Settings</b>, abra <b>Connectors</b>, procure <b>Claude in Chrome</b> e ligue. Depois, feche e abra o Chrome uma vez.</p></Passo>
            <Passo t="Entre no ChatGPT, no mesmo Chrome"><p>Use a sua conta e deixe o Chrome aberto enquanto o Claude trabalha. Quem digita a senha é sempre você.</p><Fora href={LIGA.chatgpt}>Abrir o ChatGPT</Fora></Passo>
            <Passo t="Envie esta mensagem para testar"><p>Cole na conversa do Claude Code que está na pasta Beemotion. Ele abre o ChatGPT, confere e não gera nenhuma imagem. Se o Chrome pedir permissão para o site, autorize.</p><Teste /></Passo>
          </ol>
          <Resultado ok={chrome && chatgpt} sim="O Claude abriu o seu ChatGPT pelo Chrome." nao={c?.chrome === 'falta' ? 'O Claude não encontrou o Chrome com a extensão.' : c?.chatgpt === 'falta' ? 'O Chrome respondeu, mas o ChatGPT não está com a conta aberta.' : 'Esperando o teste do Claude. Esta tela muda sozinha.'} ajuda={<><li>O Chrome está aberto e a extensão está ligada em <b>chrome://extensions</b>?</li><li>A extensão e o aplicativo do Claude usam a mesma conta?</li><li>Feche o Chrome e o aplicativo do Claude, abra os dois e teste em uma conversa nova.</li><li>Não funcionou? Escolha <b>Eu mesmo envio</b> acima. O vídeo sai do mesmo jeito.</li></>} />
        </>}
      </>}

      {passo === 'voz' && <>
        <h2 id="cc-t">Conectar o ElevenLabs</h2>
        <p className="cc-abre">Opcional. Com ele, o Claude cria narração, música e efeitos próprios para cada vídeo, sem depender dos sons prontos do Beemotion. Cada geração gasta créditos da sua conta, e o gasto previsto aparece antes de você aprovar o roteiro.</p>
        <ol className="cc-faz">
          <Passo t="Entre na sua conta do ElevenLabs"><p>Não tem conta? Crie uma no site e escolha um plano pago. O plano gratuito tem poucos créditos e não inclui uso comercial.</p></Passo>
          <Passo t="Abra a página de chaves"><p>O botão leva direto. Pelo menu do site: <b>MCP and API</b>, na barra lateral, e a aba <b>API Keys</b>.</p><Fora href={LIGA.eleven}>Abrir a página de chaves</Fora></Passo>
          <Passo t="Crie uma chave"><p>Clique em <b>Create Key</b> e dê o nome Beemotion. Em <b>Restrict Key</b>, marque <b>Access</b> nestes cinco:</p>
            <ul><li>Texto para fala (<b>Text to Speech</b>)</li><li>Efeitos sonoros (<b>Sound Effects</b>)</li><li>Música (<b>Music</b>)</li><li>Vozes, para leitura (<b>Voices</b>)</li><li>Conta, para leitura (<b>User</b>)</li></ul>
            <p className="bm-fraco">Em <b>Expire After</b>, deixe <b>Never</b>, ou a chave para de funcionar no fim do prazo. Você pode definir um limite de créditos para esta chave.</p></Passo>
          <Passo t="Copie a chave assim que ela aparecer"><p>Trate como uma senha: ela dá acesso aos seus créditos.</p></Passo>
          <Passo t="Cole aqui e guarde"><p>Só aqui. Nunca cole a chave na conversa do Claude nem mande para ninguém.</p>{estado && <div className="cc-chave"><ChaveVoz tem={voz} aoMudar={carregar} /></div>}</Passo>
        </ol>
      </>}

      {passo === 'video' && <>
        <h2 id="cc-t">Fazer o primeiro vídeo</h2>
        <p className="cc-abre">Comece por um curto, de 15 segundos, para conhecer o caminho.</p>
        <ol className="cc-faz">
          <Passo t="Escreva o tema e escolha o estilo"><p>Em <b>Criar</b>. Diga sobre o que é e para quem é. Se divulga um produto, descreva e envie fotos.</p></Passo>
          <Passo t="Copie o pedido e cole no Claude Code"><p>Clique em <b>Revisar e copiar</b> e em <b>Copiar pedido</b>. Na conversa que está na pasta Beemotion, tecle Ctrl+V e envie. É a única vez que você cola para criar o vídeo.</p></Passo>
          <Passo t="Aprove o roteiro aqui"><p>Ele aparece nesta janela. Aprove ou peça mudanças, e o Claude continua sozinho. Se aparecer o aviso de que ele parou de esperar, escreva <b>continuar</b> na conversa.</p></Passo>
          <Passo t="Espere as imagens e a montagem"><p>As imagens são a etapa mais demorada. Deixe o Beemotion, o Claude e o Chrome abertos.</p></Passo>
          <Passo t="Ajuste e baixe"><p>Mude textos, tempos, cores e sons no editor. O resto, peça ao Claude. Depois, clique em <b>Aprovado, baixar vídeo</b>.</p></Passo>
        </ol>
        {!claude && estado && <div className="bm-aviso"><span>O Claude Code ainda não está conectado. Sem ele, o vídeo não começa.</span><a className="bm-botao" href={paraPasso('claude')}>Conectar</a></div>}
      </>}

      <footer className="cc-pe">{antes && <a className="bm-botao" href={paraPasso(antes)}><ArrowLeft size={18} aria-hidden="true" />{NOMES[antes]}</a>}{depois ? <><a className="bm-botao limpo" href="#/">{passo === 'inicio' ? 'Ver depois' : 'Fechar'}</a><a className="bm-botao acao" href={paraPasso(depois)}>{passo === 'inicio' ? 'Começar' : `Próximo: ${NOMES[depois]}`}<ArrowRight size={18} aria-hidden="true" /></a></> : <button className="bm-botao acao" onClick={() => ir('#/novo')}>Criar o primeiro vídeo<ArrowRight size={18} aria-hidden="true" /></button>}</footer>
      {passo === 'inicio' && <p className="bm-fraco">Este passo a passo fica no menu, em Como começar.</p>}
    </section>
  </main>;
}

function Teste() { return <div className="cc-teste"><code>{textoConexoes}</code><Copiar texto={textoConexoes}>Copiar mensagem</Copiar></div>; }
function Resultado({ ok, sim, nao, ajuda }: { ok: boolean; sim: string; nao: string; ajuda: ReactNode }) {
  return <div className={`cc-resultado ${ok ? 'ok' : ''}`}><p role="status"><Situacao s={ok ? 'pronta' : 'andamento'}>{ok ? 'Conectado' : 'Ainda não'}</Situacao><span>{ok ? sim : nao}</span></p>{!ok && <details><summary>Não funcionou?</summary><ul>{ajuda}</ul></details>}</div>;
}
