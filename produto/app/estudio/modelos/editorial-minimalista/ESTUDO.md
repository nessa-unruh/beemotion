# Editorial minimalista

Abra `grandes.jpg`, depois `folha.jpg` e `leitura.json`. **Estude a técnica e nunca repita tema, pessoa, objeto, história nem frase do exemplo.** 

| Ponto | Como é |
|---|---|
| Ritmo | 7 s, três quadros e duas viagens de câmera. Em 30 s, de seis a oito quadros |
| Gancho | Objeto e palavra juntos em 0,3 s, e uma linha fina que começa a sair dele |
| Regra | Um recorte e uma ideia por frase. O vazio ocupa mais da metade da tela |
| Cor | Uma família só, do marfim ao marrom. Preto e branco para separar um tempo do outro |
| Fundo | Parede com luz de janela e sombra de folha embaixo, quase paradas |
| Forma | Um disco cheio atrás do recorte e um arco fino em volta, que se desenha |
| Linha | Nasce no objeto, conduz a câmera e termina na ideia. Tem um ponto na ponta |
| Letra | Serifa de alto contraste. Apoio de 72 a 96 px, palavra-chave de 186 a 226, em maiúsculas e na cor. Um trecho em itálico |
| Passagem | Sem corte. A câmera segue a linha ou recua até a cena virar um círculo dentro da próxima |
| Fim | Anéis se abrem na última palavra e a câmera continua andando devagar |

## Como fazer aqui

`codigo.js` é o original de outra ferramenta, só para ler tempos e curvas. As funções daqui estão em `cenas.md`. Os pedidos de imagem estão em [pedidos-imagens.md](pedidos-imagens.md).

| Efeito | Aqui |
|---|---|
| Fundo | `camada` com degradê claro, retângulos de luz desfocados e folha em outra camada, girando pouco mais de 1 grau |
| Recorte | `figura` com sombra larga e marrom, nunca preta. Sobe 150 px e cresce de 87% a 100% em 0,9 s |
| Linha | Curva por pontos, desenhada até a fração do momento. A que passa sobre cabelo escuro leva contorno claro |
| Seguir a linha | Os dois quadros ficam no mesmo mundo. `camera` anda em 0,95 s com `curva.vaivem`, e `desfoque` de 16 amostras no meio |
| Recuo para o círculo | Desenhe a cena nova e, dentro de um círculo com `g.clip`, a anterior com `outra`. O círculo começa maior que a tela e termina em cerca de 170 px, em 1 s. A borda clara aparece junto |
| Contagem | Número em posição fixa, centralizado, em 0,36 s, terminando na palavra |
| Entrada do texto | Palavra por palavra: sobe 34 px e sai do desfoque em 0,36 s |

## Já deu errado

| Defeito | Correção |
|---|---|
| Rastro em degraus na viagem | 16 amostras no trecho rápido |
| Sombra da folha com corte reto | Imagem da sombra maior que o quadro |
| Acento encostando na linha de cima | Conte o acento na altura da palavra |
| Número de dois algarismos cortado | Teste com o mais largo |
| Texto novo sobre a imagem que saía | A passagem termina antes da próxima frase |
| Última cena parada | Avanço de 3,5% até o último quadro |

**Mãos:** prefira pessoas da cabeça aos ombros ou ao peito, com braços fora do quadro. Se a mão for necessária, ela segue a revisão de mãos.
