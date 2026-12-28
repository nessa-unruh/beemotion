# Cartoon anos 40

**Este é o exemplo completo:** pedidos, imagens, poses e código que roda aqui. Serve de régua de acabamento para todos os estilos.

1. `folha.jpg` e `grandes.jpg`: o vídeo. `leitura.json`: a mesma coisa em palavras.
2. `folha-poses.jpg` e `pedidos-imagens.md`: as dez imagens e o texto que gerou cada uma.
3. `cenas.js` e `video.json`: o código. Leia as quatro cenas.

| Ponto | Como é aqui |
|---|---|
| Silhueta | Impossível e legível: corpo em arco, pescoço comprido, barriga enorme. Pintada de preto, a pose ainda se entende |
| Pose | Cada emoção usa o corpo inteiro. Encolhe para menos da metade antes de esticar para mais do dobro |
| Mãos | Longas, cinco dedos, dedo mínimo levantado. Contam metade da piada |
| Cenário | Pintado, mais escuro, menos nítido, com moldura: cortina, porta, lustre |
| Luz | Foco com feixe visível e círculo no chão. A sombra encolhe quando ele salta |
| Frente | Alguém grande de costas, que assiste e reage no fim |
| Transformação | A nuvem cobre a figura em 0,2 s. A troca acontece no quadro em que nada aparece |
| Letra | Gorda, larga, creme e amarela, uma palavra por vez, entra torta e assenta |

## Imagens a pedir

Lugar vazio com a luz já pintada e **sem** a figura; moldura separada; personagem da frente em duas poses, assistindo e reagindo; protagonista em seis a oito poses: desdém, falando, mordendo, bochecha cheia, encolhido, esticado no ar, transformado, transformado sorrindo; três ou quatro nuvens soltas. Todas com a mesma altura de chão e a mesma luz de cima.

Entre poses vizinhas, amasse ou estique a imagem de 4% a 8% por três quadros, para a troca não piscar. Riscos, brilhos, poeira no feixe e tremor são por código.

## Como as poses viram movimento

São só nove poses em 7 segundos. A vida vem do que o código faz **dentro** de cada pose:

| O quê | Como, em `cenas.js` |
|---|---|
| Braço sem arrastar a cabeça | `recorte` separa o braço em um polígono. Braço e resto entram com o mesmo apoio, cada um com a sua `dobra` |
| Cabeça que comenta a frase | Giro com `acima: [330, 460]`: tudo acima do pescoço vira, e o efeito some até o peito. Muda de lado a cada frase |
| Corpo que pesa | `estica` e `giro` pelo pé, com `mola` nas batidas. O corpo encolhe 7% antes da troca |
| Fala | Duas imagens, boca fechada e aberta. `boca()` escolhe, e `dy` regula quanto o queixo desce |
| Mastigar | Bochecha esquerda e direita incham uma de cada vez, e o queixo desce |
| Susto | Um quadro amassado, um esticado, depois a pose. Olhos incham e tremem, a cauda do casaco bate |
| Barriga | Chega depois do corpo e balança: `incha` e `dy` com freio mais fraco |
| Quem assiste | Olha para onde a ação vai, mexe o pé, faz sinal no fim |

## O que já deu errado

| Defeito | Correção |
|---|---|
| Braços e mãos desenhados por código, feios | Tudo que tem anatomia virou imagem do ChatGPT |
| Girar o braço arrastava a cabeça | Braço em recorte próprio |
| Boca tremendo na última fala | Volume suavizado, boca só abre dentro das palavras e fica pelo menos 0,1 s em cada estado. `boca()` já faz isso |
| Manchas e pontos soltos em volta do recorte | Olhe cada PNG sobre fundo claro e escuro antes de usar |
| Texto passando da largura no salto de entrada | `largura` do texto |

Reprova: rosto que só arregala o olho no pico, figura colada no fundo sem a luz do foco, pose comportada.
