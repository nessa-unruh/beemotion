# Imagens

Todo personagem, bicho, cenário, objeto e produto do vídeo é imagem do ChatGPT, **em qualquer estilo**, inclusive cartoon. Só o vídeo de texto e formas dispensa. Antes de escrever os pedidos, veja `modelos/<estilo>/`: é de lá que vêm o traço, a luz, o exagero e a matéria das imagens. Depois leia `modelos/cartoon-anos-40/pedidos-imagens.md` e abra `folha-poses.jpg`: é assim que um pedido completo é e é esse o nível do acabamento.

Você escolhe a lista e dá o nome de cada uma no campo `cena`, em minúsculas com hífen: `heroi-dorme`, `heroi-susto`, `heroi-close-susto`, `sala`, `produto`, `produto-placa`. `conferir` avisa quais faltam e quais não aparecem em `cenas.js`.

## Monte a lista

Parta da lista de planos ([cenas.md](cenas.md), "Enquadramento") e escreva o que cada cena usa. Um vídeo de 30 s costuma pedir de 15 a 30 imagens:

| Grupo | O que pedir |
|---|---|
| Personagem | De 6 a 12 poses, cada uma com olho, sobrancelha e boca próprios, mais 2 ou 3 closes |
| Outros ângulos | De lado, de costas ou de cima, quando o plano pede |
| Coadjuvantes | Pelo menos duas poses de cada um: agindo e reagindo |
| Cenário | O lugar vazio e, se ele muda na história, o mesmo lugar mudado |
| Soltos | Tudo que se mexe sozinho: móvel, porta, quadro, objeto na mão, estilhaço, poeira |
| Primeiro plano | Um ou dois objetos para ficarem desfocados na frente da câmera |

- **Uma imagem por emoção.** O mesmo personagem no mesmo lugar, com a mesma luz, mudando rosto, braços e corpo. De 6 a 12 poses rendem um vídeo de 30 s. Anexe a primeira nos pedidos das outras.
- **Separe o que se mexe do que não se mexe.** Peça o cenário vazio e o personagem sozinho. Se ele estiver sentado ou apoiado, peça o personagem na posição, sem o móvel, e o móvel vazio à parte, no mesmo ângulo e tamanho.
- **Close é outra imagem.** Ampliar o corpo inteiro perde qualidade.
- **Resolução maior que o uso.** Conte o zoom da câmera.
- O que o vídeo mostra em uma camada só, peça completo, até a borda. Corte reto aparece no close.

A tabela de nomes e a seção de juntas, mais abaixo, valem só para vídeos do motor anterior.

```json
{ "versao": 1, "itens": [ { "cena": "ator-gel", "arquivo": "imagens/ator-gel.png", "prompt": "…" } ] }
```

`conferir` mostra em `faltam.imagens` os nomes que o roteiro pede. O campo `cena` recebe esse nome:

| Nome | O que é |
|---|---|
| `c1` | Objeto ou pessoa principal da cena |
| `c1-fundo` | Cenário completo da cena |
| `ator-<id>` | Personagem de corpo inteiro, na pose base |
| `ator-<id>-<pose>` | O mesmo personagem em outra pose |
| `produto` | O produto inteiro, fechado |
| `produto-<parte>` | Uma parte do produto, separada |
| `c1-<item>` | Imagem de um item livre |

Ordem de preferência: material real da pessoa, depois imagem gerada no ChatGPT. **Logo nunca é gerado:** use o arquivo dela.

## Texto do pedido

Um pedido único e completo por imagem, sempre com o mesmo começo, para o vídeo ter unidade. O começo é a linha `Técnica das imagens` do pedido, seguida da paleta:

- **Visual, elenco e luz** vêm iguais em todos os pedidos, e saem da referência do estilo: técnica e traço, de onde vem a luz, paleta por objeto e, de cada personagem, idade, corpo, cabeça, cabelo, roupa e cor. Personagens originais e caricatos, com cabeça expressiva.
- Cartoon e desenho 2D: diga também "traço de contorno firme e de espessura variada, volume com sombra em dois ou três tons, acabamento de animação de cinema 2D, sem aparência de clip-art nem de vetor de banco de imagens".
- Desenho feito pelo motor (halftone, duotone, risografia, gravura e outros): peça a fotografia colorida, sem o efeito. O motor aplica depois.
- Demais desenhos (guache, massinha, cartoon, 3D e outros): a imagem já sai na aparência final.
- `texto-formas`: o vídeo não tem imagem. Deixe `imagem: null` em todas as cenas e pule esta etapa.
- Descreva técnica, material, traço e luz. Não cite artista vivo, estúdio nem personagem conhecido.

