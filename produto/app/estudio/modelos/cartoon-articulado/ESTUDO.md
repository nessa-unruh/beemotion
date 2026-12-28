# Cartoon articulado

Abra `grandes.jpg`, depois `folha.jpg` (oito quadros por segundo) e `leitura.json`. **Esta é a cara do estilo:** caricatura feia de propósito e muito bem desenhada, cenário completo, luz dramática e um exagero que deforma o rosto.

`codigo.js` é o código original, feito com `modelos/codigo-comum.js`. Ele não roda aqui: leia para ver tempos, curvas e números. As funções daqui estão em `cenas.md`.

## O que o seu vídeo precisa ter

| Ponto | Como é aqui |
|---|---|
| Personagem | Silhueta única, cabeça de 40% a 50% da altura, um traço absurdo (nariz, olheira, queixo), roupa que conta quem ele é. Detalhes sujos: barba, mancha, pelo, ruga |
| Traço | Contorno escuro e grosso, mais grosso por fora. Sombra chapada de um lado só, com cor própria, não cinza |
| Cenário | Lugar inteiro, torto e habitado, com chão em perspectiva, três ou mais planos e uma fonte de luz visível. Mais escuro e menos saturado que o personagem |
| Exagero | No pico, o rosto **muda de forma**: a boca vira metade da cabeça, o olho dobra de altura, o corpo estica. Olho arregalado no mesmo rosto não é exagero |
| Fundo | Na emoção mais forte, o lugar some e entra um fundo de raios e pontos, no mesmo quadro |
| Letra | Gorda, arredondada, creme ou amarela, com contorno grosso. Uma a três palavras |
| Tempo | Calma, antecipação de 0,3 a 0,4 s que achata, explosão, tremor que assenta |

## Como pedir ao ChatGPT

Além do que está em `imagens.md`, peça **o rosto deformado como pose própria**: "o mesmo personagem, gritando, com a cabeça esticada ao dobro da altura, boca aberta ocupando metade do rosto, olhos saltados com veias, sobrancelha acima da cabeça". Peça também a antecipação: "o mesmo personagem encolhido e achatado, olhos arregalados, boca fechada". Sem essas duas, o pico fica fraco.

Para o cenário: "luz de uma única luminária, resto em penumbra azulada, objetos tortos com contorno, chão em perspectiva". O fundo de raios, os pontos e o tremor você faz por código.

## Erros que já aconteceram neste estilo

- Parede de cor chapada o vídeo inteiro, sem direção de luz. Parece figurinha.
- Personagem que cai, leva susto ou é humilhado com quase a mesma cara.
- Dois personagens de pé, de lado, no mesmo plano, em quase todas as cenas.
- Letra com serifa fina e contorno. Não se lê e não é deste mundo.
- Texto atravessando o peito ou o rosto no close.
- Mão ou braço comprido entrando no quadro sem corpo. Para detalhe de mão, enquadre de perto, com manga e parte do corpo.
