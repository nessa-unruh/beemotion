# Contratos entre as partes do Beemotion

Versão 1, 26/12/2026. Dona do arquivo: frente do motor. Quem precisar de mudança avisa a frente do motor antes de divergir. Mudanças ficam registradas no fim.

Base: seções 5, 6 e 7 da especificação e o código de `etapa-1/`.

## 1. Quem cuida de quê

| Pasta | Frente | Entrega |
|---|---|---|
| `motor/` | Motor e integração | Desenho, som, estilos, exportação, montagem da receita, lista de controles |
| `painel/` | Telas | Todas as telas em React, compiladas em `painel/dist/` |
| `app/` | Aplicativo | Servidor local, atalho e Node portátil do Windows, instruções do Claude, ferramentas de voz e imagem |
| `backend/` | Back-end | Conta, licença, créditos, atualização. Não é exigido para o estúdio abrir nesta fase |
| `landing/` | Landing page | Site |

Regras: `/mnt/project-files` é rede. Compile no disco local e copie o código-fonte e o `dist/`, sem `node_modules`. Nenhuma frente grava na pasta da outra. Dependências com versão fixa e registradas em `licencas.json` da própria pasta. Nada de GPL ou AGPL.

## 2. Pasta do vídeo

`videos/AAAA-MM-DD-nome/`. Todos os caminhos dentro dos JSON são relativos a esta pasta, com `/`.

| Arquivo | Quem escreve | Conteúdo |
|---|---|---|
| `pedido.json` | Painel | Escolhas da criação |
| `roteiro.json` | Claude | Cenas, falas e textos |
| `aprovacao.json` | Painel | `{ versaoRoteiro, aprovado, em }` |
| `mudancas.json` | Painel | `{ versaoRoteiro, texto, em }`. Entre aprovação e mudança da mesma versão, vale a mais recente |
| `imagens.json` | Claude | Prompt de cada imagem |
| `imagens/<cena>.png` | Claude ou painel (envio manual) | PNG, JPG ou WebP. Situação = arquivo existe ou não |
| `audio/<cena>.mp3` + `audio/<cena>.json` | Ferramenta de voz ou painel (gravação) | Áudio e tempos das palavras |
| `video.json` | Claude, partindo de `montarReceita` | Receita |
| `ajustes.json` | **Só o painel** | Edições da pessoa, aplicadas sobre a receita |
| `notas.json` | Painel; o Claude só muda `situacao` | Notas no quadro |
| `status.json` | Claude | Andamento |
| `revisao.json`, `revisao/*.jpg` | Claude; painel gera os quadros | Revisão |
| `saida/*.mp4` | Painel | Vídeo final |

Uma nova `video.json` nunca apaga `ajustes.json`. Ajuste que aponta para cena inexistente é ignorado, não gera erro.

