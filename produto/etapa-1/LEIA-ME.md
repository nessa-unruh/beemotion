# Motor de vídeo: etapa 1

Uma receita (`receitas/padaria.json`) vira MP4 de 15 s, 1080x1920, 30 quadros por segundo, com som. O painel altera a receita, e a prévia e o arquivo saem do mesmo motor.

## Abrir

Dois cliques em `teste-do-motor.html`, no Chrome ou no Edge do computador. Não instala nada e não usa internet: fontes, imagens e motor estão dentro do arquivo.

O arquivo único serve para este teste. Quando o painel precisar ler e gravar a pasta do vídeo (etapa 2), volta a valer o servidor local da seção 7.

## Onde fica cada coisa

| Caminho em `codigo/` | O que é |
|---|---|
| `receitas/padaria.json` | Receita de teste, com cores e fontes em variáveis |
| `src/motor/receita.ts` | Formato, opções e limites. Aplica `ajustes.json` sem alterar a receita |
| `src/motor/tempo.ts` | Agenda dos elementos. Imagem e som leem a mesma |
| `src/motor/motor.ts`, `shaders.ts` | Desenho em PixiJS |
| `src/motor/som.ts` | Trilha e efeitos sintetizados |
| `src/motor/exportar.ts` | MP4 (WebCodecs e Mediabunny) e conferência do arquivo pronto |
| `src/painel/` | Painel de teste. `controles.ts` é a lista única de controles |
| `ferramentas/` | Geração das imagens, exportação automática e testes |

## Compilar e testar

```
npm install
npx vite build                       gera dist/index.html
npx vite --port 5199 --host 127.0.0.1    necessário para o teste dos controles
node ferramentas/testar-controles.mjs
node ferramentas/exportar.mjs saida.mp4 [ajustes.json]
python3 ferramentas/medir-sincronia.py alterado.mp4 1 6
```

`exportar.mjs` e `testar-controles.mjs` usam o Playwright (`npx playwright install chromium`). O teste de sincronia usa `medicoes/ajustes-do-teste.json`, com cenas de 1 s e cortes secos, e precisa de FFmpeg e NumPy.

## Diferenças em relação à seção 18.1

- Texto por letra feito pelo motor, no lugar do SplitText: permite desfoque por letra sem filtro a cada quadro.
- Conversão de cor própria (BT.709, faixa limitada). A conversão automática do navegador gerou arquivo em faixa completa (yuvj420p), que nem todo aparelho interpreta bem.
- pixi-filters não foi necessário: os efeitos são shaders próprios.
- O painel de teste é TypeScript puro. React, Base UI e Tailwind entram com o editor definitivo. O motor não depende do painel.

## Pendências antes de vender

- O codificador AAC de reserva contém FFmpeg sob LGPL 2.1 ou posterior. Ele só é usado se o navegador não tiver AAC. Exige revisão jurídica, ou retirada.
- Conferir de novo as licenças em `licencas.json`.
