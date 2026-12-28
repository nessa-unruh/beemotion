# Cenas programadas

É assim que todo vídeo novo é feito. As figuras vêm do ChatGPT, e você dá vida a elas em `cenas.js`, com código. O que a pessoa edita no painel fica em `video.json`. O estilo e a referência ensinam técnica. A história, os enquadramentos e os gestos você cria para este tema.

| Arquivo | O que guarda | Quem muda |
|---|---|---|
| `video.json` | Textos, tempos, cores, fontes, sons, voz, duração das cenas | Você e a pessoa |
| `cenas.js` | Montagem das imagens, câmera, luz, troca de pose, ação | Só você |

**A prioridade é o vídeo ficar excelente, não ficar editável.** Entre um texto comum que a pessoa troca no painel e um texto que faz parte da cena, vale o que deixa o vídeo melhor. São dois tipos:

- **Texto da cena:** letreiro, placa, título que cresce atrás do personagem, palavra feita de fumaça, que estica, quebra, derrete, dobra na parede ou é empurrada por alguém. Desenhe em `cenas.js`, com todo o Canvas, ou peça ao ChatGPT como imagem quando a letra for desenho. Confira a grafia, letra por letra. Para mudar depois, a pessoa pede a você.
- **Texto comum:** legenda, preço, chamada, perfil, dado que pode mudar. Fica em `video.json` e entra com `texto('id')`, para a pessoa corrigir sozinha.

No gancho, na virada e no final, prefira o texto da cena. Vídeo inteiro com frase entrando igual, no mesmo lugar, parece modelo pronto. As cores com nome, `papel`, `tinta`, `destaque` e as que você criar em `cores`, aparecem no painel só quando mudam alguma coisa.

## Quem desenha o quê

| O quê | Quem faz |
|---|---|
| Personagem, bicho, cenário, objeto, produto | **Imagem do ChatGPT, em todos os estilos**, inclusive cartoon, retrô, bonequinhos e flat motion. O estilo muda o pedido da imagem, não quem desenha. Siga [imagens.md](imagens.md) |
| Movimento, troca de pose, câmera, luz, sombra, partícula, texto, som | Você, por código |
| Letra animada, gráfico, seta, faixa, fundo de cor, ícone geométrico | Você, por código |

Personagem desenhado por código sai com rosto tosco, mão grande demais e corpo sem anatomia. Não comece por ele, nem para adiantar. São duas exceções: o pedido traz `Imagens: nenhuma, só texto e formas`, ou a pessoa pediu, com as palavras dela, um vídeo sem imagens. Nelas, siga [desenho.md](desenho.md).

O campo `cena` de `imagens.json` é um nome livre, como `heroi-susto`, e o arquivo é `imagens/heroi-susto.png`. No código: `img('heroi-susto')`. Vídeo só de texto e formas: `{ "versao": 1, "itens": [] }`.

## Ordem de trabalho

1. Estude a referência do estilo e o exemplo completo, conforme `modelos/LEIA.md`, antes do roteiro, uma vez por vídeo.
2. No roteiro, `"motor": "cenas"` no topo. Em `movimento`, escreva o enquadramento e a ação da cena com começo, meio e fim.
3. Depois da aprovação, `montar <video>` cria `video.json` com os tempos e `cenas.js` com as cenas vazias.
4. Escreva `imagens.json` inteiro, gere as imagens da cena mais difícil e faça a [amostra](amostra.md). Só então as outras imagens.
5. Escreva o mundo como funções que todas as cenas usam: cenário com seus planos, personagem com suas poses, primeiro plano. Depois, uma cena de cada vez. `quadros <video> 0.2 0.8 1.4` e olhe.
6. Ponha os sons em `video.json`, no instante exato da ação que está no código.
7. `conferir`, `quadros <video>` e a revisão de [revisao.md](revisao.md).

## Enquadramento

Escolha o plano de cada cena antes de desenhar e escreva a lista: `c1 inteiro, c2 close do rosto, c3 de lado com alguém na frente…`

- Duas cenas seguidas nunca têm o mesmo tamanho e o mesmo lado. Em 30 s, use pelo menos cinco planos: aberto, inteiro, da cintura para cima, close, detalhe de mão ou objeto, por cima do ombro, de baixo, de cima.
- Personagem de frente, inteiro e no centro serve para uma ou duas cenas.
- Plano diferente pede imagem diferente. Close, perfil, costas e detalhe entram na lista de `imagens.json`.

## Letra e desenho