Depois do começo: o assunto, a posição, a proporção e a margem. No fim, para tudo que é recortado:

> Um único objeto inteiro, centralizado, com margem em todos os lados. Fundo transparente de verdade, em PNG. Sem texto, letras, números, logotipos ou marca-d'água. Formato quadrado, 2048 pixels.

Se o gerador não entregar transparência, troque por "Fundo verde liso e uniforme, cor #00B140, sem sombra no fundo". Objeto verde: use magenta `#FF00FF`.

### Foto

Só quando o desenho escolhido é foto. Em ilustração, a luz e o material vêm do desenho.

> Fotografia de estúdio, lente macro de 100 mm em f/8, tudo em foco. Luz principal difusa em cima e à esquerda, duas luzes de contorno atrás, rebatedor na frente. Câmera 8 graus acima do objeto. O objeto ocupa cerca de 80% da largura.

Mesma luz, mesmo ângulo e mesma escala em toda a série. É isso que faz as peças parecerem do mesmo lugar.

### Produto

`promovido.aparencia` diz como ele aparece:

- `real`: igual às fotos, mesmo que o personagem seja desenhado. Siga "Produto real".
- `desenhado`: na técnica do vídeo. Anexe as fotos para manter forma, cores, proporção e rótulo. Simplifique o traço, não o produto.

As fotos são os anexos com papel `produto`. Em pedidos antigos, ficam em `produto/`. O inteiro e as partes saem do mesmo ângulo e com a mesma luz, e a luz combina com o cenário. Sem foto de um produto que existe, peça uma antes de gerar. Se a pessoa não tiver, use `desenhado` e avise que o resultado é uma aproximação.

### Produto real

**1. Avalie cada foto.** Abra em tamanho grande. Ela está boa se o produto está nítido, inteiro, com cor confiável e tem resolução maior que a do uso na tela.

- Boa e com fundo simples: entra direto, com `imagem <video> produto <arquivo>`, só recortada.
- Escura, torta, granulada, com fundo bagunçado ou luz ruim: transforme em foto profissional, passo 2.
- Tão ruim que esconde forma, cor ou rótulo: peça outra. Não complete por imaginação.

**2. Foto comum vira foto profissional.** Anexe a foto no ChatGPT. Muda só a fotografia: luz, lente, nitidez, fundo e enquadramento. Nunca muda o produto: forma, cor, material, quantidade, rótulo e proporção. Pedido:

> Refaça esta fotografia como foto profissional de estúdio, extremamente realista. O produto é exatamente o da foto anexa: mesma forma, mesma cor, mesmo material, mesma textura, mesma espessura, mesma quantidade, mesmo rótulo e mesma proporção. Não embeleze, não aumente e não acrescente nada. Mude apenas luz, lente, nitidez, fundo e enquadramento. [linguagem de fotografia] [imperfeição] [saída]

**3. Partes, ângulos e detalhes.** Anexe todas as fotos do produto em cada pedido. Peça uma imagem por arquivo e só o que as fotos mostram ou a pessoa descreveu. Parte interna que ninguém mostrou nem descreveu não existe. Pedido:

> Usando as fotos anexas como modelo fiel, fotografe somente [parte], separada, como se flutuasse. Copie cor, textura, espessura e proporção da foto. Não embeleze, não aumente a porção e não acrescente nada. [linguagem de fotografia] [imperfeição] [saída]

Os três trechos que se repetem:

- **Linguagem de fotografia:** "Lente macro de 100 mm em f/8, tudo em foco. Luz principal difusa em cima e à esquerda, contraluz atrás, rebatedor na frente. Câmera cerca de 8 graus acima." Comida e madeira: luz quente, 3000 K. Metal, vidro, eletrônico e beleza: luz neutra, 5000 K, com reflexos largos e limpos. Tecido: luz lateral suave, que mostra a trama.
- **Imperfeição:** "Textura natural do material, com pequenas irregularidades reais. Sem aparência de plástico, de imagem 3D ou de ilustração." Diga quais: migalhas, costura, veio da madeira, risco leve do metal.
- **Saída:** "PNG com fundo transparente de verdade. Objeto centralizado, ocupando 80% da largura, com margem livre. Sem sombra no chão, superfície, prato, mão, texto novo ou logo novo." Rótulo que já existe no produto fica. Peça larga: 2048 x 1024. Peça alta: 1024 x 2048. As outras: 2048 x 2048.