```ts
type Estilo = 'poster-editorial' | 'tipografia-animada' | 'colagem-grafica'   // prontos; a lista completa é TODOS_OS_ESTILOS, do motor
type Desenho = string   // id de DESENHOS, do motor, ou 'texto-formas' (vídeo sem imagem)
type Formato = '9:16'            // outros só depois de aparecerem em FORMATOS, exportado pelo motor

pedido.json  { versao: 1, id, titulo, tema, roteiroProprio?: string,
  objetivo: 'vender'|'ensinar'|'divulgar'|'contar', estilo: Estilo, desenho: Desenho,
  opcoes?: { [idDaOpcao]: idDoValor }, opcoesDesenho?: { [idDoAjuste]: idDoValor },   // ausente = padrão do estilo
  paleta: { papel, tinta, destaque }, fontes: string /* chave de FONTES */, formato: Formato, duracaoMedia: number,
  imagens: 'automatico'|'manual', voz: { modo: 'elevenlabs'|'gravacao'|'sem', quem: Quem[] },
  marca: { arroba?: string, chamada?: string }, criadoEm }
type Quem = { id: 'narrador'|string, nome: string, voz?: string /* id no ElevenLabs */ }

roteiro.json { versao: 1, revisao: number, titulo, cenas: [{
  id: 'c1', fala: string, quem: 'narrador', linha: string /* até 48 */, destaque: string /* até 36 */,
  etiqueta?: string /* até 34 */, imagem: string | null /* descrição para a pessoa */,
  movimento: string /* descrição curta */, duracaoPrevista: number }] }

imagens.json { versao: 1, itens: [{ cena: 'c1', arquivo: 'imagens/c1.png', prompt, refazer?: boolean }] }

audio/c1.json { arquivo: 'audio/c1.mp3', duracao: number, texto: string, exato: boolean,
  palavras: [{ texto, de, ate }] }          // segundos, a partir do início do áudio. exato=false quando estimado

notas.json { versao: 1, notas: [{ id, cena, t, x, y, alvo?: 'imagem'|'texto', texto, situacao: 'aberta'|'resolvida' }], livre: string }
             // t: segundos a partir do início da cena; x, y: pixels da receita (1080 x 1920)

status.json { seq, etapa, rotulo, alvo?, estado: 'em_andamento'|'concluida'|'erro', feito?, total?, em }

revisao.json { rodada: 1|2, itens: [{ cena, t, problema, correcao, situacao: 'corrigido'|'pendente' }] }
```

## 3. Receita (`video.json`), versão 2

O formato exato e os limites estão em `motor/src/nucleo/receita.ts` (Zod). Resumo:

```ts
{ versao: 2, titulo, semente, formato: { tipo: '9:16', largura: 1080, altura: 1920, fps: 30 },
  estilo: { animacao: Estilo, desenho: Desenho, base: Desenho /* em que as imagens foram geradas */, opcoes, ponto, bordas, sombra, grao: 0..1 }, paleta: { papel, tinta, destaque }, fontes: string,
  audio: { bpm, trilha: 0..1.2, efeitos: 0..1.2, voz: 0..1.2 },
  cenas: [{ id, duracao: 1..20, fundo: 'papel'|'tinta'|'destaque', etiqueta, fantasma,
    texto: { linha, destaque, x, y, tamanho, alturaMax },
    imagem: { arquivo: 'imagens/c1.png', x, y, escala, rotacao, tratamento: Tratamento /* efeito do motor */, ponto, contorno, fundoVerde } | null,
    forma: { tipo, cor, tamanho, dx, dy }, particulas,
    movimento: { entrada, intensidade, velocidade, atraso, curva }, camera: { tipo, intensidade },
    transicao: { tipo, duracao } /* como ESTA cena entra */, efeito,
    voz: { arquivo, duracao, inicio, palavras: [{ texto, de, ate }] } | null,
    fala, quem }] }
```

**Itens livres e campos novos (parte 1 do editor).** Tudo é opcional no arquivo: `Receita.parse` e `aplicarAjustes` completam os padrões, e vídeo antigo continua abrindo. Passe sempre a receita por um dos dois antes de entregar ao motor.

```ts
paleta.extras: ['#hex', ...]                       // até 3. Cor = 'papel'|'tinta'|'destaque'|'extra1'|'extra2'|'extra3'|'#hex'
fontesProprias: { titulo, texto }                  // 'fontes/x.woff2' ou null
audio: { ..., arquivo: 'musica/x.mp3'|null, arquivoInicio }   // no lugar da trilha pronta
cena.fundo, cena.forma.cor: Cor
cena.texto: { ..., largura, modo: 'padrao'|'palavra'|'bloco'|'gigante'|'legenda', fonte: par|arquivo|null, cor, corDestaque: 'auto'|Cor }
cena.imagem.recorte: { topo, base, esq, dir }      // 0 a 0,45
cena.movimento: { ..., direcao, bezier }           // curva 'livre' usa bezier [x1,y1,x2,y2]
cena.partes: { texto, imagem, forma, etiqueta }    // cada: { opacidade, rotacao, inicio, fim, oculto, travado, enfase, saida }
cena.ordem: string[]                               // do fundo para a frente: 'forma', 'imagem', 'texto', 'etiqueta' e ids de itens
cena.sons: [{ id, tipo, t, volume }], cena.sonsAuto: boolean
cena.itens: [{ id, tipo: 'texto'|'imagem'|'forma', nome, x, y /* centro */, escala, rotacao, opacidade, profundidade, oculto, travado,
  cor, largura, altura, texto, modo: 'letra'|'palavra'|'bloco'|'gigante'|'legenda', papel, fonte, tamanho, alinhar, fundo: 'auto'|'nenhum'|Cor, atraso,
  arquivo, tratamento, ponto, contorno, fundoVerde, recorte, forma, inicio, fim, entrada, enfase, saida, som: 'auto'|'nenhum'|efeito }]
entrada, saida: { tipo, direcao, duracao, intensidade, curva, bezier }    enfase: { tipo, intensidade, velocidade }
```

