# Painel do Beemotion

Telas da criação ao MP4: início e conexões, criação, roteiro, imagens, voz e estúdio com edição por arrastar. React 19, Vite e o motor de `produto/motor/dist`.

## Usar

`dist/` é o que o servidor local entrega na raiz. Não abre por duplo clique: precisa do servidor (`produto/app`).

## Compilar

    npm install
    sh ferramentas/sincronizar.sh [/mnt/project-files]    copia motor e identidade visual
    npm run build                                         gera dist/

## Testar

    node ferramentas/testar-painel.mjs                    caminho completo, com servidor simulado
    node ferramentas/testar-mp4.mjs                       gera um MP4 curto, depois do teste acima
    node ferramentas/testar-painel.mjs --real=<pasta do app>   o mesmo caminho, com o servidor de produto/app

## Onde fica cada coisa

| Caminho | O que é |
|---|---|
| `src/api.ts` | Única ligação com o servidor (CONTRATOS.md, seção 5) |
| `src/motor.ts` | Única ligação com o motor |
| `src/comum/pedidos.ts` | Textos copiados para o Claude |
| `src/telas/` | Início, criação, roteiro, imagens e voz |
| `src/estudio/estado.ts` | Edições, desfazer, ordem das cenas, notas e gravação |
| `src/estudio/Palco.tsx`, `geometria.ts` | Selecionar, arrastar, girar, redimensionar e encaixar |
| `src/estudio/Tempo.tsx` | Linha do tempo |
| `src/marca/`, `vendor/motor/` | Cópias. Não editar aqui |

## Regras que o código segue

- O painel grava `pedido.json`, `aprovacao.json`, `ajustes.json`, `notas.json`, `imagens/`, `audio/`, `revisao/*.jpg` e `saida/`. Nunca `video.json` nem `roteiro.json`.
- Um arraste inteiro vale um desfazer. Todo arraste tem alternativa por controle e por teclado.
- Trocar imagem no estúdio grava um arquivo novo e um ajuste. A imagem do Claude continua na pasta.
- Em `notas.json`, `t` conta a partir do início da cena, e `x` e `y` estão em pixels da receita.
- Se o Claude mudar um item que a pessoa já editou, vale a edição dela, e o painel oferece a versão do Claude.

## Diferenças em relação à seção 18.1

- CSS com as variáveis da marca no lugar do Tailwind, e elementos nativos (`dialog`, `details`, `select`) no lugar do Base UI: menos dependências para o mesmo resultado.
- Reordenar cenas, linha do tempo e desfazer são próprios, sem dnd-kit, react-virtual nem Immer.
- Os textos em português ainda estão dentro das telas. Separar para tradução fica para depois.
