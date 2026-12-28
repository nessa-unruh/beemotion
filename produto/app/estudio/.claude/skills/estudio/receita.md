# Receita do vídeo (`video.json`)

`montar <video>` cria a primeira versão, já válida, a partir do pedido, do roteiro, da voz e das imagens. Seu trabalho é dirigir: criar a composição de cada cena para este tema, combinando os recursos do motor, com movimento e ritmo variados. O que `montar` entrega é um ponto de partida, não um molde. O acervo e as regras de movimento estão em [movimentos.md](movimentos.md). Não crie o arquivo do zero. Os campos das seções abaixo são opcionais: acrescente só os que a cena usa, e o motor completa o resto.

## O que cada campo faz

| Campo da cena | Efeito |
|---|---|
| `duracao` | Segundos. Com voz, não pode ser menor que `voz.inicio + voz.duracao` |
| `fundo` | Cor de fundo, pelo nome na paleta |
| `texto.x`, `texto.y`, `texto.tamanho`, `texto.alturaMax` | Posição e tamanho do bloco de texto |
| `fantasma` | Palavra gigante e discreta ao fundo, até 8 caracteres. Vazio desliga |
| `imagem.x`, `y`, `escala`, `rotacao` | Centro da imagem em um palco de 1080x1920 |
| `imagem.tratamento` | Aparência aplicada pelo motor |
| `imagem.fundoVerde` | Força do recorte. Aumente se sobrar borda verde |
| `forma` | Figura sólida atrás da imagem. `dx` e `dy` deslocam em relação à imagem |
| `movimento` | Entrada do texto e da imagem. `atraso` é o intervalo entre palavras, em milissegundos |
| `camera` | Movimento durante a cena toda |
| `transicao` | Como **esta** cena entra. A primeira usa `corte` |
| `camera.vida`, `camera.espalhar` | Respiração da câmera, e distância entre o que está perto e o que está longe |
| `iluminacao` | Luz da cena: `tipo`, `forca`, `x`, `y` e `filtro`. Um só tipo de luz por lugar |
| `cadencia` | `lisa`, ou `dois` e `tres` para o movimento parecer desenhado quadro a quadro |
| `opcoes`, `junto`, `contato` | Opções do estilo, recursos somados e o encontro com o produto. Mude antes de refinar: `montar` e o painel refazem as peças `e-…`. Deixe `estilo` da cena vazio |
| `atores`, `cenario`, `camada` | Quem aparece, o fundo e a parte do produto em destaque |
| `particulas`, `efeito` | Detalhes. Use em poucas cenas |

`audio` vale para o vídeo inteiro: `musica` escolhe a trilha (valores em `trilha`, abaixo), `bpm` o andamento, e `trilha`, `efeitos` e `voz` são volumes.

## Modelos de cena

Apoio opcional, para quando você quer uma composição pronta como rascunho. Não é obrigatório nem ponto de partida.

`modelo <video> <cena> <modelo>` reorganiza a cena inteira e devolve o resultado. Depois ajuste os valores. Aplicar duas vezes na mesma cena soma os itens novos.

<!-- MODELOS -->

## Itens livres (`cena.itens`)

Textos, imagens e formas extras, até 40 por cena. Só `id` e `tipo` são obrigatórios; imagem exige também `arquivo`.

```json
{ "id": "preco", "tipo": "texto", "nome": "Preço", "texto": "R$ 9", "x": 540, "y": 1300, "tamanho": 160,
  "cor": "extra1", "inicio": 1.2, "entrada": { "tipo": "crescer", "curva": "back.out" }, "enfase": { "tipo": "pulsar" } }
```

- `id`: minúsculas, números e hífen, único na cena. Não use `texto`, `imagem`, `forma`, `etiqueta`, `linha` nem `destaque`.
- `x` e `y` são o centro. `inicio` e `fim` são segundos da cena. Sem `inicio`, o motor escolhe; sem `fim`, fica até o final.
- Texto: `texto`, `modo`, `papel` (`titulo` ou `texto`), `tamanho`, `largura`, `alinhar`, `fundo`, `atraso`. `legenda` sem texto acompanha a fala no tempo da voz.
- Imagem: `arquivo`, `largura`, `tratamento`, `fundoVerde`, `recorte` (`topo`, `base`, `esq`, `dir`, de 0 a 0,9). Grave como `imagens/<cena>-<item>.png`, com `imagem <video> <cena>-<item>`, e ponha o prompt em `imagens.json` com esse mesmo nome em `cena`.
- Forma: `forma`, `cor`, `largura`, `altura`.
- `entrada`, `saida`: `tipo`, `direcao`, `duracao`, `intensidade`, `curva`. `enfase`: `tipo`, `intensidade`, `velocidade`. `som`: `auto`, `nenhum` ou um dos sons.
- `profundidade` de 0 a 1,5 diz quanto o item acompanha a câmera.