`inicio: null` é automático; `fim: null` vai até o fim da cena. Legenda sem texto próprio usa a fala, no tempo da voz.

Em `ajustes.json`: `itens: { c1: { novos: Item[], removidos: string[] } }`; edições em `valores`, como `cenas.c1.itens.t1.x`; `cenas` aceita `{ id, nova: true }`. Listas se gravam inteiras: `paleta.extras`, `ordem`, `sons`, `voz.palavras`.

Núcleo: `criarItem`, `cenaVazia`, `camadas(cena)`, `corDe(paleta, cor)`, `MODELOS_DE_CENA`, `aplicarModelo(receita, cena, modelo): { valores, novos }`, `CONTROLES_DO_ITEM` (com `tipos`, `campo` relativo ao item), `controlesDaParte(parte)`, `curvaDe({ curva, bezier })`, `eventos(receita)`. Tipos novos de controle: `corRef` (`auto`, `nenhum`), `curva`, `fonte`, `liga`, `tempo` (aceita null). Motor: `caixas(t)` traz `visivel` e `alvo` pode ser id de item; `exportar(r, rec, { fps: 60 })`.

**Estilos em três níveis.** Cada animação é um arquivo em `motor/src/estilos/` com desenhos indicados, opções e `efeito` (`imediato`, `novas-imagens`, `novo-roteiro`, `claude`). O painel monta a tela a partir desse arquivo; estilo com `pronto: false` aparece como próximo e não pode ser escolhido. Item criado pelo estilo tem id começando com `e-`.

Troca no editor grava em `valores`: `estilo.animacao`, `estilo.desenho`, `estilo.ponto`, `estilo.base` e `estilo.opcoes.<id>`. `aplicarAjustes` aplica esses caminhos primeiro e as edições da pessoa por cima. Nomes antigos (`colagem-papel`, `foto-grao`, `original`) continuam aceitos na leitura.

`ajustes.json`:

```ts
{ versao: 1,
  valores: { 'cenas.c1.camera.tipo': 'tremor', 'paleta.destaque': '#1F6FEB' },  // caminho -> valor
  cenas?: [{ id: 'c2' }, { id: 'c1' }, { id: 'c1-b', copiaDe: 'c1' }] }           // ordem; ausente da lista = removida
```

Cena que surgir depois em `video.json` e não estiver em `cenas` nem em `conhecidas` entra logo após a anterior dela. Para isso, o painel grava também `conhecidas: string[]`, com os ids que existiam quando a pessoa mudou a ordem.

## 4. Motor

Dois pacotes ESM em `motor/dist/`, com tipos `.d.ts`. O painel deve usar um alias do Vite apontando para a cópia local deles.

**`nucleo.js`**: sem DOM, funciona no Node e no navegador.