A letra pertence ao mesmo mundo do desenho. Cartoon, quadrinho e massinha pedem letra gorda e arredondada. Serifa clássica fica para documentário, colagem e marca sofisticada. Com `fontesLivres` no pedido, a escolha é sua: escreva em `fontes`, no roteiro. Se a pessoa escolheu uma que destoa do desenho, diga em uma linha junto com o roteiro e sugira outra do painel. Não troque sem ela concordar.

## video.json

```json
{ "versao": 3, "motor": "cenas", "titulo": "…", "cores": { "papel": "#fff3df", "tinta": "#1d1220", "destaque": "#ffc21f", "parede": "#2b4a72" },
  "fontes": "bagel-fat-one+familjen-grotesk", "audio": { "musica": "suingue", "bpm": 112, "trilha": 0.5, "efeitos": 0.8, "voz": 1 },
  "cenas": [ { "id": "c1", "nome": "A torneira pinga", "duracao": 2.4, "fala": "", "trilha": 1,
    "textos": [ { "id": "c1-frase", "texto": "Três da manhã.", "em": 0.1, "ate": 1.9 } ],
    "sons": [ { "id": "pingo", "tipo": "gota", "nome": "Pingo na pia", "em": 0.62, "volume": 0.9 } ],
    "desfoque": [ [1.9, 2.2, 8] ] } ] }
```

- `em` e `ate` são segundos **da cena**. `ate: null` fica até o fim. `comVoz: true` faz cada palavra entrar quando a voz a diz.
- `sons`: `tipo` pronto (`toque`, `impacto`, `corte`, `vento`, `sino`, `estalo`, `papel`, `subida`, `digital`, `gota`) ou `arquivo` criado por `som` ou enviado pela pessoa. Um som por ação que tem peso, no mesmo instante. Até o mesmo som muda de volume.
- `musica`: `suingue`, `pulso`, `calma` ou `sem`. `arquivo` toca a música criada por `musica` ou enviada. `trilha` da cena, de 0 a 1, abaixa ou corta a música ali. Cortar a música antes da piada ou da revelação vale mais que um efeito.
- `desfoque`: trechos rápidos, `[de, até, amostras]`. 4 em movimento médio, 8 em ação rápida, 12 em chicote, 20 em queda que atravessa a tela. Fora deles, nada: a imagem fica mais nítida e a exportação, mais rápida.

## O palco

O tamanho vem do pedido, em `formato` de `video.json`. `montar` já grava; não mude.

| Pedido | Quadro | Como compor |
|---|---|---|
| `9:16` | 1080 x 1920 | Empilhe: texto no terço de cima, ação no meio e embaixo |
| `4:5` | 1080 x 1350 | Vertical curto: um assunto e um texto por vez |
| `1:1` | 1080 x 1080 | Assunto no centro, texto em cima ou embaixo, menor |
| `16:9` | 1920 x 1080 | Use a largura: assunto de um lado, texto do outro, planos abertos e câmera que anda de lado |

No código, `LARG` e `ALT` são o tamanho do quadro, e `CX` e `CY`, o centro. **Posicione tudo por eles**, como `CX`, `ALT * 0.8`, `LARG - 200`, e não por números de outro formato. Os modelos e exemplos daqui são verticais: aproveite tempo, curva e técnica, e recomponha as posições. Os números de posição e de tamanho dos textos deste guia também são do vertical. Em `1:1` e `16:9`, a altura é pouco mais da metade: reduza personagem e letra para caber inteiros.

**O quadro é função do tempo:** o mesmo instante dá sempre a mesma imagem. Não existe `Math.random`, relógio, `setTimeout` nem valor guardado entre quadros. Para acaso, `sorte(n)`. O que acumula, como posição de quem anda, você calcula a partir de `lt`.

`lt`: segundos desde o começo da cena. `DUR`: duração dela. `t`: segundos do vídeo, para o que não para na troca de cena. `g`: a tela, um Canvas 2D comum. Use qualquer função dele.

**Tempo**

| Função | Faz |
|---|---|
| `passo(lt, a, b)` | 0 a 1 entre os instantes a e b |
| `vai(lt, a, b, de, para, curva.x)` | Valor que anda entre dois instantes |
| `chaves(lt, [0, 10], [0.5, 40, 'passa'], [1, 38])` | Vários valores. A curva é a de chegada |
| `curva.` `chega` `chegaForte` `parte` `suave` `vaivem` `passa` `elastica` `reta` `segura` | Entrada freia, saída acelera, `passa` vai além e volta |
| `assenta(lt - t0, vezes, freio)` | Balanço que some depois de uma batida |
| `sorte(n)` `tremor(x, s)` `ruido(x, s)` | Acaso fixo, tremor nervoso, ruído macio |
| `cadencia(lt, 12)` | Tempo em poucos desenhos por segundo, para parecer feito à mão |
| `mistura(a, b, k)` `entre01(x)` | Meio-termo e limite |

