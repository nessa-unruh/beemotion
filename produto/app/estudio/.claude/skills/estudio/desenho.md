# Desenho por código

**Exceção.** Personagem, cenário e objeto vêm do ChatGPT ([imagens.md](imagens.md)). Use este arquivo só em vídeo de texto e formas, em gráfico, seta, faixa e ícone de qualquer vídeo, ou quando a pessoa pediu, com as palavras dela, um vídeo sem imagens. Nesse último caso, avise antes que o desenho fica mais simples e grave na tentativa de `amostra.json` o campo `semImagens`, com o que ela pediu.

O que separa um desenho bom de um desenho de criança: **silhueta clara, contorno firme, sombra em tudo, cenário completo e partes que se dobram.** Círculo e retângulo soltos não servem.

## Peças

| Função | Faz |
|---|---|
| `forma([[x, y], …], fechada, tensao)` | Curva macia pelos pontos. A base de tudo. `tensao` 0.3 deixa quase reto, 1 é redondo |
| `oval(x, y, a, b)` `caixa(x, y, w, h, r)` `poligono(pontos)` | Formas simples |
| `chapado(q, claro, escuro, { dx, dy, linha, tinta, dentro })` | Pinta com luz, sombra chapada e contorno. `dentro` desenha detalhes que não passam da borda |
| `membro([ombro, cotovelo, mao], largura, claro, escuro)` | Braço ou perna com contorno |
| `junta(ombro, mao, l1, l2, lado)` | Devolve `[cotovelo, mao]`. Você move a mão e o cotovelo se resolve |
| `em(x, y, giro, sx, sy, () => {…})` | Desenha dentro de uma posição. O giro é em radianos. Coloque um dentro do outro: tronco, cabeça, chapéu |
| `traco(q, largura, cor)` `pinta(q, cor)` | Linha e preenchimento |
| `rabisco(pontos, { ate, miolo })` | Linha de caneta que respira. `ate` de 0 a 1 vai desenhando |

As cores destas funções aceitam nome de `cores` ou `#rrggbb`.

## Personagem que anda, corre e pega: use `articulado`

O motor já traz a base de movimento. **Nunca escreva perna, braço ou caminhada do zero.** Você cria a cabeça, a roupa, as cores e a atuação; a base cuida de dobra, passo, pé no chão e ordem das partes.

```js
const ROUPA = { tinta: 'tinta', pele: ['#e2a072', '#b56a4c'], camisa: ['#39a58c', '#1f6b66'], calca: ['#5a4a8c', '#3a2d66'], sapato: ['#f2b530', '#b36a22'],
  cabeca: (p) => { /* desenhe com chapado: (0, 0) é o queixo, para cima é negativo, uns 400 px de altura, olhando para a direita. Use p.olhar, p.abre, p.palp… */ },
  frente: (v) => { /* estampa, por dentro da camisa. v = 1 de lado, 0 de frente */ }, punho: () => { /* relógio */ } };
const eu = (p) => articulado.desenha({ y: 1560, olhar: [0.5, 0], abre: 0, palp: 0.2, ...p }, ROUPA);
const W = articulado.passeio({ t0: 0.2, x0: 200, passos: 4 });          // corre: true para correr. Fora das cenas, é só um plano
cena('c1', () => { camera(W.x(lt) + 60, 1130, 1.15); /* cenário */ eu(articulado.vai({ olhar: [0.7, 0] }, W, lt, { vivo: 1.1 })); });
```

| Função | Faz |
|---|---|
| `passeio({ t0, x0, passos, corre, largura, tempo, para })` | Planeja onde cada pé pisa. Devolve `x(t)`, `toques` (instantes para o som de passo), `fim` e `xFim`. `para: false` sai do quadro andando |
| `vai(pose, passeio, lt, { vivo })` | Mistura a sua pose com o passo. Com `vira: true` na pose, vai para a esquerda a partir de `x0`. `vivo`: 0.6 contido, 1 normal, 1.4 muito cartoon |
| `pose(a, b, k)` | Mistura duas poses, k de 0 a 1. Use `curva.passa` no k para passar do ponto |
| `alcanca(pose, 'P', [x, y])` | Ângulos do braço para a mão chegar a um ponto. Se `longe` for maior que 0, abaixe o `quadril` ou chegue mais perto |
| `desenha(pose, roupa)` | Desenha. Sem `peP` e `peL`, os pés ficam plantados em `x` |