### Peças com vida

Valem para qualquer imagem ou forma, em qualquer estilo:

| Campo do item | Efeito |
|---|---|
| `sombra` | `solta` para o que flutua, `chao` para o que apoia, `nenhuma` |
| `desfoque` | Perto ou longe demais da câmera. O assunto fica nítido |
| `moldura` | `foto` ou `quadro` |
| `apoio` | `base` quando `y` é o chão, como em personagem |
| `caminho` | Movimento depois da entrada: `tipo`, `dx`, `dy`, `rotacao`, `escala`, `inicio`, `duracao`, `curva`. É ele que abre, fecha e gira o produto |
| `prende`, `prendeEm` | Anda junto com outro item. `maoE` e `maoD` põem o objeto na mão do personagem. `ponto`, com `noPonto: [x, y]` de 0 a 1, prende em um lugar da imagem, como uma etiqueta |
| `ambiente` | De 0 a 1, quanto o recorte recebe a cor da luz do cenário. Entre 0,4 e 0,6 ele deixa de parecer colado |
| `foco` | `de` e `ate`: nesse tempo o item acende e os outros escurecem |
| `personagem`, `pose`, `acao`, `depois` | Personagem articulado: a pose, o gesto e a troca no meio da cena |
| `exagero`, `ritmo`, `traco` | Força do gesto, velocidade e tremor da linha desenhada à mão |
| `fala` | `auto` mexe a boca de quem fala. `sempre` e `nunca` forçam |
| `quadros` | Folha de quadros: `colunas`, `linhas`, `porSegundo`, `modo` |

Os itens com `id` começado em `e-` foram postos pelo estilo. Pode mudar qualquer valor deles. Peça sua usa outro nome, para não sumir se o estilo da cena mudar.

## Outros campos opcionais

| Campo | Efeito |
|---|---|
| `paleta.extras` | Até três cores a mais, usadas como `extra1`, `extra2` e `extra3`. Todo campo de cor aceita também `#RRGGBB` |
| `texto.modo` | Como o título entra: `padrao`, `palavra`, `bloco`, `gigante` ou `legenda`, que segue a voz |
| `texto.largura`, `cor`, `corDestaque`, `fonte` | Largura do bloco, cores e fonte só desta cena |
| `partes.texto`, `partes.imagem`, `partes.forma`, `partes.etiqueta` | `opacidade`, `rotacao`, `inicio`, `fim`, `oculto`, `enfase` e `saida` de cada parte da cena |
| `ordem` | Camadas do fundo para a frente: `forma`, `imagem`, `texto`, `etiqueta` e ids dos itens. Quem falta fica no lugar normal |
| `sons` | Lista de `{ id, tipo, t, volume }`, com `t` em segundos da cena. `sonsAuto: false` desliga os automáticos |
| `movimento.direcao` | De onde a entrada vem |
| `fontesProprias.titulo`, `.texto` | Arquivo em `fontes/`, enviado pela pessoa |
| `audio.arquivo`, `audio.arquivoInicio` | Música enviada, em `musica/`, e o segundo em que ela começa. Substitui a trilha pronta |

## Direção

- **Alterne a composição.** Duas cenas seguidas com o mesmo quadro parecem uma só. Em história e em vídeo com produto, o lugar continua o mesmo: mude câmera, tamanho e posição.
- **De três a cinco transições diferentes** no vídeo, menos na combinação com produto, que usa corte. Corte seco é a base; as outras marcam viradas.
- **Gancho:** a primeira cena já começa em movimento, com som e, quando há voz, com a fala. Texto na maioria dos casos.
- **Uma surpresa por vídeo:** a virada recebe a maior mudança de escala, fundo ou câmera.
- **Movimento segue o sentido:** `impacto` para afirmação forte, `subir-desfoque` para revelar, `girar-queda` para objeto, `deslizar` para sequência. `tremor` só com motivo, e uma vez.
- **Atraso** de 60 a 120 ms entre palavras.
- **Nunca** mais de três clarões por segundo.
- **Rotação** pequena, de 3 a 8 graus, dá vida. Ângulo grande só em objeto comprido.
- **Itens com função:** um número, um rótulo, uma seta que aponta. Cada um entra quando a fala o cita.
- **Cor:** uma domina, outra apoia e o destaque fica para o que importa. Duas cores fortes e um neutro por cena.
- **Profundidade:** o que está atrás tem `profundidade` baixa e, no plano fechado, `desfoque`. O que está na frente passa de 1.
- **Contato:** objeto apoiado tem sombra no chão. Personagem que segura algo usa `prende`.
- Texto em cima, imagem embaixo é o padrão seguro. Mude a composição em uma ou duas cenas, conferindo os quadros.

## Valores aceitos

<!-- VALORES -->