**Câmera e profundidade**

- `camera(x, y, zoom, giro)`: para onde olha. Chame no começo da cena. `sacode(t0, 24)` no impacto, `treme(4)` para mão ou barulho.
- `plano(k, (c) => {…})`: desenha a uma distância. `k` 0.5 é fundo longe, 0.82 é parede, 1 é o assunto, 1.3 a 1.6 é primeiro plano. Quando a câmera anda, cada plano anda diferente. **Tudo que pertence ao mundo fica dentro de um `plano`.** Texto, vinheta e véu ficam fora.
- `naTela(x, y, k)`: onde um ponto do mundo aparece na tela, para luz ou texto presos a um objeto.

**Imagens**

- `cenario('sala', { k, desfoque })` cobre a tela. `figura('copo', x, y, escala, { k, giro, desfoque, sombra, apoio: 'base' })`.
- `boneco('cao', x, pe, escala, { estica, inclina, respira, giro })`: figura viva com o pé preso no chão.
- `personagem([[0, 'heroi-dorme'], [1.4, 'heroi-susto', 2]], x, y, {…})`: uma imagem por emoção. Encolhe antes da troca e passa do ponto depois. O número é a força. `fixa` é o que não muda, como a poltrona.
- `dobra('heroi', x, pe, escala, [{ acima: [330, 460], pivo: [560, 410], giro: 6 }, { em: [560, 720], raio: [170, 150], incha: 0.02 }], { apoio: [560, 1500], estica, giro })`: move partes de uma imagem única sem mexer no resto. **Onde:** `em` com `raio`, ou `acima`, `abaixo`, `esquerda`, `direita` = `[a, b]`, a faixa em que o efeito some. **Faz:** `giro` em volta de `pivo`, `dx`, `dy`, `incha`. `apoio` é o pixel da imagem que cai em (x, pe).
- `const [braco, resto] = recorte('heroi', [[0, 0], [300, 0], …])`: separa um membro. Desenhe `resto` e `braco` com o mesmo `apoio`, cada um com a sua `dobra`. Assim o braço gira sem arrastar a cabeça.
- `partes(nomes, { abre, focos, fecha })`: produto que se abre com o foco andando de parte em parte.
- `desfocada`, `camada('nome', w, h, (c) => {…})`: calculam uma vez e reaproveitam. Conjunto parado e pesado, com muitas imagens ou formas, vai em `camada`.

**Luz e matéria:** `veu(a, cor)`, `vinheta(a, cor)`, `brilho(x, y, raio, cor, a)`, `sol(a, cor)`, `raios(x, y, cor, a)`, `jorro(x, y, a, cor)`, `clarao(t0, dura, a, cor)`, `estilhacos(t0, nomes, {…})`, `nuvem(t0, {…})`, `faiscas(t0, x, y)`, `ondas(x, y, a)`, `grao(a)`, `pelicula(a)`, `iris(x, y, raio)`.

**Texto:** `texto('id', { x, y, tam, cor, jeito, largura, giro, treme, cai, fundo, contorno })`. `y` é o meio do bloco. `jeito`: `palavras`, `bloco`, `letras`, `carimbo`, `escreve`. `cai: 1.38` derruba as palavras naquele instante. Ele quebra a linha e diminui sozinho para caber. `etiqueta('id')` é a placa para nomear uma parte.

**Voz:** `boca()` diz quanto a boca está aberta agora, de 0 a 1. Já vem suavizada, é 0 fora das palavras e não treme no fim da fala: não use o volume de outro jeito. `formaDaBoca()` diz qual boca usar: `fechada`, `meio`, `aberta`, `larga` ou `bico`.

**Rosto que fala sem o resto tremer:** `colada('ela', [{ de: 'ela-boca-aberta', em: [512, 610], raio: [90, 60] }])` tira da outra imagem só aquela região, com borda macia, cola na pose mãe e devolve um nome para usar em `boneco`, `figura` ou `personagem`. `em` e `raio` são pixels da pose mãe. `ajuste: [dx, dy, escala]` corrige a imagem que saiu fora do lugar.

```js
const BOCA = { fechada: null, meio: 'ela-boca-meio', aberta: 'ela-boca-a', larga: 'ela-boca-e', bico: 'ela-boca-o' }, pisca = lt % 3.1 < 0.12;
boneco(colada('ela', [{ de: BOCA[formaDaBoca()], em: [512, 610], raio: [90, 60] }, pisca && { de: 'ela-pisca', em: [512, 480], raio: [170, 60] }]), CX, ALT - 20, 1.1);
```