```ts
Receita                                     // esquema Zod
aplicarAjustes(receita, ajustes): Receita   // valida limites
montarReceita({ pedido, roteiro, vozes, imagens }): Receita   // vozes: Record<cena, audio json>; imagens: string[] existentes
validarReceita(receita): { grave: boolean, cena?: string, problema: string }[]   // leitura, contraste, voz que não cabe
preverRoteiro(roteiro, pedido?): { porCena: Record<string, number>, segundos: number, cenas: number, imagens: number, caracteres: number }
linhaDoTempo(receita), LIMITES, OPCOES, ESTILOS, FONTES, FORMATOS, PALETAS
CONTROLES_DA_CENA, CONTROLES_DO_VIDEO       // lista única de controles; o painel desenha a tela a partir dela
```

**`motor.js`**: navegador. Reexporta o núcleo.

```ts
await carregarFontes()
const rec = await carregarRecursos(receita, (caminho) => url)      // imagens e vozes; ausente vira espaço marcado, sem erro
const motor = await Motor.criar(canvas, escala, rec)               // 0.5 na prévia; reduza se travar
motor.definirReceita(receita)                                      // chamar a cada mudança; refaz só o que mudou
motor.definirRecursos(rec)                                         // depois de trocar imagem ou voz
motor.desenhar(t); motor.tl.total; motor.tl.itens[i].inicio
motor.definirImagem('imagens/c1.png', bitmap | null)               // troca uma imagem sem recriar o motor
motor.caixas(t): { alvo: 'linha'|'destaque'|'etiqueta'|'imagem'|'forma', cena, x, y, largura, altura, rotacao }[]
  // posição de repouso, px da receita, x e y no centro, da frente para o fundo
motor.destruir()

const tocador = new Tocador(motor, { aoQuadro(t), aoParar(t), aoSom() })     // o relógio é o do som
await tocador.tocar(de?, ate?); tocador.parar(); tocador.atualizar()   // atualizar depois de mudar receita ou recursos; o som é refeito em segundo plano
tocador.picos(n): Float32Array                                     // forma de onda; vazia até o primeiro aoSom
motor.temFundoVerde(arquivo): boolean                              // esconda o controle fundoVerde quando for false

const { blob, rel } = await exportar(receita, rec, { aviso(p), sinal })
const conf = await conferir(blob, receita, rec)
```

Cada item das listas de controles:

```ts
{ id, grupo, rotulo, campo: 'camera.tipo', tipo: 'faixa'|'opcoes'|'texto'|'cor',
  lim?, passo?, un?, ops?, nomes?, max?, visivel?(cena, receita, indice), soCena?, rever?: 'entrada'|'cena' }
```

Caminho do ajuste: `cenas.<id>.<campo>` nos da cena, `<campo>` nos do vídeo. `rever` indica o trecho a tocar depois da mudança. Arrastar no palco grava `imagem.x|y|escala|rotacao`; `linha` e `destaque` se movem juntos e gravam `texto.x|y|tamanho`; `forma` grava `forma.dx|dy|tamanho`; `etiqueta` não se move. Um arraste inteiro é um único desfazer.

O painel de `etapa-1/codigo/src/painel/` já faz controles, desfazer, linha do tempo e exportação, e pode ser usado como referência de comportamento. Ele importa o motor antigo.

## 5. Servidor local

Dono: `app/`. Só `127.0.0.1`, código de sessão em cada chamada (`x-sessao`, ou `?s=` em mídia e eventos), conferência de `Host` e `Origin`, acesso só à pasta do projeto. O painel é servido em `/`, com o código em `?s=` na abertura.

