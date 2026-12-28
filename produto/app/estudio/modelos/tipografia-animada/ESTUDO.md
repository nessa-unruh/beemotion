# Tipografia animada

Abra `grandes.jpg`, depois `folha.jpg` e `leitura.json`. **Estude a técnica e nunca repita tema, pessoa, objeto, história nem frase do exemplo.** 

| Ponto | Como é |
|---|---|
| Ritmo | 11 s a 120 batidas por minuto. Cada verbo cai em uma batida, a voz junto |
| Gancho | A palavra enorme cai em 0,2 s e esmaga a outra antes de 0,6 s |
| Ideia | **A palavra faz o que diz.** Se o verbo não vira movimento, escolha outra palavra |
| Curva do vídeo | Peso, giro, três gritos que crescem, corte, vazio, frase calma e a palavra final parada |
| Tamanho | A ação ocupa de 90% a 120% da largura. A frase calma, um terço |
| Cor | Fundo cheio, uma cor por ideia. Letra só preta ou branca, com uma cor de apoio |
| Letra | Três vozes: condensada muito pesada, larga e serifa itálica. Nunca mais que isso |
| Fim | A palavra enche a tela e não se mexe. Só o fundo troca, na batida |

## Como fazer aqui

`codigo.js` é o original de outra ferramenta, só para ler tempos e curvas. As funções daqui estão em `cenas.md`. Este estilo é por código: `imagens.json` fica vazio. As palavras são texto da cena, desenhadas em `cenas.js`.

| Efeito | Aqui |
|---|---|
| Medir a letra | `g.measureText` por letra, com a fonte já carregada. Guarde as larguras em uma função, sem estado |
| Cair e esmagar | Queda com `curva.parte` em 0,2 s. A de baixo vai a 17% da altura e 113% da largura em 0,1 s, com `sacode`. As letras de baixo pulam antes, com medo |
| Letra muito alta | Escala vertical por letra, até umas 2 vezes. Acima disso as barras engordam: desenhe em `camada` e estique só as faixas entre as barras |
| Girar | Cada letra vai da linha para o círculo em 0,27 s, com `curva.vaivem`. A espiral repete a palavra com raio crescendo 2% por letra |
| Gritar | Altura por letra com `Math.sin` em fases diferentes. Eco com `g.strokeText`, somando a altura de cada linha |
| Cortar | Dois recortes com `g.clip` ao longo do mesmo ângulo. O risco passa primeiro, as metades andam 0,05 s depois |
| Sumir | Cada letra recua por 0,05 s e foge para um lado próprio em 0,24 s, uma a cada 0,06 s |
| Entrar na letra | Zoom de até 26 vezes com o centro na haste. Confira se a haste cobre os quatro cantos |
| Batida | `const T = k => inicio + k * 60 / bpm`. Todas as ações usam `T` |
| Borrão | `desfoque` de 12 a 16 amostras em queda, giro e fuga |

**Para lista ou dica, em vez de frase curta:** a frase inteira fica no lugar, bem apagada, e cada palavra acende na voz. Embaixo, um desenho simples mostra a ideia acontecendo. Contador e barra na base seguram até o fim. Uma cor sempre para o problema e outra para a solução.

## Já deu errado

| Defeito | Correção |
|---|---|
| Letra com cópias fantasmas | Mais amostras, em só 30% do quadro |
| Primeiro grito pequeno e parado | Já entra inclinado e crescendo. Cada um é maior que o anterior |
| Ecos sobrepostos | Distância entre linhas soma a altura de cada uma |
| A palavra era cortada antes de ser lida | Inteira por 0,12 s ou mais, e o corte abre só 110 px |
| Frase calma pequena demais | De 134 a 152 px |
| Efeito mais alto que a voz | A voz fica 2 dB acima |
| Voz abriu a vogal errada | Escreva como se fala, só no texto da voz, e ouça |
