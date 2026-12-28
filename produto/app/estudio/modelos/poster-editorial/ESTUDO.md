# Pôster editorial

Abra `grandes.jpg`, depois `folha.jpg` e `leitura.json`. **Estude a técnica e nunca repita tema, pessoa, objeto, história nem frase do exemplo.** 

| Ponto | Como é |
|---|---|
| Ritmo | 12 s, cinco páginas de 1,9 a 2,8 s |
| Gancho | O retrato sobe pela base, a frase nasce e a palavra recebe uma caixa tracejada com quatro cantos |
| Espaço | Fundo quase branco com faixas de luz e sombra de folhas a 27%, desfocadas, balançando 2,6 graus |
| Imagem | Preto e branco forte, recortado, sem filete, com sombra curta. Só uma cor no vídeo inteiro |
| Composição | Nunca repete: busto central, meio rosto na lateral, objeto sobre arco, página de revista, objeto com reflexo, corpo inteiro |
| Letra | Serifa leve de 92 a 104 px para começar. Sem serifa pesada de 138 a 292 para terminar. Itálico na cor para a emoção |
| Entrada | Letra a letra, 0,03 s entre elas, com desfoque de 16 px e só 22 px de lado. Nada quica |
| Troca | A que sai sobe 70 px, cresce 10% e desfoca em 0,2 s. A outra já está entrando 0,12 s antes |
| Detalhes | Cruz fina que gira devagar no canto, arco cinza largo e linha preta fina que se desenha |

## Como fazer aqui

`codigo.html` é o original de outra ferramenta, só para ler tempos e curvas. As funções daqui estão em `cenas.md`. Os pedidos de imagem estão em [pedidos-imagens.md](pedidos-imagens.md).

| Efeito | Aqui |
|---|---|
| Fundo de janela | Uma `camada` com o cinza e as faixas, e outra com as folhas desfocadas, girando com `ruido` |
| Empurrão da câmera | Em 0,5 s o retrato cresce de 1.0 para 1.5 e vai para a esquerda. O título antigo sai desfocado com ele e o novo entra no espaço livre |
| Uma cor só | Peça a imagem já em preto e branco com um elemento colorido. No código, confira que todo o resto está sem cor |
| Página riscada | Página em `camada`, com giro de 5 para 1 grau. Um risco a cada 0,23 s, a palavra apaga para 32% e um círculo se fecha na que sobra |
| Brilho no objeto | Faixa clara inclinada passando dentro de um recorte oval, em 1,1 s |
| Objeto que flutua | Gira 1,5 grau e sobe 9 px, sempre sem parar |
| Acabamento | `grao` leve trocando 15 vezes por segundo e `vinheta` fraca |

A página do original tinha perspectiva. Aqui ela só gira no plano.

## Já deu errado

| Defeito | Correção |
|---|---|
| Ombro cortado na lateral da imagem | Peça o busto com ombros inteiros quando a câmera for andar |
| Acento cortado ou encostando na linha de cima | Conte o acento na altura da linha |
| Página com metade vazia e texto miúdo | Texto de 26 px ou mais e título de 38 |
| Nome encostado nas bordas | Margem de 80 px e corpo menor |
| Pés cortados no último quadro | Olhe o último quadro: o zoom contínuo empurra tudo para fora |
| Sombra de folha virou mancha | Folhas mais finas e desfoque de 6 px |
| Palavra depois da voz | O instante vem da voz, menos 0,05 s |

Texto de página é lido: use só fato conferido ou enviado pela pessoa.