| Chamada | Efeito |
|---|---|
| `GET /api/estado` | `{ versao, pasta, node, chaveVoz: boolean, claude: { visto?: data } }` |
| `GET /api/videos` | Lista com `id`, `titulo`, `etapa`, `alteradoEm` |
| `POST /api/videos` | Cria a pasta e grava `pedido.json`. Corpo: pedido sem `id`. Devolve `{ id }` |
| `GET /api/videos/:id` | Todos os JSON existentes da pasta em um objeto, mais `imagens: string[]`, `vozes: Record<cena, json>`, `saidas: string[]` |
| `GET /api/videos/:id/arquivo/<caminho>` | Arquivo, com suporte a `Range` |
| `PUT /api/videos/:id/arquivo/<caminho>` | Grava. O painel só pode gravar os arquivos dele, de forma atômica |
| `GET /api/eventos` | SSE. `{ video, caminho }` a cada mudança em disco |
| `POST /api/voz/chave` | Grava `~/.beemotion/.env`, fora da pasta do estúdio. Nunca devolve a chave |
| `GET /api/videos/:id/espera?ate=` | Presença do comando `esperar`. `POST` com `entregue` ou `venceu` encerra. Queda da ligação sem desfecho vira `caiu` |
| `GET /api/voz/vozes` | Vozes da conta, com nome, idioma, rótulos e amostra |
| `POST /api/videos/:id/voz` | `{ cenas?: string[] }`. Gera só fala nova ou alterada |
| `POST /api/videos/:id/montar` | Executa `montarReceita` e grava `video.json`, se ainda não existir ou com `{ refazer: true }` |

**Quadros para a revisão:** o Claude cria `revisao/pedido.json` com `{ tempos: number[] }`. O painel aberto recebe o evento, desenha e grava `revisao/<n>.jpg`.

## 6. Textos copiados para o Claude

Comando `/estudio`, com o texto legível da seção 7. Primeira linha: `/estudio criar`, `/estudio mudancas`, `/estudio aprovado` ou `/estudio ajustar`. Segunda: `Vídeo: <id>`. Depois, uma linha por item, agrupado por cena.

## 7. Conferido em 26/12/2026 na documentação oficial

- ElevenLabs: `POST /v1/text-to-speech/:voice_id/with-timestamps`, cabeçalho `xi-api-key`. Resposta com `audio_base64` e `alignment.characters`, `character_start_times_seconds`, `character_end_times_seconds`. `previous_text` e `next_text` dão continuidade entre falas. Modelos: `eleven_multilingual_v2` é o único em que a página cita português do Brasil; `eleven_v4` é o de maior qualidade e cita só português. Comparar os dois.
- Claude Code: comando em `.claude/skills/estudio/SKILL.md`, agentes em `.claude/agents/*.md` com `name` e `description`. Agentes leem o `CLAUDE.md` da pasta.
- Node: a versão LTS mais nova é a 26.15.1.

## 8. Situação

| Parte | Situação |
|---|---|
| `etapa-1/` | Pronta. Aguarda teste da Vanessa no celular e no Windows |
| `motor/dist` v2 | Pronto: três estilos, narração, trilhas, exportação. Incluir `motor.css` |
| Outras frentes | A frente do motor não começou nenhum código de painel novo, aplicativo, back-end ou landing page |

## Combinação com produto e peças novas (27/12/2026) [DECIDIDO]

**Um estilo por vídeo.** `pedido.estilo` vale do começo ao fim. O motor ainda sabe vestir uma cena com outro estilo (`cena.estilo` na receita), mas nada no painel nem nas instruções usa isso, `montarReceita` ignora `estilo` vindo do roteiro e `conferir` acusa erro.

| Onde | Campo | Dono |
|---|---|---|
| `pedido.json` | `combinacao?: { tipo: 'animacao-produto'\|'mascote-produto', produto: descrição livre, fotos: string[] }`. Fotos em `anexos/`; pedidos antigos usam `produto/foto-N` | painel |
| `pedido.json` | `promovido?: { tipo: 'produto'\|'digital'\|'servico'\|'outro', descricao, aparencia?: 'real'\|'desenhado' }`, `anexos?: { arquivo: 'anexos/ref-N.ext', nome, papel: 'produto'\|'pessoa'\|'mascote'\|'logo'\|'ambiente'\|'estilo'\|'outro', nota }[]` | painel |
| `roteiro.json`, topo | `personagens?: { id, nome, descricao, poses?, folha? }[]`, `produto?: { nome, inteiro: descrição da imagem fechada, detalhes: { id, texto, ponto: [x, y] }[], efeito, camadas: { id, nome, descricao, beneficio?, numero?, preco?, largura? }[] }`, camadas de baixo para cima | Claude |
| `roteiro.json`, cena | `opcoes?`, `junto?: ('cenario'\|'quadro-a-quadro')[]`, `atores?: { quem, acao, pose?, depois? }[]`, `cenario?: descrição ou id de outra cena`, `camada?`, `contato?: 'auto'\|'sem'\|'chega'\|'ao-lado'\|'abre'\|'detalhe'\|'em-cima'` | Claude |
| `pontos.json` | `{ [personagem]: { pontos, olhoE, olhoD, olho, boca, bocaTam, poses } }`, em frações da área ocupada pelo desenho. `montarReceita` recebe em `personagens` | Claude |

