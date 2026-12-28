# Produto em camadas

Abra `grandes.jpg`, depois `folha.jpg` e `leitura.json`. Os quadros são de um trabalho real, com marca e personagem de uma empresa: **estude a técnica e nunca repita marca, personagem, produto, lugar, história nem frase.** Para acabamento e processo das imagens, use `modelos/cartoon-anos-40/`.

| Ponto | Como é |
|---|---|
| Ritmo | Cerca de 26 s. Abertura de 2,5 s, blocos de 4,5 a 5 s por produto, resumo de 1,5 s e final de 4,5 s |
| Gancho | O produto já aparece aberto no ar no primeiro quadro e se fecha com impacto em meio segundo, com lascas voando. A pergunta entra logo depois |
| Bloco | Nome grande e produto inteiro por 1 s. Abre em partes. A câmera se aproxima e visita uma por vez, de 0,8 a 1 s cada. Fecha com impacto e mostra o inteiro de novo |
| Foco | A parte da vez está nítida e centralizada. As vizinhas ficam desfocadas e cortadas pela borda |
| Etiqueta | Uma placa curta, levemente torta, no terço de baixo, sempre no mesmo lugar. Só o nome da parte |
| Variedade | Cada produto tem uma surpresa própria: fogo que passa, partes que caem uma a uma, contador de peso, queijo que derrete. Nunca o mesmo truque duas vezes |
| Cor | Um fundo chapado por produto, alternando claro e escuro, com variação suave de luz. No fundo escuro, um disco colorido atrás do produto |
| Produto | Foto real, textura de perto, mesma luz e mesmo ângulo em todas as partes, sombra no chão |
| Letra | Pesada, em maiúsculas, no terço de cima. No fundo, o nome do produto corre bem apagado |
| Fim | Todos juntos em grade, uma pergunta, e a chamada parada por mais de 3 s |

**Imagens:** o inteiro por foto real ou refeita como profissional, cada parte separada e completa, a versão aberta e fechada com a mesma escala, e o elemento da surpresa.

## Números do código original

`codigo.js` é só para ler. As funções daqui estão em `cenas.md`, e `partes` já faz a abertura.

- **Camada:** cada uma guarda a altura fechada, a altura aberta e um giro de -2,5 a 3 graus. Abre com mola em 0,8 s, com 0,02 s de atraso entre elas. Fecha em 0,26 s, com pressa crescente.
- **Aberta, flutua:** 7 px para cima e para baixo, cada camada em outro tempo.
- **Foco:** a vez dela fica nítida e 5% maior. As outras desfocam até 9 px, conforme a distância, e escurecem 16%.
- **Câmera:** 1,4 a 1,5 no detalhe, volta a 1,0 no fechamento e segue até 1,05.
- **Impacto:** tremor de 0,45 s, clarão curto e até 110 migalhas, umas atrás e outras na frente do produto.
- **Montagem de baixo para cima:** cada parte cai de fora da tela em 0,32 s e amassa 9% ao tocar. O derretido chega por último e se espalha em 0,5 s.

| Já deu errado | Correção |
|---|---|
| Produto inteiro só girando, simples demais | Refeito em camadas |
| Fundo de mesa realista | Fundo em degradê com textura, na cor da marca |
| Título em cima do contador, anel de texto batendo no título | Uma informação por área |
| Impacto encobrindo a primeira palavra da fala | Efeito mais baixo e adiantado |
| Ingrediente que não vai no produto | Mostre exatamente o que é vendido |
