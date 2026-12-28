# Revisão

São duas etapas. Primeiro você olha e corrige. Depois o agente `revisor`, que não viu como o vídeo foi feito, olha tudo quadro a quadro e decide. **Só o parecer dele libera o vídeo no painel.**

O estúdio precisa estar aberto.

## 1. Você olha antes

Mandar vídeo com defeito que você mesmo veria gasta uma rodada e o plano da pessoa.

1. `quadros <video>`: o vídeo inteiro, dois quadros por segundo. Procure repetição, cena vazia, fundo liso e história confusa.
2. `quadros <video> --trecho 3.2-4.1 --por-segundo 12`: gancho, cada impacto, cada troca de pose e transição.
3. `quadros <video> 0.3 5.2`: tamanho grande, para texto, rosto, mão e recorte. Um por cena, no momento de maior ação. Dúvida em um ponto: `quadros <video> 5.2 --recorte 300,900,400`.

Compare com `modelos/<estilo>/`, e não só com a sua lembrança. Corrija o que achar.

Confira também o que o revisor não ouve nem mede: palavra na tela no tempo da fala, comparando `voz.palavras` com a duração da cena; e produto, preço, nome e número iguais aos do pedido.

## 2. O revisor decide

1. `revisar <video>`. O estúdio separa os quadros. Na primeira vez, o vídeo inteiro. Nas seguintes, o que mudou e meio segundo em volta.
2. Chame o agente `revisor` com `Vídeo: <identificador>` e mais nada. Não conte o que fez, não peça para ser rápido, não diga que está bom.
3. `conferir <video>` mostra o resultado em `revisao`.

Não escreva `parecer.json` nem `laudo.json`, e não rode `parecer`. O comando é barrado para você.

## 3. Reprovou

Corrija **todos** os defeitos que reprovam, cada um na origem:

| `conserto` | O que fazer |
|---|---|
| `imagem` | Imagem nova no ChatGPT, com a primeira pose anexada e o defeito dito no pedido. Mão, rosto, membro e anatomia nunca se consertam por código |
| `cena` | `cenas.js`: tempo, posição, ordem das camadas, pose do meio que falta |
| `texto` | Lugar, tamanho, contraste ou tempo do texto |
| `encenacao` | Outra forma de contar: plano mais fechado, corte entre as poses, outro gesto |

Anote em `correcoes.md` o defeito, a causa e a regra. Depois, `revisar` e `revisor` de novo.

- **`trocarEncenacao` no resultado:** a cena falhou duas vezes seguidas. Não remende. Mude a encenação dela.
- **Limite de quatro reprovações seguidas:** pare. O painel mostra à pessoa o vídeo com a lista do que sobrou. Conte a ela, sem amenizar, e pergunte se aceita, se prefere outra cena no lugar ou se quer continuar tentando.
- **Discorda de um defeito?** Olhe o quadro citado em tamanho grande. Se o defeito existe, corrija. Se não existe, chame o revisor outra vez sem mudar nada, com `revisar <video> --tudo`. Não aprove por conta própria.

Vídeo sem agentes disponíveis: diga à pessoa que a revisão separada não rodou. Não marque como aprovado.