**Transição feita à mão:** `anterior()` desenha a cena que passou, parada no fim. `outra('c4', 0)` desenha outra cena em outro instante. Desenhe a anterior, abra um recorte (porta, íris, mancha de tinta, objeto que cruza a lente) e desenhe a atual dentro.

## Como a cena fica viva

1. **A ação é do personagem ou do objeto, não da câmera.** Cena em que só a câmera se aproxima é foto com zoom.
2. **Toda ação tem três tempos:** antecipa ao contrário por 0,1 a 0,2 s, age rápido, assenta com `assenta`. Quem recebe o golpe reage de 0,05 a 0,1 s depois.
3. **Partes em atraso:** olho, depois cabeça, depois corpo, depois braço, depois roupa e cabelo. De 0,03 a 0,08 s entre um e outro.
4. **Uma pose dura no máximo uns 0,8 s sem que algo dentro dela mude.** Cabeça que comenta a frase, braço que afasta, bochecha que mastiga, barriga que atrasa. Veja a tabela de `modelos/cartoon-anos-40/ESTUDO.md`. **Parado também vive:** respira, pisca a cada 2 a 5 s, muda o peso de lado.
5. **Profundidade em três planos ou mais.** Primeiro plano desfocado só onde não há ação.
6. **Contato:** quem apoia tem sombra embaixo e amassa o que está debaixo. Pé que pisa não desliza.
7. **Uma luz por cena**, vinda de um lado, e tudo obedece.
8. **Impacto:** pose muda, câmera sacode, pedaços voam, som entra e o texto reage no mesmo instante.
9. **Contraste:** plano aberto e close, barulho e silêncio, cenas de 0,9 s e de 4 s. Depois do pico, de 0,3 a 0,8 s de calma.
10. **A próxima cena nasce desta.** Alguém olha, cai, abre ou joga algo, e o corte segue isso.

**Transições**, duas ou três famílias por vídeo:

| Transição | Quando | Como |
|---|---|---|
| Mesmo objeto | Um item em dois lugares | Posição, escala e giro iguais nos dois lados do corte |
| Chicote | Salto de lugar ou energia | Câmera sai em 0,2 s e chega em 0,28 s na mesma direção, com desfoque |
| Portal | Entrar em tela, porta, boca ou janela | Zoom até o vão ocupar o quadro, e a cena seguinte já está lá |
| Objeto na lente | Esconder a troca | Algo próximo cobre tudo por 2 a 4 quadros |
| Apagar e acender | Revelação | O som cai junto com a luz |
| Matéria | Papel, tinta, água | Cobre e descobre |
| Corte seco | Piada, impacto, batida | No quadro exato do som |

Valores de partida: chegada de câmera girada de 8 a 20 graus, assentando em 0,6 a 0,9 s; entrada de 0,2 a 0,5 s, saída de 0,12 a 0,25 s, aproximação lenta de 1,00 a 1,06, chicote de 0,2 s, sacode de 14 a 34. No máximo três clarões por segundo.

## Regras que vieram de correções

| Defeito | Regra |
|---|---|
| Texto em cima do rosto | Texto nunca cobre rosto, mão ou produto. Ele fica acima da cabeça, na faixa livre |
| Poeira escondendo a causa | O que causa a ação aparece inteiro antes do efeito |
| Pedaços tampando a reação | Partícula é lançada para fora e abre espaço para o rosto |
| Borda da imagem dentro do quadro | Amplie até a borda sair. Nunca mostre um corte reto |
| Primeiro plano cobrindo quem age | Tire o objeto da frente nas cenas em que alguém ocupa aquele canto |
| Objeto surgiu do nada no lugar final | Mostre a queda ou a chegada antes do contato |
| Rastro em degraus | Quanto mais rápido, mais amostras em `desfoque` |
| Imagem plana virou risco ao girar | Giro de imagem plana é limitado. Para virar, peça ao ChatGPT o objeto em três ou quatro ângulos |
| Elemento atravessou a troca de cena | Cada elemento entra depois que a luz da cena nova assentou |

Quando a pessoa corrigir um vídeo, anote em `correcoes.md`, na pasta dele: defeito, solução e a regra geral. A regra que vale para todos vai para `videos/aprendizados.md` ([direcao.md](direcao.md)).

## Quando der erro

`quadros` devolve a mensagem com a cena e a linha de `cenas.js`. Corrija e rode de novo. `conferir` também mostra o último erro que apareceu no painel. A pessoa pode mudar textos e tempos enquanto você trabalha: leia `ajustes.json` antes de alterar `video.json`.