**Pose:** `x`, `y`, `s`, `vira`, `quadril` (234 em pé, 120 agachado), `vista` (0 três quartos, 1 de lado), `inclina` (para a frente é positivo), `cabeca`, `estica`, `pulo`, `braP` e `braL` como `[ângulo, dobra]` (0 é caído, 1.57 aponta para a frente, dobra sempre positiva), `maoP` e `maoL` (`fechada`, `aberta`, `aponta`), `leva: (x, y) => {…}` para o objeto na mão, `atras: true` se ele passa por trás da cabeça. P é o lado de cá.

**Atuação:** antecipa de 0,1 a 0,2 s para o lado contrário, age em 2 a 4 quadros, passa do ponto e assenta. Susto: `quadril` 200, depois `estica` 1.12, `pulo` 60, olho 1,3 vezes maior e braços abertos. A caminhada serve para personagem de duas pernas. Bicho, objeto vivo e corpo muito diferente pedem desenho próprio, e a amostra decide.

## Personagem de outro formato

Escreva uma função que recebe a **pose** e desenha. As cenas só mudam a pose.

```js
// medidas a partir do chão: y = 0 é o pé, para cima é negativo
function figura1(p) { // p: { x, y, vira, agacha, inclina, cabeca, olhar, abre, sobr, maoE, maoD, … }
  const quadril = [0, -260 + (p.agacha || 0) * 90], resp = Math.sin(t * 2.6) * 4;
  sombraChao(p.x, p.y, 300, 46, 0.45);
  plano(1, () => em(p.x, p.y, 0, p.vira ? -1 : 1, 1, () => {
    for (const s of [-1, 1]) { const pe = [s * 60, 0], [joelho, fim] = junta([s * 46, quadril[1]], pe, 140, 140, -s); membro([[s * 46, quadril[1]], joelho, fim], 44, …); /* sapato por cima do fim */ }
    em(0, quadril[1], p.inclina || 0, 1, 1, () => { /* braço de trás, tronco com chapado, gola, em(cabeça), braço da frente e a mão por último */ });
  }));
}
```

- **Ordem:** sombra, braço de trás, pernas, tronco, pescoço, cabeça, objeto da mão, braço da frente, dedos.
- **Proporção exagerada:** cabeça ou tronco grande, pernas finas, mão de quatro dedos com 60 a 90 px. Personagem com forma própria se reconhece até como sombra. Dois personagens têm formas opostas: um é pera, o outro é palito.
- **Rosto manda na emoção:** olho com branco, íris, brilho e pálpebra que desce. Sobrancelha grossa que gira e sobe. Boca com lábio, dentes de cima, língua e fundo escuro. Bochecha e nariz deformam junto. A boca puxa o queixo e a cabeça estica com ela.
- **Emoção em números:** cansado, pálpebra a 60%, cabeça à frente, ombro caído. Susto, olho 1,3 vezes maior com íris pequena, corpo esticado, pescoço para trás. Raiva, sobrancelha em V, corpo para a frente. Alegria, bochecha sobe, olho fecha em arco.
- **Esticar conserva volume:** se a altura vira 1,15, a largura vira 1 / 1,15.
- **Mão:** palma com `chapado` e quatro dedos com `membro`. Mão fechada, quatro voltas curtas. Mão que segura: palma atrás do objeto, dedos na frente.
- **Andar:** ciclo de 0,8 a 1 s. O pé no chão recua na velocidade em que o corpo avança, e o do ar faz um arco. O corpo desce quando os pés se afastam. Braço contrário à perna.
- **Fala:** `boca()` abre o queixo. `p.abre = boca()`.

## Cenário

Cenário por código também é completo: parede com textura ou padrão, objetos do lugar com contorno e sombra, chão em perspectiva, uma janela ou lâmpada de onde vem a luz. De 8 a 15 objetos que contam quem mora ali. Tortos de leve, para não parecer planta de arquiteto.

- O que não se mexe vai em `camada('cozinha', 1300, 2100, (c) => {…})` com folga nas bordas. Lá dentro, `chapado`, `traco`, `pinta` e `em` já desenham nela. Depois, em cada quadro: `plano(0.82, (c) => c.drawImage(camada(…), -110, -90))`. Não use `plano`, `lt` nem `t` dentro da camada: ela é feita uma vez só.
- Depois das cores, a luz: um tom frio por cima com `rgba(24,24,74,.35)` e a luz quente do foco com `globalCompositeOperation = 'soft-light'`. É isso que tira a cara de recorte de papel.
- Alguma coisa do lugar se mexe: cortina, vapor, relógio, folha, sombra que passa.
- Objeto que vai agir **não** entra na camada parada.

## Acabamento por estilo

