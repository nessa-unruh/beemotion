# Narrativa cinematográfica

Abra `grandes.jpg`, depois `folha.jpg` e `leitura.json`. Os quadros são de um trabalho real, com marca e personagem de uma empresa: **estude a técnica e nunca repita marca, personagem, produto, lugar, história nem frase.** Para acabamento e processo das imagens, use `modelos/cartoon-anos-40/`.

| Ponto | Como é |
|---|---|
| Ritmo | 11 cenas em 36 s. Abertura de 5 s, miolo com cenas de 1,5 a 3 s, a virada com 6,5 s e a marca com 6 s |
| Gancho | Um dado concreto e enorme já no primeiro quadro, como uma hora ou um número, com reflexo no chão. A ameaça entra atrás dele aos 2 s |
| História | Perigo, quem está em risco sem saber, detalhe que aperta, **volta no tempo**, a mesma cena com a solução presente, resposta e calma |
| Virada | A história para e rebobina. A segunda passagem repete o começo com uma diferença só: agora alguém percebe |
| Pessoas | Silhueta, mão ou costas no suspense. Rosto só no alívio, em plano da coxa para cima |
| Luz | Uma lâmpada quente e sombra fria. A luz é a mesma em todas as fotos da noite. No fim ela muda para sol baixo |
| Cor | Azul-petróleo e laranja. O amarelo só entra no texto forte e no que a tecnologia vê |
| Letra | Uma família sem serifa. Fina para as palavras de ligação, pesada para a principal, e só a palavra da virada em placa cheia. Sempre no mesmo terço, no tempo da voz |
| Som | Passos que se afastam, metal, respiração, silêncio antes do golpe. No rebobinar, tudo que tocou volta ao contrário |
| Fim | Amanhece no mesmo enquadramento, alguém tranquilo, marca e chamada paradas por 3 s ou mais |

**Imagens:** de 8 a 10 fotos na mesma conversa. Os pedidos que funcionaram estão em [pedidos-imagens.md](pedidos-imagens.md).

## Como fazer aqui

`codigo.py` é só para ler. As funções daqui estão em `cenas.md`.

| Efeito | Aqui |
|---|---|
| Foto que respira | `camera` de 1,00 a 1,13 em 5 s, com a pessoa recortada em um `plano` mais próximo que o do fundo. Nunca só o zoom: algo na cena se move |
| Chão molhado | Separe o reflexo em outra imagem e mova com `dobra`, `dx` de 2 a 4 px, mais forte embaixo |
| Névoa | `nuvem` larga e fraca ou imagem maior que o quadro, deslizando 38 px por segundo |
| Pessoa que se afasta | De 3 a 5 poses do ChatGPT, de costas, no mesmo lugar da tela. Escala menor a cada passo, sombra embaixo e cenário fixo. Use por até 1,5 s e corte |
| Ação forte com duas fotos | Fundo sem a pessoa, e a pessoa recortada em duas poses. Força tremida antes, troca em 0,2 s no golpe com `personagem`, `sacode` de 13 a 15 e gotas com `estilhacos` |
| Rebobinar | 1,4 s: cenas anteriores com `outra` andando para trás, faixas deslocadas, relógio que volta e setas |
| Luz de alerta | Pulso de 1,55 por segundo com `brilho` e `sol`, só na região da lâmpada. Âmbar, nunca amarelo-limão |
| Leitura da câmera | Quatro cantos que fecham em 0,42 s com `curva.passa`, placa curta logo depois, relógio e nome da câmera pequenos |
| Sair da tela | A cena que passou encolhe com `outra` até virar o monitor de uma foto da sala. Zoom em 1,55 s |
| Amanhecer | A mesma foto editada só na luz, trocada por fusão de 0,4 s |

## O que este motor não faz

O original tinha um boneco em 3D que caminhava com sombra e reflexo calculados na perspectiva da rua, e que virava um corpo de luz amarela ao ser detectado. Também media o movimento entre duas fotos para criar os quadros do meio. **O motor daqui é 2D:** não planeje caminhada longa em perspectiva, giro do corpo nem foto que se transforma continuamente em outra. Use plano fechado, poses com corte no golpe e silhueta. O corpo de luz pode ser uma segunda imagem da mesma pose, revelada de baixo para cima.

## Já deu errado

| Defeito | Correção |
|---|---|
| A solução aparecia sem mostrar o perigo acontecendo | O momento do ataque entra em cena, logo depois da detecção |
| Pessoa em plano aberto com cara de desenho | Plano mais próximo e pedido de fotografia documental |
| Porta ondulava junto com a pessoa | Só a pessoa e a ferramenta se movem. O resto da foto fica parado |
| Luz de alerta puxava para o limão, e a correção deixou o chão roxo | Corrija só as áreas claras |
| Placa cobria a informação da câmera | Uma informação por área |
| Emenda na névoa | Textura maior que o quadro, sem repetir a borda |
| Primeiro quadro preto | O dado do gancho já aparece no quadro 0 |
| O efeito começava antes da luz chegar | Causa primeiro, efeito de 0,05 a 0,1 s depois |
