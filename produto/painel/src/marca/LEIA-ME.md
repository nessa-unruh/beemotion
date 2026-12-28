# Interface do Beemotion: base visual

**Provisório.** Usa o caminho A (Rota de voo) para não parar a construção. A Vanessa ainda não escolheu. O logo final espera o registro do domínio e a busca no INPI.

## Usar

1. Copie esta pasta para o código do painel (não aponte para `marca/` em tempo de execução).
2. Importe `marca.css` e depois `componentes.css`, e ponha `class="bm"` no `<body>`.
3. Abra `amostra.html` para ver todos os componentes e copiar a marcação.

`marca.css` mantém os nomes que o painel da etapa 1 já usa: `--fundo`, `--painel`, `--sulco`, `--linha`, `--texto`, `--fraco`, `--acao`, `--acao-txt` e `--erro`. Dá para trocar só o `:root` de `painel.css` e adotar os componentes aos poucos. No `painel.css` da etapa 1, faltam passar para variável: a fonte (`var(--fonte)`) e o cinza fixo `#343a41` dos blocos (`var(--trilha-cena)`).

## Trocar de caminho

`node gerar.mjs B` (ou `A`, `C`) refaz `marca.css`, `simbolo/icone.svg` e `simbolo/simbolo.svg`. Para fixar a escolha, mude `ativo` em `marca.json`. O script para com erro se algum par de cores ficar abaixo do contraste mínimo. O painel não deve escrever cor, fonte nem nome do produto fora daqui.

## Regras

- `--linha` só separa áreas. Contorno de controle usa `--borda`, que tem 3:1.
- Um botão `.acao` por área de decisão.
- `--palco` é cinza neutro de propósito, para a interface não alterar a leitura das cores do vídeo.
- `--marca` e `--acao` são da interface. As cores do vídeo da pessoa vêm da receita e nunca destas variáveis.
- Situação sempre com texto e forma, nunca só cor.
- `.bm-cursor` só se move com evento real (seção 6.10). Sem novidade, use `.parado`.
- Alvo de 36 px no computador e 44 px no toque, pela variável `--alvo`.

## Conferido

- 32 pares de cores em cada caminho: 4,5:1 para texto e 3:1 para contorno de controle e destaque.
- Amostra aberta no Chrome em 1280 px nos três caminhos e em 390 px no A, sem corte nem rolagem lateral.
- Fontes Outfit, Familjen Grotesk e Unbounded, licença OFL 1.1, com o texto da licença em `fontes/`. Arquivos dos pacotes `@fontsource-variable` 6.0.0.

**Não conferido:** uso dentro do painel real, Windows e Firefox.

## Modelos de tela

`telas/` tem quatro telas em HTML estático, para desenho e marcação: `1-criacao`, `2-roteiro`, `3-imagens` e `4-editor`. `telas.css` traz só a disposição. No celular, o editor vira palco em cima e gavetas embaixo (seção 6.10).

- Nada funciona nelas: a lógica é da frente de telas, e um controle só entra no produto se alterar o vídeo de verdade (seção 6.8).
- Os quadros vêm do MP4 da etapa 1. Textos, tempos e situações são exemplos.
- Prévia de colagem e tipografia está vazia porque o motor ainda não tem esses estilos.
- Do vídeo de referência ficou só a linguagem geral de estúdio: painéis escuros, palco vertical e linha do tempo embaixo. Cor, posição dos painéis, fonte e componentes são próprios. O verde-limão ficou fora.
