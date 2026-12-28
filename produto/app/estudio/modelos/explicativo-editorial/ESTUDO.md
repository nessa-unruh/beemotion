# Estilo Vox

Abra `grandes.jpg`, depois `folha.jpg` e `leitura.json`. **Estude a técnica e nunca repita tema, pessoa, objeto, história nem frase do exemplo.** 

| Ponto | Como é |
|---|---|
| Ritmo | 12 s, oito planos. Em vídeo de 30 s, de 14 a 18 planos |
| Gancho | Um número concreto que rola e trava. Fundo preto e um elemento técnico em movimento |
| História | Quando, quem, o acaso, a reação, a invenção. Uma frase curta por plano |
| Ação | Toda frase acontece na imagem: para, chega perto, derrete, é riscada, acende |
| Fundo | Papel cinza com um desenho técnico a 10% ou 17% de força. Preto só na abertura e no fim |
| Recorte | Preto e branco com retícula fina a 45 graus, sem filete. Sombra só no chão, embaixo de quem pisa |
| Cor | Âmbar para ondas, setas e riscos. O assunto principal em cor natural. Nada mais |
| Letra | Serifa itálica fina. Palavras de ligação entre 84 e 120 px, a principal entre 184 e 230 |
| Entrada | Letra a letra: sobe 42% da altura e sai do desfoque em 0,2 s |
| Acabamento | Linha horizontal de TV bem leve, grão, vinheta e as cores 2 px fora do lugar nas bordas |

## Como fazer aqui

`codigo.py` é o original de outra ferramenta, só para ler tempos e curvas. As funções daqui estão em `cenas.md`. Os pedidos de imagem estão em [pedidos-imagens.md](pedidos-imagens.md).

| Efeito | Aqui |
|---|---|
| Número que rola | Coluna de algarismos dentro de um recorte, com `vai` e `curva.chega`. Dezena e unidade param no mesmo quadro |
| Radar | Círculos finos e um leque com `g.arc`, girando 300 graus por segundo. O ponto acende quando o leque passa |
| Pessoa que chega | `boneco` com `cadencia(lt, 12)`: anda em 1 s, sobe 16 px a cada passo, para e balança 2 graus com `assenta`. Só em plano com os pés cortados ou longe |
| Ondas | De 5 a 6 arcos grossos, a distância crescendo com o tempo e a força caindo. Eles chegam até o objeto |
| Matéria que muda | Duas imagens no mesmo enquadramento. A segunda aparece por uma máscara que desce com borda ondulada, enquanto a parte de cima da primeira encolhe com `dobra`. **Nunca fusão simples**, porque dá fantasma |
| Texto impresso na cena | O texto é desenhado antes da matéria, que escorre por cima dele |
| Risco e seta | Curva desenhada até o ponto da vez em 0,2 a 0,3 s, com espessura que varia pouco. A ponta da seta nasce no fim |
| Aparelho que acende | Pisca duas vezes em 0,13 s, `brilho` por trás, imagem tingida só dentro da janela e peças que saltam para os lados |

## Já deu errado

| Defeito | Correção |
|---|---|
| Cor fora do objeto, sobre o tecido | A máscara da cor é medida na imagem original, em tamanho real |
| Palavra encostada na borda, no cabelo ou no aparelho | Margem de 90 px, corpo menor ou assunto mais baixo |
| Peças tampando o título e o aparelho | Até 11, menores, saindo para baixo e para os lados |
| Ondas finas pareciam barbante | Faixas de 17 a 30 px, só no canto de onde vêm |
| Pés acima da sombra | A sombra começa no último pixel do sapato |
| Palavra da voz faltando na tela | Conferir a lista de palavras contra a narração |
| Fato sem fonte segura | "Dizem que", ou corte a frase |

**Fatos:** data, nome e invenção são conferidos em fonte antes da voz. Desenho técnico feito por código é ilustração: não apresente como documento original.
