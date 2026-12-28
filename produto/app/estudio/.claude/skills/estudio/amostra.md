# Amostra: a cena mais difícil antes do vídeo inteiro

O que importa é a qualidade final. **Faça uma cena, avalie você mesmo e só siga se ela estiver perfeita.** Compare com a referência do estilo, em `modelos/<estilo>/`. O nível mínimo de acabamento é o de [Cartoon anos 40](../../../modelos/cartoon-anos-40/ESTUDO.md), o exemplo completo.

## 1. Faça a cena mais difícil

De 2 a 5 segundos, já no `cenas.js` do vídeo, só com o que pode dar errado: o personagem reagindo, pegando algo ou sentado, ou o produto se abrindo. As outras cenas ficam vazias.

Gere para ela só o que ela usa, conforme [imagens.md](imagens.md): o cenário, a primeira pose do personagem e mais duas ou três poses. Assim, se o desenho não ficar bom, você corrige o pedido antes de gastar com o resto.

## 2. Olhe em quadros seguidos

`quadros <video> --trecho 1.0-2.6 --por-segundo 15`. A folha do vídeo inteiro esconde defeito de movimento, porque mostra só dois quadros por segundo. Depois veja em tamanho grande o pior quadro de cada ação. Por fim, abra a `grandes.jpg` do estilo, se existir, e compare lado a lado: luz, traço, exagero, letra. Para mão, rosto e volume, compare com `modelos/cartoon-anos-40/folha-poses.jpg`.

## 3. Avalie contra a lista

Um item com defeito reprova a amostra. Escreva o que os quadros mostram, com o tempo. "Está bom" não é avaliação.

| Item | Reprova se |
|---|---|
| `desenho` | Ao lado da referência do estilo, o seu parece mais pobre ou de outro gênero. Rosto torto, sem volume ou sem emoção clara. Mão grande demais, com dedos fundidos, a mais ou a menos. Pessoa sentada em que não se entende onde estão coxa, joelho e pé. Cabeça, tronco e pernas em proporções que não conversam. Roupa sem dobra nem textura do estilo. Você teria vergonha de mostrar parado, como ilustração |
| `enquadramento` | Tudo de frente, inteiro e no centro. Duas cenas seguidas com o mesmo plano. Figura pequena com área vazia em volta sem motivo |
| `articulacao` | Cotovelo ou joelho dobra para o lado errado ou muda de lado entre dois quadros. Braço cruza a barriga ou o peito sem motivo. Membro solta do corpo, estica ou afina na dobra. Tronco de frente com pernas de lado |
| `passo` | Pé de apoio escorrega no chão. As duas pernas se cruzam sem abrir. Braço do mesmo lado da perna vai para a frente junto com ela. Corpo não sobe nem desce. Corrida em que os dois pés nunca saem do chão |
| `contato` | Pé acima ou abaixo da sombra. Mão que não encosta no objeto. Objeto que pula para a mão. Objeto que atravessa corpo, rosto ou recipiente |
| `silhueta` | Pintada de preto, a pose não se entende. Braço da mesma cor do tronco e por cima dele. Mão, objeto ou cabo cobrindo olho ou boca |
| `rosto` | Olho sem pupila, boca solta, expressão que não muda com o que acontece, pico em que só o olho arregala, feição que muda de tamanho entre quadros |
| `acabamento` | Contorno falhado, borda de recorte, camada na ordem errada, luz diferente entre as peças, cenário vazio ou de cor lisa sem direção de luz, letra que não combina com o desenho |

`nao-se-aplica` só quando o vídeo não tem aquilo: tipografia não tem `passo`. `desenho` sempre se aplica, e o texto dele diz em que o seu quadro é igual, melhor ou pior que a referência. `enquadramento` aqui só avalia a composição desta cena. O exemplo completo é régua de acabamento: um flat motion não precisa de volume pintado, precisa ser tão bem desenhado quanto ele.

Você tende a aprovar o que acabou de fazer. Por isso, procure três defeitos antes de marcar `passou`, e comece pelos quadros do meio do gesto. O começo e o fim costumam estar certos.

## 4. Registre em `amostra.json`

```json
{ "versao": 1, "tentativas": [ { "caminho": "imagem", "trechos": [ { "de": 1.0, "ate": 2.6 } ], "itens": {
  "desenho": { "situacao": "reprovou", "visto": "Em 1,3 s a mão direita tem quatro dedos e é maior que o rosto. Na referência, as mãos têm cinco e cabem na metade do rosto" },
  "enquadramento": { "situacao": "passou", "visto": "Da cintura para cima, de lado, com a porta desfocada na frente" },
  "articulacao": { "situacao": "passou", "visto": "…" },
  "passo": { "situacao": "passou", "visto": "De 1,0 a 2,6 s o pé de apoio fica no mesmo ladrilho" },
  "contato": { "situacao": "passou", "visto": "…" }, "silhueta": { "situacao": "passou", "visto": "…" },
  "rosto": { "situacao": "passou", "visto": "…" }, "acabamento": { "situacao": "passou", "visto": "…" } } } ] }
```

Cada tentativa entra no fim da lista. Não apague as reprovadas. `conferir` não libera o vídeo enquanto a última reprovar.

## 5. Reprovou

1. **Defeito no desenho: refaça a imagem.** Diga no pedido o que saiu errado e o que você quer no lugar, com a primeira pose anexada. Não tente consertar rosto, mão ou perna por código.
2. **Defeito no movimento: corrija o código.** Se duas poses não se ligam, peça a do meio.
3. São no máximo três tentativas. Depois, mude a encenação: plano da cintura para cima, corte entre poses, personagem que entra já parado, outro gesto. Conte à pessoa.
4. **Caminhada:** peça de quatro a seis poses de passo do mesmo personagem, de lado, no mesmo tamanho, e troque com `cadencia(lt, 8)`. O pé de apoio fica no mesmo ponto do chão. Se não ficar boa, encene sem ela. Nunca entregue o passo ruim.

**Pessoa sem ChatGPT.** Se o pedido diz `eu mesmo envio pelo painel`, siga o modo manual de [imagens.md](imagens.md). Se o ChatGPT não abre, pare e avise: "As imagens deste vídeo são feitas no ChatGPT, e ele não abriu aqui. Entre na sua conta no Chrome e escreva continuar. Se preferir, gere onde quiser com os textos que deixei na aba Imagens e solte os arquivos lá." Deixe os textos prontos em `imagens.json` e espere. **Não desenhe por código no lugar.**

## 6. O vídeo pronto

A amostra é avaliada por você. O vídeo inteiro é julgado por outro: siga [revisao.md](revisao.md).