Na série, **uma peça define a largura de referência**, quase sempre a maior. Gere essa primeira, aprove e anexe nas seguintes: "mesma luz, mesmo ângulo e mesma escala da imagem anexa".

**4. Compare com a foto original.** Coloque as duas lado a lado, em tamanho grande, e responda: mesma forma, cor, quantidade, rótulo letra por letra e proporção? Qualquer "não": refaça dizendo o que mudou. Rótulo errado duas vezes: use o recorte da foto original no lugar.

**5. Acabamento.** Confira se a transparência é real. Limpe franja e borda. Se a cor saiu diferente, corrija pela foto original, sem passar do que ela mostra.

### Produto em camadas

- Só quando o roteiro tem `produto`. Cada parte sai separada, inteira, vista do mesmo ângulo, como se flutuasse.
- Aparência `real`: cada parte segue "Produto real", passos 3 a 5.
- Comida: textura de perto, vapor só quando faz sentido. Vapor e fumaça saem melhores sobre fundo preto.

### Personagem

- Gere primeiro a pose base e anexe essa imagem nos pedidos das outras poses: mesma roupa, mesmas cores, mesmo rosto. Se a pessoa já tem mascote, o desenho dele não muda.
- Escreva a anatomia da pose, não só a emoção: onde estão as mãos e o que fazem, para onde o tronco vira, onde apoia o peso. Sentado: "coxas para a frente, joelhos dobrados na borda do assento, pés no chão".
- Todo pedido de personagem termina com: "Cinco dedos em cada mão, mãos do tamanho proporcional ao rosto. Rosto simétrico na estrutura, com olhos na mesma altura. Mesma altura, mesmo tamanho de cabeça e mesma posição no quadro da imagem anexa."
- A primeira pose é a mãe. Aprove essa antes das outras, comparando com a referência do estilo e com `folha-poses.jpg` de `modelos/cartoon-anos-40/`.
- Personagem que fala: peça a mesma pose com três bocas, fechada, meio aberta e aberta, sem mudar mais nada, e troque com `boca()`.
- Vai usar `dobra` em um braço ou orelha? Peça essa parte afastada do corpo.
### Cenário

- Completo, com chão, parede ou horizonte, objetos e luz própria. Só o vídeo gráfico usa fundo liso. Cenário pela metade, como uma mesa flutuando, parece erro.
- Na proporção do pedido, no tamanho do quadro ou maior, sem pessoa e sem o produto, com espaço calmo para o texto: no terço de cima, ou em um dos lados quando o vídeo é horizontal.
- Quando mão, prato e comida se tocam, gere a cena inteira em uma imagem só. Montar por partes denuncia o recorte.

## Juntas (`pontos.json`)

Depois de guardar cada personagem, olhe a imagem e marque os pontos. São frações de 0 a 1 da área **ocupada pelo desenho**, da esquerda para a direita e de cima para baixo. "E" é o lado esquerdo de quem olha.

```json
{ "gel": { "pontos": { "cabeca": [0.5, 0.05], "pescoco": [0.5, 0.36], "ombroE": [0.3, 0.42], "maoE": [0.07, 0.6], "ombroD": [0.7, 0.42], "maoD": [0.93, 0.6],
    "quadrilE": [0.4, 0.68], "peE": [0.35, 0.96], "quadrilD": [0.6, 0.68], "peD": [0.66, 0.96] },
  "olhoE": [0.42, 0.18], "olhoD": [0.58, 0.18], "olho": 0.045, "boca": [0.5, 0.27], "bocaTam": 0.06, "poses": { "assustado": { "pontos": { } } } } }
```

`olho` e `bocaTam` são tamanhos em relação à altura. Rosto de lado: marque só o olho visível. Sem boca para mexer, `"boca": null`. A pessoa corrige os pontos no editor, arrastando. Grave antes de `montar`.

## Pedidos prontos

**Cenário completo**

> Imagem [vertical 9:16, vertical 4:5, quadrada 1:1 ou horizontal 16:9, como o pedido], na maior resolução disponível. LUGAR: [ambiente, época, materiais]. PLANOS: frente [objeto próximo, um pouco desfocado], meio [área livre para o personagem], fundo [janela, corredor, cidade]. LUZ: [fonte visível], vinda de [direção], [temperatura]. Contraluz suave no meio. PALETA: [cores e função], um único acento. CÂMERA: altura [dos olhos ou do chão], lente [28, 35 ou 50] mm. [Terço de cima ou lado esquerdo] livre para texto. Chão visível e coerente. Sem pessoas, texto, logo ou marca-d'água.