- **Nomes das imagens:** `c1`, `c1-fundo`, `ator-<id>`, `ator-<id>-<pose>`, `produto`, `produto-<parte>`. A lista vem de `imagensDoRoteiro(roteiro)`.
- **Núcleo:** `COMBINACOES`, `imagensDoRoteiro`, `mudaAlgo(receita, mudança)`, que o painel usa para esconder opção sem efeito, e `conferirDirecao(receita)`, com avisos de gancho e repetição.
- **Receita:** `estilo.combinacao`, `produto.inteiro`, `produto.detalhes`, `produto.efeito`, `cena.contato`. Itens ganham `ambiente`, de 0 a 1, que dá ao recorte a cor da luz do cenário, e `prendeEm: 'ponto'` com `noPonto`. Também são novos `personagens`, `atores`, `cenario`, `iluminacao`, `cadencia`, `camera.vida`, `camera.espalhar`, `sombra`, `desfoque`, `moldura`, `apoio`, `prende`, `foco`, `caminho`, `pose`, `acao`, `depois`, `quadros`. Todos têm padrão, e receita antiga abre igual.
- **Opção com `noEditor: true`** é decisão de movimento: não aparece na criação, só no editor.
- **Itens com id `e-…`** são do estilo e são refeitos quando o estilo muda.
- **Quadro a quadro:** folha em grade de até 8 por 8, de 2 a 24 quadros por segundo. Clipe de vídeo e sequência numerada ainda não entram.
- **Som:** `gerarSom` entrega a mistura final em -14 LUFS, com e sem narração, e teto de pico de -2,6 dB antes da compressão AAC. O ganho é limitado a 9 dB.

## Vídeo de cenas programadas, versão 3 (27/12/2026) [DECIDIDO]

- `video.json` com `versao: 3` e `motor: 'cenas'` guarda textos, tempos, cores, sons, trilha e desfoque. `cenas.js` guarda o desenho e a ação. O quadro depende só do tempo.
- O painel edita só textos, cores, tempos e sons, em `ajustes.json`. Personagem, objeto, câmera e cena nova são pedidos ao Claude pela aba Mudanças.
- O Claude altera `cenas.js` e `video.json`, e marca a nota como `resolvida` em `notas.json`. O painel recarrega sozinho e mantém os ajustes da pessoa por cima.
- `roteiro.json` usa `"motor": "cenas"` e exige `virada`, com o id da cena.
- `referencias/<id>/leitura.json` é obrigatório antes do roteiro quando a referência vale como estilo.
- `amostra.json` guarda a avaliação da cena mais difícil, feita antes do vídeo inteiro, e a do vídeo pronto. `conferir` dá erro sem amostra ou com item reprovado. Os itens são `desenho`, `enquadramento`, `articulacao`, `passo`, `contato`, `silhueta`, `rosto` e `acabamento`. `desenho` compara com o modelo e nunca é `nao-se-aplica`. Amostra com `caminho: "codigo"` dá erro, exceto em `texto-formas` ou com `semImagens` preenchido a pedido da pessoa.
- `estudio/modelos/` vai para a pasta da pessoa com os vídeos aprovados. O Claude estuda antes de criar e grava `estudo.md` na pasta do vídeo.
- `correcoes.md` fica na pasta do vídeo. `videos/aprendizados.md` vale para todos os vídeos da pessoa.
- A versão 2 continua abrindo no editor anterior.
- Instalador fora do Windows: não precisa mais do Wine.

