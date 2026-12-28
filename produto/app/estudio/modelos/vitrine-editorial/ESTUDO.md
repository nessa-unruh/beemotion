# Vitrine editorial

Abra `grandes.jpg`, depois `folha.jpg` e `leitura.json`. Os quadros são de um trabalho real, com marca de uma empresa: **estude a técnica e nunca repita marca, produto, lugar nem frase.** `codigo.html` é o original de outra ferramenta, só para ler tempos e curvas. As funções daqui estão em `cenas.md`, e os pedidos, em [pedidos-imagens.md](pedidos-imagens.md).

| Ponto | Como é |
|---|---|
| Ritmo | 44 s com quatro temas. Cada um tem de 4 a 5,6 s de painel sobre papel e de 2 a 3,7 s de produto no ambiente. Trocas na batida, a 96 por minuto |
| Gancho | A pergunta em um cartão de papel, já no quadro 0. Atrás, quatro ambientes em faixas, uma aberta por vez |
| Painel | Nome do tema, uma forma de cor e de três a quatro objetos que o explicam, com etiquetas no tempo da voz |
| Ambiente | Os objetos do painel **voam para o lugar deles na sala**, o papel se abre e a peça chega |
| Truque por tema | Paleta que aparece, linhas de grade, luz que acende e sala que perde a cor, objetos que saem até sobrar um. Nunca repita |
| Cor | Papel marfim, uma cor da marca nos títulos e a paleta do próprio tema |
| Letra | Serifa de alto contraste para o tema. Sem serifa de 46 px nas etiquetas |
| Movimento | Objetos e etiquetas a 15 poses por segundo. Câmera, sala e troca de cena, lisas |
| Fim | Os produtos em grade, uma pergunta e um jeito simples de responder |

## Como fazer aqui

| Efeito | Aqui |
|---|---|
| Faixas | Quatro recortes verticais com `g.clip`. A aberta ocupa 61% da tela e as outras, 13% cada, com metade do brilho. Troca em 0,5 s, começando 0,2 s antes da palavra |
| Papel que sobe | Sobe em 0,45 s antes da cena começar. Borda irregular a cada 12 px com `sorte`, em duas camadas, a de trás mais clara |
| Título | Abre da esquerda para a direita em 0,45 s, enquanto o papel ainda assenta |
| Objeto que cai | Preso no alto: desce 260 px em 0,34 s com 14 graus, passa 5, volta 2 e para em 1 s. Para tapeçaria, luminária e pendente |
| Objeto que pousa | Vem de 120 px abaixo, 16% maior, com 9 graus de giro, em 0,36 s com `curva.passa` |
| Etiqueta | De 70% a 100% em 0,28 s, com 8 graus de giro que assentam em 2 |
| Recorte no papel | Filete branco e sombra curta. Os dois somem quando o objeto entra na sala |
| Do painel para a sala | Em 0,62 s: etiquetas somem, cada objeto anda e muda de tamanho até a posição que tem na foto, e o papel se abre do centro para fora. Meça antes, na foto, x, y e largura de cada objeto |
| Peça que chega | De 240 a 420 px do lado, com desfoque de 16 px, em 0,5 s com `curva.chegaForte`. Fica opaca em 0,13 s. A sombra aparece mais devagar |
| Sala sem cor | `g.filter = 'grayscale(.88)'` só na sala, em 0,5 s, com a peça recortada por cima |
| Luz que acende | O abajur começa a 62% do brilho e sobe em 0,12 s, com `brilho` atrás |
| Texto no ambiente | Na faixa de cima, sobre véu escuro. Cada linha sobe de trás de um recorte em 0,45 s |
| Grade final | A última sala encolhe até virar uma das quatro fotos, em 0,65 s |

**A peça é a foto real** da pessoa, recortada. Forma, cor e costura não mudam, e ela não é gerada. Serve para móveis, moda, beleza, joias e flores: troque ambiente por look, mesa posta ou vitrine.

## Já deu errado

| Defeito | Correção |
|---|---|
| Primeiro quadro vazio | Pergunta e primeira etiqueta já no quadro 0 |
| Salas simples, bege e parecidas | Vista em diagonal, vários planos, uma cor forte em superfície grande, madeira, pedra e luz de fim de tarde |
| Objetos com cara antiga ou comum | Descreva material e acabamento, e diga o que será reprovado. Evite "simples", "torneado", "franjas" |
| Móvel com luz diferente da sala | Ajuste a luz da peça pela sala, sem redesenhar |
| Objeto duplicado na passagem | O papel se abre 0,1 s depois que os objetos começam a andar |
| Peça transparente ao entrar | Opaca em 0,13 s |
| Reflexo passando por cima da peça | Ele fica atrás dela |
| Etiqueta ou pendente cobrindo palavra | Título menor ou objeto mais de lado. Etiqueta cobre no máximo 10% do objeto |
| Papel cinza | Textura quase branca quando ela multiplica |
| Roteiro mais curto que a voz | Tempo real da voz primeiro, animação depois |