**A mesma cena com e sem o herói**, para ele poder se mexer:

> Gere duas imagens da MESMA cena, com câmera, luz e enquadramento idênticos: 1. [personagem] [ação] em [lugar], com pés e sombra corretos. 2. A mesma cena sem o personagem e sem a sombra dele, com o fundo reconstruído. Não mude nenhum outro objeto.

**Vapor, fumaça, respingo e poeira**

> [Elemento], fotografado sobre fundo PRETO puro #000000, sem mais nada em cena. Elemento inteiro, longe das bordas. 2048 x 2048.

No código, desenhe com `g.globalCompositeOperation = 'screen'`: o preto some.

**Partes do produto:** cada peça completa, inclusive o que ficaria escondido por outra. Uma delas define a largura de todas.

Gere primeiro as da amostra e confira desenho, luz e escala antes das outras. Peça de novo só o que falhou. Quadro tirado de vídeo tem desfoque e não serve de recorte principal.

## Conferir cada imagem

Trabalhe em grupos de até quatro e olhe antes de seguir. Abra o arquivo e veja:

1. É o assunto certo, inteiro, com o mesmo traço e a mesma luz das outras.
2. O fundo é transparente de verdade. Quadriculado desenhado não é transparência.
3. Sem halo, franja verde, manchas soltas nem partes comidas pelo recorte. Olhe também ampliado.
4. Sem letras, logo ou marca-d'água.
5. Quantidade e partes certas. Conte.
6. Resolução de 1,5 vez o maior tamanho em que vai aparecer.
7. Conte os dedos. Olhe olhos, pés e juntas em tamanho grande. Compare rosto, roupa e tamanho com a primeira pose.
8. Tão bem desenhada quanto as poses do exemplo completo, e com a cara da referência do estilo. "Aceitável" é refazer.
9. Produto igual ao da foto da pessoa, lado a lado.

Falhou: diga no texto o que saiu errado e refaça, até duas vezes. Persistindo, mude a pose ou o ângulo.

## Modo manual (`imagens: "manual"`)

O painel mostra cada texto com botão de copiar e um espaço para soltar o arquivo. Grave `imagens.json`, rode `abrir <video>` e avise. Peça primeiro as imagens da amostra e depois as outras. Siga com a voz enquanto isso.

## Modo automático (`imagens: "automatico"`)

Precisa das ferramentas do Claude in Chrome. Se elas não existirem nesta conversa, diga que é preciso ativar com `/chrome` e ofereça o modo manual.

1. Abra `https://chatgpt.com` em uma aba nova. Se pedir login ou verificação, pare: quem entra é a pessoa. Não digite senha e não resolva verificação.
2. Com o ChatGPT aberto e conectado, rode `conexao chrome ok` e `conexao chatgpt ok`.
3. Para cada item sem imagem, um de cada vez: `status <video> --etapa imagens --rotulo "Imagem c1" --alvo c1 --feito 0 --total N`; anexe as fotos que o item usa e envie o texto; espere terminar; olhe o resultado; baixe pelo botão de download da imagem.
4. Rode `imagem <video> <nome>` logo após cada download. O comando pega o arquivo mais recente e mostra de onde veio. Se a origem não for a esperada, informe o caminho certo.
5. **Lista grande.** Depois que a amostra passou, você pode mandar um pedido só com o visual, o elenco e a lista do que falta, como em `pedido-imagens.txt`, com a primeira pose anexada: uma imagem por vez, cada uma em seu arquivo, e no fim um `.zip`. Se ele parar no meio, envie "continuar". Extraia o `.zip` em uma pasta nova dentro de `videos/<video>/`, confira cada arquivo e guarde com `imagem <video> <nome> <arquivo>`. Se o ChatGPT não entregar assim, volte a uma por vez.
6. Diga em uma linha, no começo, quantas imagens são. Elas são a etapa mais demorada: mantenha `status` em dia com `--feito` e `--total`.
7. Chegou ao limite do plano: pare, diga quantas faltam e ofereça continuar depois ou no manual. Não tente contornar o limite.

Imagem com `refazer: true` foi rejeitada pela pessoa. Mude o texto antes de gerar de novo.
