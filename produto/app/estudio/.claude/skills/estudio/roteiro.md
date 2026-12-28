# Roteiro

Comece por [gancho.md](gancho.md): ideia, tipos de gancho, estrutura, fórmulas por tipo de vídeo e virada.

```json
{
  "versao": 1, "motor": "cenas", "revisao": 1, "titulo": "Lia e a raposa", "virada": "c2",
  "elenco": [ { "id": "narrador", "nome": "Narração", "voz": "<id do ElevenLabs>", "vozNome": "<nome da voz>", "porque": "Grave e calma, com sotaque do Brasil" } ],
  "cores": { "papel": "#f3ead7", "tinta": "#12211c", "destaque": "#ff7a2f", "mata": "#1d4a3a" }, "fontes": "gloock+instrument-sans",
  "cenas": [
    { "id": "c1", "fala": "Naquela noite, Lia entrou sozinha na floresta.", "quem": "narrador", "linha": "Lia entrou na", "destaque": "floresta.",
      "movimento": "Lia afasta um galho, dá dois passos e um par de olhos acende atrás dela", "duracaoPrevista": 3.2 },
    { "id": "c2", "fala": "", "quem": "narrador", "linha": "", "destaque": "Croc.",
      "movimento": "Close: o galho estala, o cabelo dela sobe e só os olhos viram para trás", "duracaoPrevista": 1.1 }
  ]
}
```

| Campo da cena | Regra |
|---|---|
| `id` | `c1`, `c2`… Não muda quando a ordem muda |
| `fala` | O que é narrado. Vazio se a cena não tiver voz ou se `voz.modo` for `sem` |
| `quem` | Um dos `id` de `elenco`, quando a voz ficou com você, ou de `voz.quem` do pedido |
| `linha` | Até 48 caracteres. Aparece menor |
| `destaque` | Até 36 caracteres. Uma a três palavras, em tamanho grande |
| `etiqueta` | Opcional, até 34 caracteres |
| `movimento` | A ação, com começo, meio e fim, em uma frase que a pessoa entenda. É isso que ela aprova. Quem faz, o que muda, como termina |
| `duracaoPrevista` | Segundos, de 0,4 a 20 |

No topo, só quando o pedido deixa a escolha com você:

- `elenco`, com `voz.escolha: "claude"`: escreva o roteiro primeiro e só depois decida quem fala. Uma voz para cada personagem, conforme [voz.md](voz.md). A pessoa ouve e troca no painel antes de aprovar.
- `cores`, com `paletaLivre: true`: a paleta do vídeo inteiro, tirada do tema, do estilo e do produto. `papel`, `tinta`, `destaque` e quantas mais ele precisar. Fuja de creme com laranja por hábito.
- `fontes`, com `fontesLivres: true`: a que pertence ao mundo do desenho. O `conferir` mostra as que existem.

`virada`, no topo, é o `id` da cena em que a expectativa muda. Cada cena tem uma ação que só existe nela e que causa a próxima. Se der para trocar duas cenas de lugar sem perder nada, falta história.

## Estilo e referência

- O estilo do pedido define cores, letras, desenho e acabamento. **As cenas são suas:** crie a composição de cada uma para este tema, com um enquadramento e uma ação que só existem nela.
- O estilo, a biblioteca e a referência mostram linguagem: ritmo, cores, jeito de mover, tipo de letra. Não repita as cenas, a ordem nem a estrutura do exemplo.
- **Um estilo só no vídeo inteiro.** Cena com outro estilo parece outro vídeo. A variedade vem da câmera, do gesto, do tamanho e do ritmo. Personagem com produto só entra quando o pedido traz `Combinação`.
- **Um mundo só:** cenários, luz e cores do mesmo lugar ou da mesma história.
- Alterne os planos já no roteiro: aberto, cintura, close, detalhe, de lado, de cima. Escreva o plano no começo de `movimento`.
- Pense no que dá para encenar: [cenas.md](cenas.md) mostra o que o palco faz. Uma ação forte por cena vale mais que três fracas.

## Gancho

Obrigatório em todo vídeo, no primeiro segundo e na primeira cena:

- **Algo já se mexe** no primeiro quadro. Nada de tela vazia nem de esperar o texto entrar.
- **A fala começa junto**, quando há voz, com até 70 caracteres.
- **Um som** marca a entrada.
- **Texto na tela** na maioria dos vídeos. Dispense só quando a imagem sozinha prende mais.
- Três ganchos, de tipos diferentes da tabela, e o mais forte fica. Conte à pessoa só o escolhido.
- Nada de saudação, logo ou "você sabia que". A promessa do gancho é cumprida até o fim do vídeo.

## Como escrever

- **Produto ou ideia principal nos primeiros 5 segundos.**
- **Uma ideia por cena**, com um único ponto de atenção.
- **Segure até o fim:** a cada 10 a 15 segundos, uma pergunta nova, uma virada ou uma peça que falta.
- **Texto na tela não repete a fala inteira.** Resume ou completa. Leitura: 0,3 s por palavra mais 0,5 s com o texto parado.
- **Fala:** cerca de 15 caracteres por segundo. Some as cenas e chegue perto de `duracaoMedia`, com até 20% de diferença.
- **Ritmo:** varie a duração. Cenas curtas no gancho, um respiro antes da virada, final mais longo. Deixe cenas em que a ação fala sozinha.
- **Final:** uma única ação, com o texto parado por pelo menos 1,5 s. Use `marca.chamada` e `marca.arroba` se existirem.
- **Frase falada é frase de gente:** curta, concreta, no presente. Troque adjetivo por fato ou imagem. Evite "não é só X, é Y", "descubra", "revolucione", "mundo de possibilidades".
- **Assunto sério**, como saúde, luto ou crime: tom contido, fatos na ordem em que aconteceram, sem humor nem efeito de cartoon.
- Fala e som: [voz.md](voz.md).
