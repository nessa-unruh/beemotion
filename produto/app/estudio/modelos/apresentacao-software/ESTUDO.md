# Apresentação de software

Abra `grandes.jpg`, depois `folha.jpg` e `leitura.json`. Os quadros são de um trabalho real, com marca de uma empresa: **estude a técnica e nunca repita marca, símbolo, produto, número nem frase.** `codigo.html` é o original de outra ferramenta: o filme inteiro e quatro telas, só para ler tempos e curvas. As funções daqui estão em `cenas.md`.

| Ponto | Como é |
|---|---|
| Ritmo | 45 s, 17 cenas de 0,6 a 5,9 s. A primeira versão, com 9 cenas, foi reprovada por ser lenta |
| Gancho | Uma palavra a 300 px, brilhante no escuro, com a mesma palavra enorme e quase apagada correndo atrás |
| Roteiro | Valor de quem assiste, limite, "e se", produto em três telas, o que cada lado traz, caminho, assinatura |
| Virada | "E se" sobre fundo de cor cheia. Uma palavra rola para cima e dá lugar a outra |
| Fundo | Escuro, claro e cor cheia se alternam no corte, sem fusão. É o que mais tira a monotonia |
| Texto | Toda palavra falada aparece, no tempo da voz. De 80 a 150 px, e a principal de 170 a 300, na cor |
| Tela | Vem de fora, girada, assenta em 0,6 s e segue mudando de ângulo até o corte |
| Dentro da tela | Algo novo a cada 0,1 a 0,3 s: cartão, número, gráfico, digitação, clique |
| Câmera | Nunca para: anda 14 px, gira 0,7 grau, e cada cena cresce 10% enquanto dura |
| Fim | Símbolo, nome e promessa parados por 2 s ou mais |

## Como fazer aqui

| Efeito | Aqui |
|---|---|
| Tela do sistema | Desenhada por código em `camada`: cantos redondos, textos e barras. Se a pessoa enviou capturas, use as dela. ChatGPT erra as letras de tela |
| Tamanho | Texto de dentro com 26 px ou mais no quadro final, e o importante com 34. O que não dá para ler vira barra |
| Inclinação | O motor não tem perspectiva real, e o original tinha. Incline com `g.transform`, até 6 graus, ou desenhe a `camada` em 60 faixas, cada uma um pouco mais larga que a de cima |
| Entrada da palavra | Começa 0,06 s antes da voz: desfoque de 14 px a zero, sobe 50 px, 0,3 s com `curva.chegaForte`. A principal entra de 1,35 com `curva.passa` |
| Palavra gigante atrás | 520 px, 4% de força, desfoque de 7 px, anda 500 px na cena |
| Corte | A cena que sai desfoca até 28 px, cresce 12% e desliza 260 px. A outra faz o contrário. 0,26 s no total, com `anterior()`, e a direção alterna |
| Palavra que troca | Duas palavras em um recorte de 240 px de altura. A de cima sobe enquanto a outra entra |
| Número e gráfico | `vai` com `Math.round`. A linha se desenha com um ponto claro na ponta, a mesma linha desfocada por baixo, e tudo para no mesmo quadro |
| Conversa | Pergunta, três pontos por 0,9 s, resposta digitada em 1 s e itens marcados a cada 0,22 s |
| Cursor | Chega em 0,8 s, clica 0,05 s depois, o botão afunda 4% e a confirmação cobre a tela em 0,3 s |
| Etiquetas em leque | Saem de trás do símbolo, uma por palavra, e assentam em -38, -13, 12 e 37 graus |
| Encontro | Duas etiquetas se aproximam em 0,55 s, somem juntas e o símbolo nasce no lugar |
| Caminho | Linha com três pontos que acendem na palavra e uma curva que sobe depois |
| Ar | Seis círculos muito desfocados e uns 30 pontos pequenos subindo. Grão a 7% |

**Só o que é verdade:** número, preço, depoimento e função vêm da pessoa. Sem dado, use texto neutro, como "Meta da semana". **O símbolo é o arquivo enviado pela pessoa.** Nunca gere um parecido.

## Já deu errado

| Defeito | Correção |
|---|---|
| Uma ideia a cada 5 s | Troque de ideia a cada 1,3 a 2,2 s e de texto a cada 0,4 a 1 s |
| Quase metade dos quadros parados | Câmera contínua, pontos de luz e tela que não para de girar |
| Linha saindo da tela | Meça com a fonte já carregada e reduza até caber em 930 px |
| Duas palavras visíveis na troca | As duas com a mesma altura de linha do recorte |
| Confirmação transparente mostrava a tela de baixo | Fundo opaco |
| Risco chegava quando a cena já saía | Entre 0,12 e 0,42 s depois da palavra |
| Fim do gráfico cortado | Último ponto 20 px antes da borda |
| Etiqueta com ícone vazio | Confira cada ícone em um quadro parado |
| Texto pequeno demais dentro da tela | Menos itens e maiores. Uma ação por tela |
