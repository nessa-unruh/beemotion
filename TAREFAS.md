# Tarefas: Beemotion e Motion Machine

Atualizado em 27/12/2026. Fonte: `ESTUDIO_MOTION_ESPECIFICACAO.md`, seções 14 e 14.1.
**Etapa atual (27/12/2026):** entregue a parte dos estilos novos, da combinação Animação + produto e das instruções do Claude. Próxima parte, com o ok da Vanessa: ver E6 e a biblioteca (`produto/painel/O-QUE-FALTA.md`, seção 1). Só um agente por vez.

**Regra da Vanessa (26/12/2026, 14:46):** trabalhar em partes. Antes de cada parte, perguntar a ela no chat do projeto, dizendo o que será feito, e só começar com o ok. Um agente por vez, sem abrir outras frentes por conta própria, para poupar o limite do plano. Falar curto, sem avisos nem ressalvas.

**Decisões da Vanessa (26/12/2026):** caminho visual do Beemotion aprovado: Rota de voo (A). construir direto o painel completo do Beemotion, fase 1 e edição, sem versão de teste nem reduzida. Prioridade: logo, identidade visual, paleta e telas. Landing page e Stripe ficam por último. Supabase vem antes.

**Direção do Beemotion (Vanessa, 26/12/2026, 15:01):** a pessoa começa escolhendo um vídeo de referência em uma biblioteca grande nossa, e a criação parte dele. A biblioteca tem muitos estilos de animação: Vox, texto na tela, motion SaaS, colagem e outros. "A padaria das quatro" é só exemplo de teste, não modelo do produto. Antes de construir, ela pediu a lista de tudo o que falta nos painéis conforme a especificação.

Situações: a fazer, fazendo, aguardando aprovação, pronta.
Este arquivo é atualizado pela coordenação. Cada frente grava só na própria pasta.

| ID | Frente | Tarefa e entrega | Depende de | Critério de pronto | Situação |
|---|---|---|---|---|---|
| I1 | Identidade visual (`marca/`) | Três caminhos visuais do Beemotion e três do Motion Machine | Nada | A Vanessa escolhe um caminho por produto | Beemotion aprovado (Rota de voo); Motion Machine aguardando escolha |
| I2 | Identidade visual | Brand kit de cada produto (seção 19.3) | I1 aprovada | Kit aprovado; contraste e licenças das fontes conferidos | refazendo as telas principais do Beemotion, para aprovação |
| I3 | Identidade visual | Logo final e versão animada de cada produto | I1, domínio registrado, busca no INPI; animação depende de C1 | Logo aprovado pela Vanessa | a fazer |
| M1 | Marketing (`marketing/`) | Promessa principal, público, 10 ideias de conteúdo e estrutura da landing page de cada produto | Nada | A Vanessa aprova promessa e estrutura | pronta (aprovada por enquanto em 26/12) |
| M2 | Marketing | Textos das landing pages e plano de SEO em português e inglês | M1 aprovada | Só afirma o que a construção comprovou | fazendo |
| M3 | Marketing | Landing pages | M2, I2, C1 | Páginas aprovadas antes de publicar | fazendo |
| C1 | Construção (`produto/`) | Etapa 1: receita que vira MP4, com controles que alteram o vídeo | Nada | MP4 abre no celular com som sincronizado; mudança no controle aparece na prévia e no MP4 | aguardando teste da Vanessa no celular e no Windows |
| C2 | Construção | Etapa 2: circuito mínimo, vídeo de 15 s de ponta a ponta | C1, tema real, voz e imagens | Fluxo completo funciona com um tema real | fazendo |
| C3 | Construção | Etapa 3: estilos pôster, colagem e tipografia | C2, confirmação dos estilos | O mesmo roteiro fica claramente diferente em cada um | a fazer |
| C4 | Construção | Etapa 4: painel inicial e Copiar pedido | C3 | A pessoa cria sem escrever instrução técnica | fazendo |
| C5 | Construção | Etapa 5: aprovação do roteiro | C4 | Mudanças chegam corretas ao Claude | fazendo |
| C6 | Construção | Etapa 6: estúdio final | C5 | Todo controle visível altera o vídeo | fazendo |
| C7 | Construção | Etapa 7: referências viram estilo salvo | C6 | O estilo funciona com outro tema | a fazer |
| C8 | Construção | Etapa 8: teste com usuários | C7 | Pessoas de fora concluem um vídeo só com os tutoriais | a fazer |
| C9 | Todas | Etapa 9: lançamento | C8, I2, M3 | Pagamento, licença e entrega testados | a fazer |
| P1 | Construção | Motion Machine: primeiros modelos de cena e de vídeo | C3 | Critérios da seção 17 | a fazer |