| Estilo | Linha | Cor | Movimento |
|---|---|---|---|
| Cartoon articulado | Grossa, 8 a 10 px, escura e colorida | Saturada, sombra chapada fria | Elástico, exagerado, muito `assenta` |
| Retrô anos 30 | Preta, membros em mangueira, luva e olho em fatia | Preto, branco e um tom, com `pelicula()` e `iris()` | `cadencia(lt, 12)`, corpo que balança na batida o tempo todo |
| Bonequinhos | `rabisco`, uma espessura só | Fundo de papel, uma cor de destaque fora do registro | Poucos traços, expressão pela pose, 8 desenhos por segundo |
| Flat motion | Sem contorno | De 4 a 6 cores chapadas, sombra longa ou degradê leve | Formas que viram outras, câmera que atravessa, tudo em `vaivem` |
| Tipografia | A letra é a forma | Duas cores e um destaque | A palavra faz o que ela diz: cai, estica, quebra, enche |

## Defeitos que já apareceram, e como evitar

- **Camada:** cada nome tem sempre o mesmo desenho, porque a primeira criação fica guardada. Desenho diferente pede nome diferente.
- **Cotovelo e joelho** são um ângulo de dobra que só aceita valor positivo, para o lado certo. Não resolva pela posição da mão com lado sorteado: o membro vira ao contrário no meio do gesto. Só use o ponto da mão para alcançar um objeto, e converta para ângulo.
- **Corpo compacto** se move melhor: cabeça perto da metade da altura, tronco e membros curtos e grossos. Perna fina e longa denuncia cada erro.
- **Vista:** andando, tronco, quadril e pés ficam de lado, e os ombros quase se sobrepõem. Atuando, três quartos. A mudança leva uns 0,25 s.
- **Ordem:** braço de lá, perna de lá, perna de cá, tronco, cabeça, braço de cá. O lado de lá é mais escuro. O braço tem cor diferente do tronco.
- **Pé plantado:** decida antes onde cada pé pisa, no chão do mundo, e entre quais instantes. O corpo passa por cima. Calcanhar toca primeiro, a sola assenta, o calcanhar levanta girando na ponta. No ar, o pé faz um arco. O quadril desce para a perna alcançar: o pé nunca sai do lugar.
- **Andar:** passo de 0,46 s, corpo mais baixo logo depois do toque e mais alto antes do próximo. Braço contrário à perna, com atraso de uns 0,05 s. **Correr:** passo de 0,24 s, tronco à frente, cotovelo perto de 75 graus, os dois pés no ar entre os apoios, sem desfoque no personagem.
- **Pegar:** olha, abaixa o quadril e o tronco até a mão alcançar mesmo, segura um instante, sobe. O objeto só sai do lugar depois do contato. Haste longa passa por trás da cabeça.
- **Cotovelo perto do rosto:** nos gestos perto do rosto, escolha o lado da dobra que não cruza a cara. Confira os quadros do meio do gesto, não só o começo e o fim.
- **Pálpebra fechada** é uma linha grossa em arco. Pálpebra cheia com contorno em volta parece óculos.
- **Chuva, fumaça e luz** têm uma parte atrás e outra na frente do personagem, e um corpo claro por baixo dos traços. Só traço fino some no celular.
- **Rua ou sala repetida:** mostre um trecho diferente do cenário em cada cena, com outra cor dominante atrás do personagem.
- **Objeto importante no ar** precisa ser reconhecido parado em qualquer quadro: silhueta aberta, no máximo meia volta, sem desfoque de giro, de 0,5 a 0,7 s, passando sobre fundo limpo. Na câmera o desfoque vai bem, no objeto que conta a história não.
- **Objeto que entra em outro** (lixeira, bolsa, caixa) é cortado com `clip`. Confira o quadro exato em que ele encosta.
- **Poses de descanso** mudam de uma cena para outra: mão no bolso, braço solto, mão na cintura. A mesma pose em duas cenas parece reaproveitada.
- **Final** tem uma última ação, uma piada ou uma reação. A chamada na tela não é motivo para o personagem parar.
- **Zoom com texto:** confira o último quadro do movimento, porque o assunto cresce para baixo do texto.
- **Desfoque que mostra cópias** pede mais amostras, de 8 a 12, ou um movimento menor.

## Confira de perto

Peça `quadros <video> <tempo>` da cena com o personagem maior. Procure: linha solta entre partes, cotovelo que sai do braço, mão que não encosta no objeto, olho fora do rosto, cor igual entre o personagem e o fundo, área vazia maior que um terço da tela.
