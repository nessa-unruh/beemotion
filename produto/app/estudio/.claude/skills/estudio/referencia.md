# Estudar um vídeo de referência

Vale para a referência guardada e para a que veio junto com o pedido. Da referência sai **técnica**: como prende, como move, como ilumina, como corta. Nunca história, personagem, texto, trilha ou marca.

## 1. Espere a medição

`referencia <id>` espera a página do estúdio medir o vídeo, até 3 minutos, e devolve os números e as folhas. Não escreva o roteiro antes disso. Se voltar sem `folhas`, rode de novo.

## 2. Olhe o vídeo inteiro

Abra **todas** as folhas `geral-*.jpg`, na ordem. São dois quadros por segundo, com o tempo em cada um. Tempo em amarelo é o primeiro quadro depois de um corte.

Junte com os números: `cortes`, `impactos` (mudança brusca sem corte), `som.ataques` (começo de cada som forte) e `volumePorSegundo`. Impacto e ataque no mesmo instante mostram onde som e imagem batem juntos.

## 3. Olhe de perto o que decide

`trecho <id> <de> <ate> --por-segundo 12` devolve quadros seguidos. Escolha de três a cinco trechos, de até 1,5 s cada:

- o primeiro segundo;
- a transição mais interessante;
- uma troca de pose ou expressão;
- o maior impacto;
- a entrada de um texto.

Descubra em quadros: quanto dura a antecipação, em quantos quadros a ação acontece, quanto passa do ponto, o que vem borrado, o que se mexe depois.

## 4. Escreva a leitura

`referencias/<id>/leitura.json`, antes de qualquer roteiro:

```json
{ "versao": 1, "audioOuvido": false, "resumo": "O que é e por que funciona, em duas ou três frases",
  "gancho": "0 a 1,2 s: o que se mexe, o que se lê e por que a pessoa fica", "imagem": "Foto, desenho, colagem, 3D. Traço, textura e acabamento",
  "profundidade": "Quantos planos e o que fica em cada um", "luz": "De onde vem, cor e contraste", "cor": "Dominante, apoio e destaque",
  "camera": "Como chega, como anda e como sai", "ritmo": "Duração das cenas, onde acelera e onde respira", "texto": "Quantas palavras, onde fica, como entra e sai",
  "transicoes": ["Objeto cobre a lente por 3 quadros"],
  "cenas": [ { "de": 0, "ate": 2.1, "comeca": "Pose e enquadramento do primeiro quadro", "termina": "Como fica no último", "acao": "Quem faz o quê", "planos": ["fundo: …", "assunto: …", "frente: …"], "camera": "…", "passagem": "O que leva à próxima", "texto": "…", "movimento": "Antecipa 0,13 s, age em 3 quadros, passa do ponto e assenta em 0,4 s" } ],
  "aproveitar": ["Regra de técnica com número, que sirva para outro tema"], "naoCopiar": ["História, personagem, marca, frases"] }
```

- As cenas cobrem o vídeo do começo ao fim, sem vão.
- `aproveitar` tem de 3 a 20 regras que outra pessoa conseguiria aplicar em outro assunto. "Movimento bonito" não serve. "A pose muda em 2 quadros, no meio do tremor da câmera" serve.
- Você vê, não ouve. `audioOuvido` fica `false`. Do som, use só os números.

Rode `leitura <id>` e corrija o que ele apontar.

## 5. Use

Escolha de quatro a oito regras de `aproveitar` e aplique em cenas novas, criadas para o tema da pessoa. Antes de escrever `cenas.js`, confira: se alguém visse os dois vídeos, reconheceria a mesma mão, e não o mesmo vídeo.

Para a biblioteca, termine com `ficha <id>`, usando as melhores regras.