## Construção do Beemotion em paralelo (desde 26/12/2026)

Prazo da Vanessa: antes de quarta-feira, 30/12. Contratos entre as partes: `produto/CONTRATOS.md` e `produto/backend/API.md`.

| ID | Frente | Entrega | Pasta | Depende de | Situação |
|---|---|---|---|---|---|
| B1 | Motor e integração | Motor, três estilos, exportação e junção das partes em uma versão para Windows | `produto/motor/` | Teste da Vanessa no PC e no celular | parte 1: itens livres no motor; fazendo |
| B2 | Front-end | Painel inicial, aprovação do roteiro e editor (C4 a C6) | `produto/painel/` | Contrato do motor | parte 1: editor completo; fazendo |
| B3 | Aplicativo e fluxo do Claude | Servidor local, agentes, imagens, voz e pacote para Windows | `produto/app/` | Contratos do motor e do back-end | instalador 0.1.1 gerado, sem comprovação no Windows; pausada |
| B4 | Back-end | Login, licença, planos, créditos e administração | `produto/backend/` | Contas da Vanessa para ligar de verdade | no ar no Supabase (EUA), testado: login, licença e troca de computador; falta a conta de administração da Vanessa e ela decidir a região |
| B5 | Landing page | Página do Beemotion (M3) | `produto/landing/` | Textos (M2) e design (I2) | prévia pronta; adiada para o fim |

## Estilos do Beemotion (documento da Vanessa, 26/12/2026)

Fonte: `ESTILOS_DE_ANIMACAO_E_DESENHO.md`, que substitui a seção 9 da especificação. Lista geral do que falta nos painéis: `produto/painel/O-QUE-FALTA.md`.

| ID | Tarefa | Depende de | Pronto quando | Situação |
|---|---|---|---|---|
| E0 | Tela de escolha em três níveis, com 15 animações, 28 desenhos e opções | Nada | A Vanessa aprova | aprovada por enquanto em 26/12; Vanessa vai melhorar o visual depois |
| E1 | Painel e motor lendo cada estilo de um arquivo, com o campo `efeito` | E0 | Estilo novo entra sem mexer no painel | pronta |
| E2 | Pôster editorial (8), Tipografia animada (7), Colagem gráfica (3) | E1 | Critérios da seção 9 do documento | aguardando aprovação |
| E3 | Produto em camadas (4), Documentário 2.5D (2), Cartoon articulado (11), Animação clássica (14) e combinação Animação + produto | E2 | Critérios da seção 9 do documento | aguardando aprovação |
| E4 | Estilo Vox (1), Narrativa cinematográfica (6), Mascote (5) com a combinação Mascote + produto, Bonequinhos (13), Retrô anos 30 (12) | E3 | Critérios da seção 9 do documento | a fazer |
| E5 | SaaS (9), Flat motion (10) | E4 | Critérios da seção 9 do documento | a fazer |
| E6 | Clipe e sequência de imagens no motor, Blender pelo Claude, efeito programado pelo Claude e Cena 3D (15) | E3 | A peça feita no Blender toca na prévia e sai no MP4 | plano entregue, aguardando ok |