## Criação livre, referência por estilo e revisor (28/12/2026) [DECIDIDO]

- `pedido.json`: `paletaLivre`, `fontesLivres` e `voz.escolha: 'claude'|'pessoa'`. Com eles, o Claude escreve `cores`, `fontes` e `elenco: { id, nome, voz?, vozNome?, porque? }[]` em `roteiro.json`. Ao aprovar, o painel copia o elenco, com as trocas da pessoa (`minha: true`), para `pedido.voz.quem`. `coresExtras: string[]` são as cores a mais da pessoa. `opcoes`, `opcoesDesenho` e `estiloTexto` só existem em pedidos antigos.
- `modelos/<estilo>/`: `ESTUDO.md` em todos; `leitura.json`, `folha.jpg` e `grandes.jpg` nos oito com exemplo próprio; `codigo.js` nos quatro com código. Peças de clientes e de terceiros não entram.
- Revisor: vídeo novo nasce com `exigeRevisao: true`. `revisar` gera as folhas em `revisao/`, o agente `revisor` escreve `revisao/parecer.json` e `parecer` grava `laudo.json`, preso à impressão digital do desenho. `vigia` é o gancho que barra `parecer` fora do agente. Limite de quatro reprovações seguidas; depois o vídeo aparece com as pendências.
- `vozes [busca]` lista as vozes da conta. `POST /api/voz/salvas` guarda em `~/.beemotion/vozes.json`. `som` e `musica` também exigem roteiro aprovado.
- A tabela de preço do ElevenLabs usada na estimativa está em `Roteiro.tsx`, consultada em 27/12/2026.

## Registro de mudanças

- 27/12/2026: a troca livre de estilo por cena saiu do painel e deu lugar às combinações com produto; `pedido.cenas` não existe mais. Arquivo final em -14 LUFS.
- 27/12/2026: personagem articulado, produto em camadas, cenário, luz e quadro a quadro. Estilos novos: produto em camadas, documentário 2.5D, cartoon articulado e animação clássica. Movimento sai da criação.

- 26/12/2026: versão 1.
- 26/12/2026: `caixas` separa linha, destaque, etiqueta e forma; entra `definirImagem` (pedido do painel).
- 26/12/2026: `audio.musica` na receita; `aoSom` e `temFundoVerde` no motor; o motor não precisa mais de `unsafe-eval` na CSP, mas precisa de `worker-src blob:` e `wasm-unsafe-eval` (este só para o AAC de reserva).
- 26/12/2026, aplicativo: chave em `~/.beemotion/.env`; `audio/<cena>.json` pode trazer também `voz`, `modelo` e `marca`, para reaproveitar áudio já pago.
- 26/12/2026: `preverRoteiro` aceita o pedido e usa a mesma conta de `montarReceita`; passe sempre o pedido, para o tempo aprovado ser o tempo montado. Na tela vale `porCena`; `duracaoPrevista` é só anotação do Claude. Em `notas.json`, `t` conta do início da cena e `x`, `y` são pixels da receita.
- 26/12/2026: itens livres, partes, camadas, cores extras, fontes e trilha enviadas, efeitos por momento, modelos de cena e exportação em 60 quadros.
- 26/12/2026: estilos em três níveis (animação, desenho e opções); `opcoes` e `opcoesDesenho` no pedido; `estilo.*` em `ajustes.json`; linha `Técnica das imagens` no pedido copiado.
- 27/12/2026: etapa `pedido` no painel (`#/v/<id>/pedido`), antes do roteiro; o início mostra pedido, roteiro, imagens e vídeo. `api.simular` e `api.percorrer` existem só na demonstração (`demo/entrada.ts`) e ficam vazios no aplicativo. A versão anterior está em `motion-machine/base-2026-12-26/`.
- 27/12/2026: vídeo de cenas programadas, versão 3, e aplicativo 0.4.0.
