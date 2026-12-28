# Estúdio de Motion: especificação completa dos dois projetos

- **Responsável:** Vanessa
- **Data:** 25/12/2026, atualizado em 26/12/2026
- **Situação:** planejamento concluído, nada construído ainda
- **Nomes:** Projeto 1 é **Beemotion**, no endereço beemotion.studio [DECIDIDO]. Projeto 2 é **Motion Machine**, nome que a Vanessa passou a usar em 26/12/2026, com verificações pendentes. Detalhes na seção 19.1

**Como ler este documento.** Cada item técnico tem um destes três status:

- **[DECIDIDO]**: a Vanessa pediu ou aprovou.
- **[PROPOSTA]**: sugestão do Claude, ainda sem aprovação explícita.
- **[TESTAR]**: depende de comprovação técnica antes de virar promessa.

---

## 0. Instruções para o Claude do novo projeto

1. Leia este documento inteiro antes de responder ou construir.
2. Responda em português do Brasil, de forma técnica e direta. Não bajule e não invente informações.
3. A liberação para começar é a Vanessa colar a mensagem da seção 24. A partir daí, três frentes trabalham em paralelo (seção 14.1), na ordem de construção da seção 14.
4. Não trate [PROPOSTA] nem [TESTAR] como fato consumado.
5. Os dois projetos serão feitos. O foco é o Projeto 1, e o Projeto 2 começa em paralelo.
6. Código, nome, visual e textos são próprios. Não copie o código, a marca, as imagens nem a interface exata do Reel Crew ou de outro kit.
7. Nunca peça senha ou chave de API no chat. Chaves ficam só no computador de cada usuário.
8. Vídeos de clientes nunca viram modelo da biblioteca.

---

## 1. Resumo

| | Projeto 1: Estúdio com Claude | Projeto 2: Modelos prontos |
|---|---|---|
| O que é | Painel visual ligado ao Claude do próprio usuário | Biblioteca de modelos de motion graphics editáveis |
| Quem cria o vídeo | O Claude, a partir do tema e das escolhas | A pessoa, trocando textos, cores e imagens |
| Precisa de Claude? | Sim, o do usuário, em plano pago | Não |
| Imagens | Automáticas no ChatGPT pelo Chrome, ou manuais | Copiar o prompt e gerar fora, ou comprar créditos e gerar ali na hora |
| Voz | ElevenLabs do usuário ou gravação própria | Gravação própria, chave própria do ElevenLabs ou créditos |
| Painel | Controles que alteram o vídeo de verdade, na hora | Os mesmos controles, sobre os modelos |
| Ponto de partida | Tema e escolhas no painel | Modelo de vídeo inteiro ou modelos de cenas |
| Resultado | Vídeo inédito do tema da pessoa | Vídeo personalizado sobre modelos prontos |

Os dois usam **o mesmo motor de animação** [PROPOSTA].

### Visão da Vanessa [DECIDIDO]

- Produto **multinacional**, com qualidade para vender em grande volume. A meta é faturar milhões de reais.
- Um editor que a pessoa abre, arrasta, edita e vê o resultado **em tempo real**, com a sensação do vídeo de referência.
- Marca forte, que fique na cabeça das pessoas: brand kit, marketing e SEO próprios.
- Site e aplicativo com bibliotecas de ponta. O que não existir pronto, criamos do zero.
- Responsivo: celular, tablet e notebook.

A meta de faturamento é objetivo, não previsão. Conta de referência: a R$ 97 por venda (valor só de exemplo), cada R$ 1 milhão bruto exige cerca de 10.310 vendas, antes de taxas, impostos, anúncios e reembolsos.

### Decisões de negócio

- O produto será **vendido**, não é só para uso da agência. [DECIDIDO]
- Preço **acessível**, primeiro no Brasil e depois em outros países. [DECIDIDO]
- Valor e forma de cobrança: em aberto.
- São **dois produtos independentes** para o público: nome, landing page, conteúdo e venda separados. Não serão apresentados como parte do mesmo grupo. [DECIDIDO]
- Internamente, os dois começam em um único Projeto do Claude, porque dividem o motor. O Projeto 2 ganha espaço próprio quando o Projeto 1 estiver funcionando. [PROPOSTA]
- Interface em português primeiro, com textos separados do código para facilitar tradução. [PROPOSTA]

---

## 2. Referência que originou o projeto

### Reel Crew, da Skale Out

- Site: https://learn.skaleout.com/crew
- É um kit gratuito para Claude Code. Baixa em zip, sem pagamento e sem exigir e-mail.
- Contém 12 agentes em arquivos de texto e uma página `studio.html`, aberta no Chrome.
- Agentes: scenes, voice, type, cutout, color, cuts, motion, camera, rhythm, sound, code, review.

**Fluxo deles:**

1. Baixar e descompactar a pasta.
2. Abrir a pasta no Claude Code.
3. Digitar `/reel-crew` e o tema.
4. Colar cada prompt no ChatGPT e salvar as imagens manualmente.
5. Gravar a voz, se quiser.
6. Arrastar a pasta para o estúdio, dar play e salvar o MP4 em 1080x1920.

**Pontos importantes:**

- Os cursores se movendo na tela são uma animação, não o trabalho dos agentes ao vivo.
- Segundo o site, o estúdio deles carrega a pasta, toca o vídeo, ajusta o tempo das palavras pela barra de espaço e salva o MP4. A página não descreve edição de cor, texto ou movimento: outras mudanças são feitas pelo Claude Code ou nos arquivos. O kit não foi aberto para confirmar.
- A cena do notebook na sala, vista no vídeo, não vem no kit.
- O fundo verde das imagens é proposital, e o estúdio o remove.
- O uso dos vídeos em negócios é permitido. O site não informa licença para revender o kit.
- A Skale Out é uma agência de marketing. A hipótese é que o kit atraia clientes e audiência, mas eles não afirmam isso.

**Não confundir** com o ReelCrew pago do reelcrew.io, que é outro produto.

### Análise do vídeo de referência

Arquivo analisado: 29,5 s, 720x1280, 30 fps. Os primeiros 5 s, aproximadamente, mostram a montagem acelerada. Depois o reel toca inteiro.

| Elemento | O que se vê |
|---|---|
| Estrutura | Um pôster por frase, com cerca de 1 a 3 s cada, e uma grade com várias imagens |
| Fundo | Alterna entre papel creme, preto quente e vermelho |
| Imagem | Objeto recortado, preto e branco com grão, sobre um círculo sólido |
| Texto | Entra palavra por palavra, saindo do desfoque |
| Hierarquia | Frase leve e palavra-chave maior, em negrito |
| Detalhes | Etiqueta pequena, marcas gráficas, linhas finas e palavra gigante ao fundo |
| Movimento | Zoom lento, objetos subindo, trocas rápidas com desfoque |
| Ritmo | Cerca de 129 BPM em medição automática (o código na tela mostra 120) |

**Visual da interface:** painéis escuros, destaque verde-limão, palco vertical à direita, linha do tempo embaixo, camadas, curva de animação, paleta, lista de agentes e cursores com etiquetas. O nosso segue essa linguagem de estúdio profissional, com identidade própria.

---

## 3. Concorrentes

| Produto | Preço visto em 25/12/2026 | O que tem | O que não apresenta |
|---|---|---|---|
| Reel Crew | Grátis | Estúdio visual, 12 agentes, estilo pôster | Vários estilos no kit, imagens automáticas, voz automática |
| itsflxkzy Reel Kit | US$ 37, único. Anuncia US$ 57 em 2/jan e US$ 97 em 9/jan | Impresso, 3D, pessoa falando, games, cortes; voz; revisão própria | Estúdio visual |
| Video Pipeline (TickrStore) | US$ 59 ou US$ 98, único | Muitos estilos, voz, aprovação de roteiro, nota de qualidade | Editor visual; a página não cita português |

- https://www.itsflxkzy.com
- https://tickrstore.com

Os números de visualização anunciados por eles não foram verificados.

**Outros a acompanhar**

- *Projeto 1:* motion-studio, aplicativo aberto sobre o Claude Code: https://github.com/Aleloca/motion-studio
- *Projeto 1:* **MotionClip** (https://motionclip.io), concorrente direto. Editor para Windows e Mac, US$ 50 em pagamento único, com a conta do Claude ou do Codex da própria pessoa. Edita gravações pela transcrição, tem notas presas ao quadro, modelos de referência e exportação transparente. Site em inglês.
- *Projeto 2:* ASAP Motion (https://asapmotion.co/templates/), GizzMotion (https://gizzmotion.com/templates/) e BudgetPixel Motion (https://budgetpixel.com/motion)

### Concorrente direto: Claude Motion, da própria Anthropic

- Recurso oficial que transforma um pedido em animação por código, com editor e exportação em MP4.
- Lançado em beta em 08/10/2026. As fontes consultadas em dezembro de 2026 informam que só está nos planos **Team e Enterprise**, e não em Free, Pro, Max ou Ultra.
- **Risco alto:** a Anthropic pode liberar para os planos individuais. Acompanhar antes do lançamento e a cada mês.
- **Como se diferenciar:** português, estilos com direção de arte, imagens do ChatGPT, voz sincronizada, aprovação do roteiro, vídeo vertical para redes e modelos prontos sem Claude.
- **Nome:** não usar "Claude" no nome nem algo que pareça "Claude Motion".

### O que incorporar

- Vários estilos no mesmo produto. [DECIDIDO]
- Voz automática com ElevenLabs. [DECIDIDO]
- Aprovação do roteiro antes de gerar voz e imagem. [DECIDIDO]
- O Claude olha os próprios quadros e corrige os piores momentos. [DECIDIDO]

### Nosso diferencial

1. Painel inicial de escolhas, antes de ir ao Claude.
2. Interface em português.
3. Imagens geradas automaticamente no ChatGPT do usuário.
4. Aprovação do roteiro em formato visual.
5. Edição por cena, com mudanças simples na hora, sem Claude.
6. Estilos copiados de vídeos de referência.
7. Painel em que os controles alteram o vídeo de verdade, nos dois projetos (seção 6.8). [DECIDIDO]
8. Modelos de cenas para montar o próprio vídeo, no Projeto 2 (seção 16.1). [DECIDIDO]

---

# PROJETO 1: BEEMOTION, ESTÚDIO COM CLAUDE

## 4. O que a pessoa recebe

- Uma **pasta** para baixar, que ela abre no **Claude Code** (aba Code do app do Claude no computador, ou terminal). [PROPOSTA, baseada no fluxo aprovado]
- As instruções dos agentes para o Claude e o **aplicativo do Beemotion**, com o painel e o editor (seção 7). No primeiro teste, o painel abre no Chrome por um servidor local.
- **Vídeos de instrução** ensinando a instalar, conectar o Claude ao Chrome, autorizar o uso do ChatGPT e configurar o ElevenLabs. [DECIDIDO]

O painel é uma página com código próprio. Ele não chama o Claude. A comunicação acontece pela pasta e por pedidos que a pessoa copia e cola na conversa. [DECIDIDO]

Um chat do Claude dentro do aplicativo foi considerado em 26/12/2026 e **descartado**. Fica o fluxo original.

### Requisitos do usuário

- Computador com Google Chrome.
- Claude em plano pago, com Claude Code.
- Extensão Claude in Chrome, para as imagens automáticas.
- Conta no ChatGPT. O plano gratuito tem limite de imagens.
- ElevenLabs com chave de API, **ou** gravação da própria voz.

## 5. Fluxo completo [DECIDIDO]

**Fase 1: painel inicial**

1. A pessoa abre o painel e escolhe estilo, desenho, paleta, fontes, tempo e referências.
2. Escreve o tema.
3. Clica em **Copiar pedido**.

**Fase 2: roteiro**

4. Cola o pedido na conversa do Claude.
5. O Claude escreve o roteiro e salva na pasta.
6. O painel mostra o roteiro cena por cena.
7. A pessoa marca todas as mudanças no painel e clica **uma única vez** em Copiar mudanças.
8. Cola no Claude, e o roteiro novo aparece no painel. Repete até aprovar.

**Fase 3: produção.** Só começa depois do roteiro aprovado, para não gastar créditos à toa.

9. O Claude gera as imagens no ChatGPT pelo Chrome, baixa e organiza na pasta.
10. O Claude gera a voz no ElevenLabs, ou usa a gravação da pessoa.
11. O Claude monta a receita do vídeo, revisa os próprios quadros e corrige os piores.

**Fase 4: estúdio final**

12. O painel monta e toca o vídeo.
13. A pessoa escolhe **Aprovado** ou **Quero mudanças**.
14. Se aprovar, o MP4 é gerado e baixado.
15. Se quiser mudanças, o painel mostra as cenas. Ela clica em cada uma e ajusta.
16. O que for simples muda na hora. O resto entra em **um único pedido** para o Claude.
17. O painel mostra a nova versão, e o ciclo se repete até aprovar.

Não é necessário zip entre as fases. O Claude salva direto na pasta e o painel lê a mesma pasta. [PROPOSTA apresentada na conversa]

## 6. Telas do painel

### 6.1 Início e conexões

- Escolher a pasta do projeto.
- Verificação do que está pronto: pasta, Claude, Chrome, ChatGPT e voz. O painel só mostra como certo aquilo que consegue conferir. O restante é uma lista marcada pela pessoa ou pelo Claude.
- Links para os vídeos de instrução.
- Lista de vídeos já criados.

### 6.2 Criação (fase inicial)

| Controle | Opções |
|---|---|
| Tema | Texto livre, ou roteiro próprio colado |
| Objetivo | Vender, ensinar, divulgar, contar história [PROPOSTA] |
| Estilo de animação | Seção 9 |
| Estilo de desenho | Seção 9 |
| Paleta | Prontas ou personalizada, com aviso de contraste |
| Fontes | Pares prontos de título e texto, ou fonte enviada |
| Estilo de texto | Palavra por palavra, bloco, palavra gigante, legenda |
| Formato do vídeo | Vertical 9:16, quadrado 1:1, retrato 4:5 e horizontal 16:9 [DECIDIDO ter vários; PROPOSTA de lista] |
| Duração média | 15, 30, 45, 60, 90 s, 3 min ou valor livre [DECIDIDO escolher; PROPOSTA de valores] |
| Mascote | Nenhum, um já salvo ou criar novo (seção 6.14) |
| Referências | Vídeos e imagens da biblioteca |
| Imagens | Automáticas no ChatGPT, ou manuais |
| Voz | Biblioteca de vozes do ElevenLabs com amostra para ouvir, gravação própria ou sem voz (seção 6.15) |
| Quem fala | Narrador, mascote e personagens, cada um com nome e voz (seção 6.15) |
| Marca | Logo, @ e chamada final [PROPOSTA] |

A tela mostra uma **prévia animada** do estilo escolhido, sem gastar Claude. [PROPOSTA]

Botão final: **Copiar pedido**.

**Formato e duração**

- O formato é escolhido antes do roteiro, porque muda enquadramento, tamanho do texto e quantidade de elementos por cena.
- A duração é uma média. O Claude ajusta as falas para chegar perto dela, e o painel mostra o tempo previsto do roteiro antes da aprovação.
- Vídeo mais longo pede mais cenas, imagens e voz, e consome mais do plano da pessoa. O painel mostra a quantidade prevista de cenas e imagens. [PROPOSTA]
- Passar um vídeo pronto para outro formato exige reorganizar cada cena. Cada modelo de cena precisa ter uma composição por formato. Não prometer conversão com um clique antes do teste. [TESTAR]
- Ordem: vertical primeiro, horizontal depois, e os demais em seguida. [PROPOSTA]

### 6.3 Aprovação do roteiro

Cartões por cena com: número, tempo, fala, texto na tela, palavra em destaque, imagem prevista e movimento.

Em cada cartão, a pessoa pode:

- marcar "gostei";
- escolher uma sugestão pronta: trocar frase, encurtar, deixar mais direto, mudar imagem, remover cena, juntar com a próxima;
- escrever livremente.

No rodapé: **Copiar mudanças (N)** ou **Copiar aprovação**.

**Roteiro sem sair do painel** [EM ANÁLISE, ideia da Vanessa]

| Caminho | Como funciona | Prós e contras |
|---|---|---|
| A. Pelo Claude | Copiar pedido, colar no Claude e aprovar no painel | Já definido. Não exige servidor nem cobrança nossa. Pede uma ida ao Claude |
| B. Por API, com créditos | O painel gera três opções de roteiro. A pessoa escolhe, edita e aprova ali. O pedido vai ao Claude com o roteiro **já aprovado** | Mais rápido. Exige servidor, conta e cobrança também no Projeto 1 |
| C. Pelo Claude Code instalado no computador | O servidor local chama o Claude Code da pessoa e o roteiro aparece no painel | Sem copiar e colar e sem API nossa. Só usar se as regras da Anthropic permitirem em produto vendido [TESTAR e confirmar] |

**Recomendação** [PROPOSTA]: lançar com o caminho A e criar o serviço de roteiro no Projeto 2 (seção 16.5), que precisa dele de qualquer forma. Depois, ligar o caminho B ao Projeto 1 como opcional. Em todos os caminhos, voz, imagens e vídeo final só começam **depois** do roteiro aprovado.

### 6.4 Imagens

- Lista de imagens com situação: pendente, gerada, com problema.
- No modo manual: botão para copiar cada prompt e área para soltar o arquivo.
- Remoção automática do fundo verde, com ajuste de intensidade.
- Botão para marcar uma imagem a refazer.

### 6.5 Estúdio final

- **Palco** vertical com o vídeo.
- **Linha do tempo** com cenas, textos, imagens, movimento, som e voz.
- **Painel da cena:** texto, destaque, cores, posição X e Y, escala, rotação, opacidade, duração, curva e entrada.
- **Camadas** da cena.
- **Áudio:** volume de voz, trilha e efeitos.
- Desfazer e refazer.
- Todos os controles seguem a regra da seção 6.8: mexeu, o vídeo muda.
- Edição por arrastar direto no palco, conforme a seção 6.9.
- Botões **Quero mudanças** e **Aprovado, baixar vídeo**.

### 6.6 O que muda na hora e o que vai para o Claude

| Na hora, no painel | Vai no pedido ao Claude |
|---|---|
| Texto na tela | Nova fala com voz do ElevenLabs |
| Cor e paleta | Imagem nova ou refeita |
| Fonte | Cena reescrita ou cena inédita |
| Duração e ordem das cenas | Mudança de narrativa |
| Posição, escala e rotação | Estilo que o motor ainda não tem |
| Movimento, câmera, transição e curva | Novo estilo a partir de referência |
| Volume e efeitos | |

Atenção: mudar um texto na tela **não muda a narração**. Se o texto corresponde a uma fala, o painel avisa e oferece incluir a nova voz no pedido.

### 6.7 Biblioteca de referências

A pessoa envia vídeos ou imagens. Cada um vira um **estilo salvo e reutilizável**. Ver seção 10.

### 6.8 Painel que funciona de verdade, nos dois projetos [DECIDIDO]

Todo controle mostrado no painel precisa **alterar o vídeo de verdade**. Nada de controle decorativo.

**Como funciona** [PROPOSTA]

1. O vídeo é descrito por uma receita (seção 7), e não por código solto.
2. Cada controle está ligado a um valor dessa receita.
3. Ao mexer no controle, o painel grava o novo valor e o motor redesenha o palco na hora.
4. O MP4 é exportado a partir da mesma receita. O que aparece na prévia é o que sai no arquivo.

O painel altera os **valores** que o motor usa. Ele não reescreve o código do motor.

**Controles**

| Grupo | O que a pessoa altera |
|---|---|
| Movimento | Tipo de entrada e saída, direção, intensidade, velocidade, atraso entre elementos e curva |
| Câmera | Aproximar, afastar, deslocar, tremor e intensidade |
| Transição | Tipo e duração |
| Texto | Conteúdo, fonte, tamanho, destaque, posição e forma de aparecer |
| Cor | Paleta do vídeo inteiro ou cor de uma única cena |
| Imagens | Trocar arquivo, posição, escala, rotação, recorte e tratamento |
| Cena | Duração, ordem, duplicar, remover e trocar o modelo da cena |
| Som | Volume da voz, da trilha e dos efeitos, e tempo das palavras |

**Regras** [PROPOSTA]

- A mudança pode valer para **esta cena** ou para o **vídeo inteiro**.
- Cada controle tem limite mínimo e máximo, para a pessoa não quebrar a composição.
- Há desfazer, refazer e voltar ao original.
- Um controle só aparece se funcionar naquela cena.
- Trocar a duração de uma cena com voz avisa se a fala não couber.

**Limite:** o painel combina o que o motor já sabe fazer. Um movimento ou estilo inexistente precisa ser programado: pelo Claude no Projeto 1, ou por nós no Projeto 2.

**[TESTAR]:** velocidade da prévia em computador comum, com várias imagens e efeitos ao mesmo tempo.

### 6.9 Editor de arrastar, em tempo real [DECIDIDO]

A pessoa mexe direto no palco, sem depender só de campos e números:

- arrastar, girar e redimensionar textos, imagens e formas;
- soltar uma imagem no palco para adicionar ou trocar;
- editar o texto clicando nele;
- reordenar cenas e mudar a duração arrastando na linha do tempo;
- ver o vídeo mudar enquanto mexe.

**Detalhes** [PROPOSTA]: guias de alinhamento, encaixe automático, área segura visível, seleção de vários elementos, atalhos de teclado e salvamento automático.

O que se arrasta no palco grava os mesmos valores dos controles da seção 6.8. Vale para os dois projetos.

**[TESTAR]:** manter a prévia fluida enquanto se arrasta, também no celular.

### 6.10 Experiência do editor nas duas fases, nos dois projetos

Editor visível e funcionando nas duas fases: [DECIDIDO]. O desenho abaixo é [PROPOSTA], apoiado na documentação pública de Jitter, Figma Motion e Descript e nas regras de acessibilidade WCAG 2.2. CapCut, Canva, Rive, Cavalry e After Effects não foram analisados.

**Computador**

| Área | Conteúdo |
|---|---|
| Topo | Nome, desfazer, refazer, situação do salvamento e exportar |
| Esquerda | Cenas e camadas |
| Centro | Palco vertical com área segura |
| Direita | Conteúdo, estilo e movimento do item selecionado |
| Base | Linha do tempo. Curva livre só no modo avançado |

**Celular:** palco fixo em cima, reprodução abaixo, cenas em faixa e barra com Texto, Imagem, Cores, Movimento e Tempo. Cada item abre uma gaveta que não cobre o palco.

**Fase 1: montando o vídeo**

- *Projeto 1:* abre com um exemplo animado, nunca vazio. Cada escolha de estilo, desenho, paleta, fonte e tempo muda a prévia na hora, com o aviso "Prévia: o resultado final pode variar". Depois vem o resumo e o Copiar pedido.
- *Projeto 2:* escolher modelo ou estilo, escolher e ordenar cenas, preencher textos e imagens e seguir para a edição, sempre com a prévia na frente.

**Fase 2: vídeo pronto**

1. Abre na primeira cena, com três dicas curtas que podem ser puladas.
2. Um clique seleciona. Dois cliques editam o texto no palco.
3. Trocar imagem mantém enquadramento e movimento.
4. Movimento em três grupos: entrada, ênfase e saída, com intensidade e duração. A prévia usa o conteúdo da própria pessoa.
5. Tudo entra no desfazer, com opção de voltar ao original.
6. Uma nova geração do Claude nunca apaga as edições da pessoa.

A fase 2 exige que o vídeo venha como receita estruturada. Só o MP4 não permite editar camadas.

**Cursores com nome se movendo**

Nossa versão tem função real. São três usos, sempre identificados:

- **Andamento:** o Claude grava `status.json` a cada etapa, e o cursor só se move quando chega evento novo. Sem novidade, ele para e mostra "Aguardando atualização".
- **Tutorial:** um cursor "Guia" mostra onde clicar e espera a pessoa.
- **Replay da criação:** repete etapas já concluídas. Também serve para vídeos de marketing.

```json
{"seq": 12, "etapa": "animar_textos", "rotulo": "Animando textos",
 "alvo": "cena2.titulo", "estado": "em_andamento", "feito": 3, "total": 8}
```

**Metas para medir**

- Prévia a 60 quadros por segundo no computador e no mínimo 30 no celular.
- Mudança visível em até 100 ms.
- Se travar, reduzir a qualidade da prévia, nunca a do MP4.
- Áreas de toque de 44 px no celular e no mínimo 24 px no computador.
- Toda ação de arrastar tem alternativa por clique e por teclado.
- Teste com cinco pessoas leigas: quatro devem trocar texto e imagem e exportar em até cinco minutos, sem ajuda.

**Evitar:** quadros-chave logo de início, prévia e exportação com motores diferentes, progresso falso e cópia da aparência de concorrentes.

### 6.11 Reprodutor próprio, inclusive no celular [DECIDIDO]

- Miniplayer com a nossa identidade, na landing page, na galeria de modelos e na prévia. Referência citada pela Vanessa: um reprodutor que já começa a tocar no celular.
- Começa sozinho sem som e oferece um botão visível de ativar o som. É o comportamento que os navegadores costumam permitir. [PROPOSTA]
- Início automático **com** som depende do navegador e do aparelho. [TESTAR] Se for bloqueado, usar o primeiro toque da pessoa.
- Tocar vídeo com som no celular é diferente de **gerar** o MP4 no celular. A exigência de versão da seção 18.2 vale só para gerar.

### 6.12 Nota no quadro [DECIDIDO, só no Projeto 1]

A pessoa pausa o vídeo, clica em um ponto e escreve o que quer mudar naquele momento. A nota guarda o tempo, a cena e o elemento.

- Todas as notas entram no **mesmo pedido único** copiado para o Claude.
- O Claude muda só o trecho marcado e marca a nota como resolvida.
- A pessoa confere, aceita ou reabre.

Exportar a linha do tempo para o Premiere foi avaliado e **recusado** pela Vanessa.

### 6.13 Módulo Editar seu vídeo [Ideia da Vanessa para o Projeto 1; funcionamento em PROPOSTA]

A pessoa envia um vídeo que já gravou. O Claude prepara os cortes, e o estúdio coloca motion graphics por cima.

**Divisão do trabalho**

| Quem | O que faz |
|---|---|
| Ferramentas locais, acionadas pelo Claude | Copiam o vídeo para a pasta, criam uma versão leve para a prévia, transcrevem a fala com o tempo de cada palavra e detectam silêncios |
| Claude | Lê a transcrição, sugere cortes, escolhe onde entram títulos, imagens, destaques e zoom, e escreve a receita |
| Painel | Toca o vídeo já cortado, com as animações por cima, e deixa a pessoa ajustar tudo |

**Os cortes não ficam gravados no vídeo.** A receita guarda o começo e o fim de cada trecho, e o painel pula o que foi cortado. A gravação original nunca é alterada, e qualquer corte pode ser desfeito ou ajustado sem chamar o Claude. O corte definitivo acontece só na exportação.

**Fluxo**

1. A pessoa escolhe **Editar seu vídeo**, envia a gravação e define estilo, paleta, fontes, formato e intensidade das animações.
2. Copia o pedido para o Claude.
3. O painel mostra a **transcrição com os cortes sugeridos**. Clicar em uma frase corta ou devolve o trecho.
4. Aprovados os cortes, o Claude monta as animações.
5. A pessoa ajusta no editor, deixa notas nos quadros e exporta.

**Primeira versão:** uma pessoa falando para a câmera, vídeo de até 3 minutos, cortes de silêncio e erros, legenda animada, títulos, imagens de apoio, destaques, zoom e trilha.

**Depois:** várias gravações, texto atrás da pessoa, troca de fundo e vídeos longos.

**Exemplo na receita**

```json
{
  "gravacao": { "arquivo": "gravacao/original.mov", "previa": "gravacao/leve.mp4" },
  "trechos": [ { "de": 1.20, "ate": 8.45 }, { "de": 10.10, "ate": 17.80 } ],
  "camadas": [
    { "tipo": "titulo", "texto": "3 erros comuns", "inicio": 0.4, "duracao": 2.2, "entrada": "subir-desfoque" }
  ]
}
```

**Limites e pontos a testar** [TESTAR]

- Vídeo de celular pode vir em formato que o navegador não abre bem, com rotação ou taxa de quadros variável. A versão leve resolve a prévia. A exportação precisa usar o original em boa qualidade.
- Sincronia entre voz, cortes e animações.
- Tempo de preparo e espaço em disco.
- Transcrição: ElevenLabs com a chave da pessoa, ou programa local gratuito. Comparar qualidade em português.
- O Claude analisa a transcrição e alguns quadros. Ele não assiste ao vídeo inteiro, então pode errar em cortes que dependem de gesto ou expressão.
- O vídeo fica no computador. Transcrição externa envia o áudio ao serviço escolhido, e os quadros analisados vão para o Claude. Avisar a pessoa.

**Ordem sugerida:** construir depois que o circuito principal e o editor estiverem funcionando, porque usa a mesma linha do tempo e o mesmo motor.

### 6.14 Criar mascote [DECIDIDO no Projeto 1; funcionamento em PROPOSTA]

A pessoa cria um mascote próprio, com aparência constante, e o usa em vários vídeos.

**Perguntas guiadas**

1. O que é: animal, pessoa, objeto ou criatura?
2. Para qual marca ou assunto, e com qual personalidade?
3. Quais cores, roupas e acessórios? Tem algo que não pode faltar?
4. Qual estilo de desenho? Mostrar opções visuais.
5. Qual estilo de movimento: suave, elástico, recortado ou quadro a quadro?
6. Tem uma referência? O painel **recomenda enviar uma foto ou desenho**, mas não obriga.

**Como a imagem é gerada**

| Caminho | Funcionamento |
|---|---|
| Automático | O Claude leva o pedido e a referência ao ChatGPT pelo Chrome |
| Manual | O estúdio entrega um **pacote do mascote**, com prompt, referência e lista de poses, para a pessoa usar no GPT |
| Créditos | Geração por API, com o mesmo serviço da seção 16.2. No Projeto 1, usa a conta e a licença da seção 7 |

**Sobre o zip:** baixar tudo em um zip é prático, mas é preciso testar se o ChatGPT usa a foto que está dentro dele como referência de imagem. O caminho mais seguro é **anexar a foto direto** e colar o prompt. Entregar os dois: o zip e um botão de copiar prompt. [TESTAR]

**Etapas**

1. O GPT gera de duas a quatro opções. A pessoa aprova **uma**.
2. A aprovada vira a imagem-base e é anexada em todos os pedidos seguintes.
3. São geradas as poses: neutro, feliz, surpreso, pensando, apontando, acenando e comemorando.
4. O fundo é removido, e a pessoa confere se o mascote continuou igual em todas. Pose diferente é refeita.
5. O mascote é salvo na biblioteca com nome, regras visuais e poses.

**Como ele ganha movimento**

- O GPT gera **imagens paradas**. A animação é feita pelo nosso motor.
- **Primeira versão:** troca de poses, entrada, pulo, balanço, respiração, aceno simples, piscar e saída.
- **Segunda versão:** partes separadas (cabeça, braços, olhos e boca) para gestos melhores e boca acompanhando a voz. [TESTAR]
- Caminhar, girar e gestos complexos não entram na promessa inicial.
- A pessoa vê as animações do mascote em prévia antes de usá-lo no vídeo.

**No vídeo**

- O pedido copiado para o Claude já inclui o mascote. Como a pasta é a mesma, o Claude lê imagens, poses e regras sem novo envio nem zip.
- O roteiro indica em quais cenas ele aparece, com qual pose e em qual movimento.
- No editor, ele é um elemento como os outros: arrastar, trocar pose, tamanho, tempo e animação.

```
mascotes/
└── nome-do-mascote/
    ├── mascote.json     regras visuais, cores e personalidade
    ├── base.png
    ├── referencia/      foto enviada pela pessoa
    ├── poses/
    └── animacoes.json   movimentos disponíveis
```

**Limites**

- Não copiar personagem conhecido nem mascote de outra marca.
- Foto de pessoa real só com autorização dela. No caso de criança, com autorização do responsável.
- A foto de referência vai para o serviço que gera a imagem. Avisar antes do envio.
- A constância do desenho entre poses é o maior risco. Testar com cinco mascotes diferentes antes de anunciar.

### 6.15 Biblioteca de vozes e personagens, nos dois projetos [DECIDIDO]

**Objetivo:** a pessoa escolhe tudo antes, e o vídeo volta o mais perto possível do que ela quer. A escolha da voz deixa de ser uma ida extra ao Claude.

**Biblioteca**

- Cartões com nome, amostra em áudio, idioma, sotaque, gênero, idade aparente e estilo. Filtros e favoritos.
- Todas as vozes falam a **mesma frase**, já gravada, para facilitar a comparação. Sugestão: "Toda boa ideia merece ganhar movimento. Vamos contar a sua?" [PROPOSTA]
- Ouvir a amostra não gasta créditos, porque o áudio já está pronto.
- É uma **minibiblioteca**, com algumas alternativas de voz, e não o catálogo completo. [DECIDIDO] Sugestão: 20 a 30 vozes, com prioridade para as brasileiras. [PROPOSTA]
- Opção de usar outra voz da conta da pessoa pelo identificador.

**Quem fala no Beemotion**

1. Começa com **Narrador**.
2. O botão **+** adiciona personagens, quantos a pessoa quiser. O nome é opcional: sem nome, fica "Personagem 1", "Personagem 2".
3. O mascote salvo (seção 6.14) pode ser ligado a um personagem.
4. Cada um recebe uma voz. O painel avisa quando dois têm a mesma.
5. O pedido vai para o Claude com nomes, vozes e papéis definidos. O roteiro já volta dividido por quem fala.
6. No cartão de cada cena, a pessoa pode trocar quem fala antes de aprovar.

O número de personagens é livre, mas vídeo curto com muita gente falando fica confuso. O painel avisa, sem impedir. [PROPOSTA]

**Quem fala no Motion Machine**

- Cada modelo já define quantas vozes tem e o papel de cada uma. A pessoa só escolhe a voz e, se quiser, o nome.
- Uma cena de diálogo só aparece em modelos preparados para ela.
- No modelo montável, as vozes valem para o vídeo inteiro. A cena nova usa as que já foram escolhidas.

**Técnica**

- Gerar o áudio **fala por fala**. Mudou uma frase, só ela é refeita. Isso também evita o limite de 10 vozes diferentes por pedido do recurso de diálogo do ElevenLabs.
- O recurso de diálogo pode soar mais natural em conversas. Comparar os dois caminhos. [TESTAR]

```
"vozes": [
  { "id": "narrador", "nome": "Narrador", "voz": "ID_DA_VOZ" },
  { "id": "p1", "nome": "Lia", "voz": "ID_DA_VOZ", "mascote": "nome-do-mascote" }
]
```

**Regras do ElevenLabs que afetam o produto** (consultadas em 26/12/2026)

- As vozes da biblioteca **não funcionam pela API no plano gratuito**. Com chave própria, a pessoa precisa de plano pago.
- O plano gratuito não inclui uso comercial e exige crédito ao ElevenLabs. Os planos pagos incluem uso comercial.
- As vozes padrão antigas têm fim anunciado para **31/12/2026**. Não montar a seleção com elas.
- O painel confere se a chave aceita a voz escolhida **antes** de aprovar o roteiro. Se uma voz deixar de existir, sugere outra parecida e pede confirmação.
- **Uso das amostras na minibiblioteca:** liberado, conforme verificação feita pela Vanessa em 26/12/2026. Não é pendência e não precisa ser pesquisado de novo. [DECIDIDO]

### 6.16 Como a pessoa pede alterações [DECIDIDO]

| | Beemotion | Motion Machine |
|---|---|---|
| Ajuste simples | Na hora, no editor | Na hora, no editor |
| Mudança em um ponto do vídeo | Nota no quadro ou na cena | Controles da cena e botão de refazer |
| Pedido livre | Campo **Quero mudar**, com texto aberto, no mesmo pedido único | Tudo pela tela. Texto, imagem e voz podem ser refeitos por item |
| Quem executa | O Claude, só no que o editor não faz | Editor e geração com créditos ou material da pessoa. **Nunca exige o Claude** |

No Motion Machine, um campo de pedido livre com IA pode vir depois. Ele só mexeria em controles que já existem no modelo e mostraria a mudança antes de aplicar. [PROPOSTA]

## 7. Arquitetura técnica [PROPOSTA]

```
estudio/
├── LEIA-ME.md
├── CLAUDE.md                  instruções gerais do Claude
├── .claude/
│   ├── skills/                comando principal e etapas
│   └── agents/                um arquivo por agente
├── abrir-estudio.cmd          atalho para abrir o painel
├── servidor/                  servidor local
├── painel/                    painel inicial e estúdio final, já compilados
├── motor/                     animação, desenho, som e exportação
├── estilos/                   estilos prontos (JSON)
├── referencias/               vídeos enviados e fichas de estilo
├── mascotes/                  mascotes salvos, com poses e regras
├── ferramentas/               voz, análise de vídeo, verificação
├── .env                       chaves do usuário (nunca compartilhar)
└── videos/
    └── 2026-12-25-nome/
        ├── pedido.json        escolhas do painel
        ├── roteiro.json       roteiro e versão
        ├── imagens.json       prompts e situação
        ├── imagens/
        ├── audio/             voz e tempos das palavras
        ├── video.json         receita final, escrita pelo Claude
        ├── ajustes.json       mudanças da pessoa, escritas pelo painel
        ├── revisao.json       problemas achados e corrigidos
        └── saida/
```

**Regra para evitar conflito:** o Claude escreve `video.json` e o painel escreve `ajustes.json`. O motor aplica os ajustes sobre a receita. Assim, nenhum apaga o trabalho do outro.

### Ligação do painel com a pasta: servidor local [PROPOSTA]

O painel abre em um endereço local do próprio computador (`127.0.0.1`), e não por duplo clique no HTML. Em teste no Chrome 159, em Linux, o arquivo aberto direto bloqueou a leitura de arquivos vizinhos e dos pixels de imagens locais, o que inviabiliza editor e exportação. No endereço local, funcionou.

1. O Claude Code inicia um servidor pequeno em Node e abre o Chrome.
2. O servidor lê e grava a pasta e avisa o painel quando o Claude altera algo.
3. Um atalho reabre tudo com dois cliques.
4. O painel já vai compilado. O cliente não instala dependências.
5. Se faltar Node, o Claude pede permissão para instalar. Reserva: versão portátil dentro da pasta.

**Segurança:** aceitar conexão só do próprio computador, com código de sessão, checagem de origem e acesso limitado à pasta do projeto.

**[TESTAR] no Windows:** avisos do sistema, antivírus, porta ocupada, pastas com acento e OneDrive.

### Beemotion online ou baixado [DECIDIDO: iniciar com o baixado]

> **Existem as duas opções: online e baixado. Optamos por iniciar com a opção BAIXADO, com login, licença e internet obrigatória.**
>
> Decisão de 26/12/2026, da Vanessa com o Eduardo.
>
> A opção não escolhida **continua documentada aqui**, para uso futuro. Não apagar nenhuma das duas depois da decisão. [DECIDIDO]

O Motion Machine é **online** [DECIDIDO]. O Beemotion começa **baixado**, como aplicativo para Windows. Os caminhos comparados ficam registrados:

| | A. Só baixado | B. Só online | C. Misto, com licença |
|---|---|---|---|
| O que a pessoa instala | O estúdio inteiro | Só as instruções do Claude | Um conector pequeno e as instruções do Claude |
| Claude abre o estúdio já ligado ao vídeo | Sim | Abre o site, mas a pessoa escolhe a pasta. O Chrome pode lembrar a permissão | Sim |
| Tela atualiza quando o Claude termina | Sim | Possível, checando a pasta autorizada [TESTAR] | Sim |
| Assinatura | Só com licença | Pelo login | Pelo login, com licença no computador |
| Atualizações | Nova versão a baixar | Imediatas | Automáticas ao abrir |
| Facilidade de repassar | Alta sem licença | Baixa | Média: a cópia para quando a licença vence |
| Sem internet | Não abre, por escolha: o login é obrigatório | Não funciona | Não abre, pelo mesmo motivo |
| Navegador | Mais flexível | Chrome ou Edge no computador | Mais flexível |

**Caminho C, guardado como alternativa**

1. A pessoa assina, entra na conta e instala o conector uma vez.
2. O Claude termina o vídeo e chama o conector.
3. O conector confere login e licença, baixa a versão atual do estúdio e abre em `127.0.0.1`, já com o vídeo montado.
4. Estilos, vozes, modelos de cena e créditos vêm da conta, no servidor.
5. Vídeos, imagens e gravações continuam no computador da pessoa.

O conector entrega a tela a partir do próprio computador. Evitar que uma página pública converse diretamente com o `127.0.0.1`: desde o Chrome 142, isso exige uma permissão extra da pessoa.

O Claude no Chrome pode abrir um site, mas a janela de escolher pasta é do Windows. Não contar com ele para clicar nela. [TESTAR]

**Ligação do online com o Claude** [ideia da Vanessa, a testar]

- **Conector MCP:** o Beemotion oferece um conector, e a própria pessoa o autoriza no Claude dela. O Claude envia roteiro, cenas e imagens ao estúdio online. O site não recebe a senha nem entra na conta do Claude. [TESTAR e confirmar regras]
- Testar envio de imagens e áudios pesados e quais planos do Claude aceitam conector próprio.
- **Reserva:** o Claude salva tudo em uma pasta padrão, com data, vídeo e assets. A pessoa arrasta a pasta para o estúdio.

### Opção baixada: aplicativo com login [OPÇÃO ESCOLHIDA, requisitos da Vanessa e do Eduardo]

**O que a pessoa vê**

1. Compra no site e recebe a licença na conta.
2. Baixa e instala o Beemotion.
3. Faz login em uma tela do próprio aplicativo, com e-mail ou Google.
4. A licença da compra é conferida e ligada àquele computador.
5. O Claude termina o vídeo e abre o aplicativo já na pasta certa, com o vídeo montado.

**Partes do sistema**

| Parte | Função |
|---|---|
| Aplicativo para Windows | Estúdio, login, leitura da pasta e exportação |
| Site do Beemotion | Venda, conta, licença, computador ativo e créditos |
| Back-end próprio | Único caminho para licença, créditos, transações, geração e atualizações |
| Supabase | Banco de dados, contas e avisos em tempo real, o mesmo para site e aplicativo |
| Área de administração | Clientes, planos, licenças, computadores, créditos, versões, configurações e bloqueios |
| GitHub privado | Código e publicação das versões |

**Tabelas iniciais** [PROPOSTA]: perfis, planos, assinaturas, licenças, computadores, trocas de computador, carteira de créditos, movimentações, versões, configurações e registro de ações administrativas.

**Internet obrigatória** [DECIDIDO]

- Sem login e sem internet, o aplicativo não abre. O Claude também depende de internet, então não há perda relevante.
- Se a conexão cair no meio do uso, salvar o trabalho no computador, avisar e tentar de novo por alguns minutos antes de bloquear. [PROPOSTA]
- Mudança de assinatura, licença e saldo chega em tempo real. O arrastar e a prévia continuam locais, para o editor não ficar lento.

**HWID e troca de computador** [DECIDIDO]

1. O identificador do computador fica ligado à conta, junto com o e-mail e a licença.
2. Se o aplicativo abrir com identificador diferente, a sessão é desfeita.
3. A pessoa faz login de novo, e o computador novo substitui o antigo na conta.
4. O antigo perde o acesso na mesma hora. **Só um fica ativo.**
5. Ela também pode liberar o computador pela conta, no site.

Como o novo login faz a troca, duas pessoas poderiam dividir a mesma conta revezando. Para evitar: **limite de 2 trocas de computador por mês** [DECIDIDO], com aviso por e-mail a cada troca e liberação extra pelo suporte. [PROPOSTA]

Guardar o identificador embaralhado (hash), nunca os números de série originais.

**Atualizações pelo GitHub**

- O repositório é privado, e **nenhuma chave do GitHub vai dentro do aplicativo**, porque poderia ser extraída.
- O GitHub monta a versão. O back-end confere a licença e entrega um link temporário ao aplicativo.
- Toda atualização é assinada, e o aplicativo confere a assinatura antes de instalar.
- O back-end define a versão mínima. Versão antiga demais precisa atualizar para continuar.
- Se a atualização falhar, volta para a anterior.

**Proteção**

- Empacotar e embaralhar o código dificulta a cópia, mas não a torna impossível: para rodar, o programa precisa ser aberto no computador da pessoa.
- O que tem valor fica no servidor: créditos, geração, estilos novos, licença e transações.
- Chave secreta do Supabase só no back-end. No aplicativo, apenas a chave pública, com regras de acesso por linha em todas as tabelas.
- O aplicativo nunca decide sozinho o saldo nem o plano.
- **Não prometer que é impossível piratear.**

**A decidir ou testar**

- Tecnologia do aplicativo: comparar Electron e Tauri quanto a exportação em MP4, desempenho, tamanho e atualização. [TESTAR]
- Login com Google pelo navegador do computador, com retorno ao aplicativo. O Google restringe login dentro de janelas embutidas. [TESTAR]
- Certificado de assinatura para Windows, para reduzir alertas de segurança na instalação. Tem custo a levantar.
- Como o Claude abre o aplicativo: endereço próprio, como `beemotion://`, ou comando local. [TESTAR]
- Versão para Mac fica para depois. [PROPOSTA]

### Licença do Beemotion [DECIDIDO]

**Regra da Vanessa:** uma licença, **um computador**. Depois de ativada, enquanto estiver ativa, ela não pode ser ativada em nenhum outro.

- O servidor guarda qual computador está ativo. Nunca há dois ao mesmo tempo: o novo login substitui o antigo, dentro do limite de trocas.
- O computador é reconhecido por uma chave criada na ativação e guardada de forma protegida no Windows, junto com sinais do aparelho. Copiar a pasta para outro PC não leva a licença. [TESTAR]
- Pequenas mudanças, como atualização do Windows ou troca de uma peça, não devem bloquear quem pagou. [TESTAR]
- **Troca de computador:** pelo novo login ou pela conta, conforme a opção baixada, acima. O computador antigo perde o acesso.

- Cada compra ou assinatura gera uma licença ligada à **conta**. Evitar chave solta, que é fácil de repassar.
- A ativação é por login no navegador. A pessoa não digita senha na conversa do Claude.
- A licença guardada no computador é assinada pelo servidor e tem validade curta. É renovada sozinha quando há internet.
- Estados: ativa, pagamento pendente, vencida, cancelada e reembolsada. Cada um tem mensagem clara e um botão para resolver.
- Vencida: não cria nem edita. A pessoa ainda abre a pasta e fica com os vídeos já exportados. Dar um prazo para exportar o que estava em andamento. [PROPOSTA]
- O sistema aceita **assinatura e pagamento único**. A troca é feita na configuração do plano, sem refazer o produto. No pagamento único, definir se as atualizações têm prazo.
- Estilos e recursos pagos ficam no servidor e só são entregues com licença ativa.
- Guardar o mínimo de dados do computador e explicar isso na política de privacidade, conforme a LGPD.
- Nenhuma licença impede toda cópia de código que roda no computador da pessoa. O objetivo é impedir o repasse simples e fazer a assinatura valer a pena.

**Testes obrigatórios:** compra, ativação, tentativa de segunda ativação, renovação, cancelamento, reembolso, troca de computador, falta de internet, relógio alterado e pasta copiada para outro PC.

**Primeiro teste:** motor, editor e painel rodam localmente, sem login nem licença. Manter essas partes separadas do aplicativo, para permitir a opção online no futuro.

**Quando construir:** o desenho entra desde o começo. O bloqueio só é ligado na etapa 9, antes do lançamento. O primeiro teste não espera por ele.

### Formato do pedido copiado

O texto deve ser legível para a pessoa e preciso para o Claude:

```
/estudio mudancas
Vídeo: 2026-12-25-padaria
Versão do roteiro: 2

Cena 3
- Trocar a frase por: "O pão sai às quatro."
- Imagem: refazer, com o padeiro de costas

Cena 5
- Remover
```

### Exemplo de receita do vídeo

```json
{
  "versao": 1,
  "titulo": "A padaria das quatro",
  "formato": { "largura": 1080, "altura": 1920, "fps": 30 },
  "estilo": { "animacao": "poster-editorial", "desenho": "foto-pb-grao" },
  "paleta": {
    "papel": "#EFE1BD", "tinta": "#14110D", "destaque": "#E32219"
  },
  "fontes": { "titulo": "definir", "texto": "definir" },
  "audio": { "voz": "audio/voz.mp3", "trilha": "gerada", "bpm": 120 },
  "cenas": [
    {
      "id": "c1",
      "duracao": 2.4,
      "fundo": "papel",
      "fala": "Às quatro da manhã, a cidade dorme.",
      "texto": "A cidade dorme.",
      "destaque": "dorme",
      "imagem": { "arquivo": "imagens/c1.png", "x": 540, "y": 1180, "escala": 1 },
      "forma": { "tipo": "circulo", "cor": "destaque" },
      "entrada": "subir-desfoque",
      "camera": "aproximar-leve",
      "transicao": "varrer-cima",
      "curva": "expo.out"
    }
  ]
}
```

### Motor de animação

- PixiJS para desenhar, com motor de tempo próprio (seção 18.1).
- Cada quadro é calculado **a partir do tempo**, nunca pelo relógio da tela. Isso evita quadros congelados na exportação.
- Toda aleatoriedade usa semente fixa, para o vídeo sair sempre igual.
- Cada movimento, câmera e transição é um bloco com parâmetros, que o painel consegue ler e alterar.
- O mesmo código serve à prévia, ao vídeo final e ao Projeto 2.
- Trilha e efeitos podem ser gerados por código, evitando licença de música.

### Exportação em MP4 [TESTAR, maior risco técnico]

- Codificação no navegador do usuário, em 1080x1920.
- Começar em 30 fps. Testar 60 fps depois.
- Validar H.264, som sincronizado, tempo de exportação em computador comum e reprodução no Instagram e no celular.
- Alternativa: FFmpeg local, instalado com ajuda do Claude.

## 8. Agentes [PROPOSTA]

Doze agentes separados consomem mais do limite do plano. A proposta é agrupar em seis etapas:

| Etapa | Faz | Entrega |
|---|---|---|
| Direção | Lê escolhas e referências, define conceito | Diretriz do vídeo |
| Roteiro | Gancho, falas, cenas e textos | `roteiro.json` |
| Arte | Imagens, composição e prompts | `imagens.json` e imagens |
| Voz | Narração e tempo de cada palavra | `audio/` |
| Montagem | Movimento, câmera, ritmo e som | `video.json` |
| Revisão | Olha os quadros e devolve problemas | `revisao.json` |

### Roteiro da revisão

- Gancho forte já no primeiro segundo.
- Texto legível, sem corte e dentro da área segura.
- Contraste suficiente.
- Nenhum trecho parado por tempo demais.
- Imagem certa, sem borda verde.
- Palavra na tela no tempo da fala.
- Final com chamada clara.
- No máximo duas rodadas automáticas, para não gastar o limite. [PROPOSTA]

## 9. Estilos

### Animação

| Estilo | Características | Fase |
|---|---|---|
| Pôster editorial | Um pôster por frase, zoom lento, corte no ritmo | 1ª versão |
| Colagem de papel | Peças entram, giram e se sobrepõem com sombra | 1ª versão |
| Tipografia animada | A palavra é o elemento principal | 1ª versão |
| Stop motion | Poucos quadros por segundo e leve tremor | Depois |
| Câmera 2.5D | Camadas em profundidades diferentes | Depois |

Os três da primeira versão são [PROPOSTA] e aguardam confirmação.

### Desenho

- Foto em preto e branco com grão
- Halftone (pontos de impressão)
- Colagem recortada
- Traço
- Cor chapada
- Guache

Parte do estilo vem do prompt da imagem e parte de um tratamento aplicado pelo motor. Halftone, grão, contorno e cor chapada podem ser trocados na hora. Traço e guache normalmente exigem gerar outra imagem.

## 10. Copiar o estilo de um vídeo de referência [DECIDIDO, com limites]

1. A pessoa envia o vídeo para a biblioteca.
2. Uma ferramenta extrai quadros e mede cores, cortes, duração das cenas e ritmo.
3. O Claude observa os quadros e descreve composição, letra, textura, tratamento e movimento.
4. O resultado vira uma ficha de estilo com nome, miniatura e parâmetros.
5. O estilo aparece no painel como mais uma opção.

**Limites:**

- O resultado é próximo, não idêntico.
- 3D complexo, filmagem real e efeitos muito específicos podem não ser reproduzidos.
- O Claude analisa quadros, não assiste ao vídeo contínuo. Movimentos rápidos exigem mais quadros.
- Copia-se linguagem visual. Personagens, logos, músicas e artes de terceiros não são copiados.

O vídeo analisado na seção 2 pode ser o primeiro estilo da biblioteca, recriado com imagens próprias.

## 11. Imagens no ChatGPT

### Modo automático [DECIDIDO]

O Claude usa a extensão **Claude in Chrome**, no navegador da própria pessoa, já conectado ao ChatGPT dela. É o mesmo mecanismo do projeto Motion Burguer.

1. Abre o ChatGPT.
2. Envia o prompt e, se houver, a imagem de referência.
3. Espera, confere e baixa.
4. Move para a pasta do vídeo com o nome certo.
5. Atualiza a situação da imagem.
6. Se chegar ao limite do plano, para, avisa e oferece continuar depois ou no modo manual.

A pessoa faz o próprio login. O Claude não digita senha nem contorna verificações de segurança ou limites.

**[TESTAR]:** uso do Chrome a partir do Claude Code, download automático, permissão para mover arquivos e estabilidade com várias imagens.

**Risco:** uma versão dos termos da OpenAI proíbe extrair respostas de forma automatizada. É preciso ler os termos vigentes antes de vender esse recurso. Uma alternativa é o **Codex CLI**, ferramenta oficial da OpenAI que gera imagens com o login do ChatGPT e desconta do limite do plano.

### Modo manual [DECIDIDO]

Para quem não tem ChatGPT pago ou usa mais de uma ferramenta. O painel mostra cada prompt com botão de copiar, e a pessoa solta as imagens nos espaços correspondentes.

### Padrão dos prompts

- Prefixo com estilo, luz, paleta e enquadramento.
- Fundo verde liso e uniforme, ou transparente quando disponível.
- Objeto inteiro, com margem, sem sombra no fundo.
- Sem texto, letras, números ou logo na imagem.
- Personagem fixa: gerar uma imagem-base e anexá-la nas seguintes.
- Se o objeto for verde, usar outra cor de fundo.

## 12. Voz e som

### Voz [DECIDIDO]

- **ElevenLabs:** cada usuário usa a própria chave. Ela fica no `.env` local.
- **Gravação própria:** aceitar M4A, MP3 e WAV. O painel pode ter gravador. [PROPOSTA]
- Mostrar o custo estimado em créditos antes de gerar. [PROPOSTA]
- Guardar o áudio de falas que não mudaram, para não pagar duas vezes. [PROPOSTA]
- Sincronizar as palavras da tela com a fala.
- Preferir voz brasileira nativa.
- Conferir as regras de uso comercial do plano do ElevenLabs.

### Som

- Alvo de volume: cerca de -14 LUFS, como convenção.
- Pico: alvo de -2 dB, com nova medição no MP4 final.
- Trilha baixa durante a voz.
- Efeitos alinhados às entradas e aos cortes.

## 13. Regras de qualidade do vídeo

Vêm em parte da pesquisa da Vanessa sobre vídeos de hamburgueria. São pontos de partida, não garantias de resultado.

- Produto ou ideia principal nos primeiros 5 segundos.
- Nada de tela vazia ou logo na abertura.
- Pelo menos 1 segundo por cena, em regra.
- Um único ponto de atenção por quadro.
- Leitura: cerca de 0,3 s por palavra mais 0,5 s, com o texto parado.
- Entrada: 0,3 a 0,6 s, rápida no início e suave no fim.
- Saída: 40 a 50% mais curta que a entrada.
- Atraso entre palavras: 60 a 120 ms.
- De 3 a 5 tipos de transição por vídeo.
- Nunca mais de três clarões por segundo.

| Área livre de texto, em 1080x1920 | Topo | Base | Laterais |
|---|---|---|---|
| Post orgânico (medição de terceiro) | 297 px | 422 px | 49 px |
| Anúncio (guia da Meta) | 269 px | 672 px | 65 px |

Vídeos de produto real devem mostrar o que é vendido de verdade.

## 14. Ordem de construção [PROPOSTA]

| Etapa | Entrega | Pronto quando |
|---|---|---|
| 1. Motor e exportação | Uma receita de teste vira MP4, e alguns controles de teste alteram essa receita | O arquivo abre no celular, com som sincronizado, e a mudança feita no controle aparece na prévia e no MP4 |
| 2. Circuito mínimo | Um vídeo de 15 s: pedido, roteiro, imagem, voz e MP4 | O fluxo funciona de ponta a ponta com um tema real |
| 3. Três estilos | Pôster, colagem e tipografia | O mesmo roteiro fica claramente diferente em cada um |
| 4. Painel inicial | Todas as escolhas e Copiar pedido | A pessoa cria sem escrever instrução técnica |
| 5. Aprovação do roteiro | Cartões e pedido único | Mudanças chegam corretas ao Claude |
| 6. Estúdio final | Edição por cena e aprovação | Todos os controles visíveis alteram o vídeo, e ajustes simples saem sem Claude |
| 7. Referências | Vídeo vira estilo salvo | O estilo funciona com outro tema |
| 8. Teste com usuários | Pessoas de fora instalam sozinhas | Conseguem um vídeo seguindo só os tutoriais |
| Complementos | Nota no quadro, Editar seu vídeo, mascote e elementos transparentes | Cada um funciona sem atrasar as etapas 1 a 6 |
| 9. Lançamento | Brand kit, landing page, SEO, tutoriais e suporte | Pagamento, licença e entrega testados |

O motor vem primeiro porque serve aos dois projetos. O Projeto 2 pode começar após a etapa 3.

### 14.1 Três frentes em paralelo no novo projeto [DECIDIDO]

O projeto já começa completo, com um agente em cada frente:

| Frente | Faz | Primeira entrega [PROPOSTA] |
|---|---|---|
| **Identidade visual** | Marca, logo, paleta, fontes e brand kit de cada produto (seção 19.3) | Três caminhos visuais por produto, para a Vanessa escolher um |
| **Marketing** | Posicionamento, ideias de campanha, landing page, SEO e conteúdo (seções 19.2 e 19.4) | Promessa principal, público, 10 ideias de conteúdo e estrutura da landing page de cada produto |
| **Construção** | Motor, editor, exportação e as etapas da seção 14 | Etapa 1: receita que vira MP4, com controles que alteram o vídeo |

**Tarefas** [DECIDIDO]: o trabalho é dividido em tarefas dentro do próprio projeto, e os agentes trabalham ao mesmo tempo. Cada tarefa tem frente responsável, entrega, dependência, critério de pronto e situação: a fazer, fazendo, aguardando aprovação ou pronta. A lista fica em `TAREFAS.md`.

**Regras entre as frentes** [PROPOSTA]

- As três leem este documento antes de começar. Se algo mudar, atualizam o documento.
- Cada frente trabalha na própria pasta: `marca/`, `marketing/` e `produto/`. Nenhuma altera a pasta da outra.
- A construção não espera a marca. Começa com cores e fontes em variáveis, que são trocadas quando a identidade for aprovada.
- O marketing só anuncia o que a construção já comprovou. O que não foi testado fica marcado como promessa pendente.
- Os dois produtos continuam sendo marcas independentes, com identidade e campanha próprias.
- Logo, promessa principal, preço e publicação passam pela aprovação da Vanessa.
- A identidade e o marketing dos dois produtos já podem começar. O logo final de cada um espera o registro do domínio e a busca no INPI.
- Três agentes ao mesmo tempo gastam mais do limite do plano. Se o limite apertar, a construção tem prioridade.

---

# PROJETO 2: MOTION MACHINE, MODELOS PRONTOS

## 15. O que é [DECIDIDO]

Uma biblioteca de modelos de motion graphics já prontos, em dois níveis:

- **Modelo de vídeo:** o vídeo inteiro, já montado.
- **Modelo de cena:** uma cena avulsa, para combinar com outras (seção 16.1).

A pessoa escolhe um, troca o que quiser em campos separados e gera o vídeo, **sem usar o Claude**. O trabalho pesado de criação é feito antes, por nós.

Difere de modelos genéricos de foto e transição porque é motion graphics com direção de arte.

- Meta de 20 a 50 modelos de vídeo na biblioteca, a maioria vertical e curta (seção 16.4). A quantidade de modelos de cena está em aberto.
- Modelos criados por nós. **Nunca** usar vídeos de clientes ou usuários.

## 16. Fluxo do usuário

1. Navega pelos modelos, com prévia em vídeo e filtros por formato, duração, tema e estilo.
2. Escolhe um modelo.
3. Usa o vídeo como está, ou troca, adiciona e remove cenas com os modelos de cena.
4. Clica em **Adaptar ao meu roteiro** (seção 16.5) ou troca os textos à mão. Ajusta cores, fontes, logo, tempos e movimentos no painel (seção 6.8).
5. Mantém as imagens do modelo ou cria as suas.
6. Grava a narração, gera no ElevenLabs com a própria chave, usa créditos ou deixa sem voz.
7. Assiste, ajusta e baixa o MP4.

### 16.1 Modelos de cenas [DECIDIDO]

Dentro do estilo de vídeo escolhido, a pessoa encontra **modelos de cenas daquele estilo**. Ela seleciona as que quer e monta o próprio vídeo.

**Caminhos**

1. **Vídeo pronto:** usa o modelo inteiro e só personaliza.
2. **Vídeo pronto com cenas trocadas:** parte do modelo e substitui, adiciona ou remove cenas.
3. **Montagem livre:** escolhe o estilo, começa vazio e junta cenas.

**O que dá para alterar em cada cena:** imagens e outros elementos, texto, cores, paleta, fonte, movimento, câmera, transição, duração e ordem.

**Tipos de cena para começar** [PROPOSTA]

| Tipo | Uso |
|---|---|
| Gancho | Frase forte de abertura |
| Frase com imagem | Uma ideia e um objeto |
| Palavra gigante | Ênfase |
| Lista | Três a cinco itens |
| Número | Dado ou preço em destaque |
| Comparação | Antes e depois, ou A contra B |
| Passo a passo | Etapas em ordem |
| Grade de imagens | Vários produtos ou exemplos |
| Depoimento | Citação com nome. Só depoimento real |
| Chamada final | Logo, @ e ação |

**Para as cenas combinarem** [PROPOSTA]

- Cada cena pertence a um estilo. Na primeira versão, não se misturam cenas de estilos diferentes.
- As cenas usam as cores e fontes gerais do vídeo. Mudou a paleta, todas acompanham.
- Toda cena começa e termina de um jeito compatível com as transições do estilo.
- O painel mostra a duração total e avisa quando há cenas demais ou tempo curto para ler.
- Ao trocar o modelo de uma cena, texto e imagem são mantidos quando houver espaço equivalente.

**Produção:** o modelo de vídeo é construído já como um conjunto de cenas independentes. Assim, cada vídeo criado por nós também abastece a biblioteca de cenas.

**Projeto 1** [PROPOSTA]: os mesmos modelos de cena podem servir ao Claude como ponto de partida, o que tende a reduzir o consumo. Precisa ser medido.

### Imagens personalizadas [DECIDIDO]

1. A pessoa escreve o que precisa, por exemplo: "imagens para a minha clínica".
2. Escolhe o **estilo de desenho**.
3. O sistema monta o **prompt completo** para todas as imagens daquele modelo, no tamanho, enquadramento e fundo certos.
4. Ela escolhe: gerar no ChatGPT dela, inclusive no plano gratuito, dentro do limite, ou gerar ali com créditos (seção 16.2).
5. Solta as imagens nos espaços do modelo, e o fundo é removido automaticamente.

O prompt é montado por regras e campos, sem inteligência artificial. Textos muito vagos geram prompts mais genéricos. Para melhorar, o formulário pede segmento, objetos principais, público e clima.

### Voz

- Gravação própria.
- ElevenLabs com a chave da própria pessoa.
- Créditos comprados dentro do estúdio (seção 16.2).
- A voz é escolhida na biblioteca com amostras, conforme a seção 6.15. A quantidade de personagens vem definida no modelo.

### 16.2 Gerar imagem e voz ali mesmo, com créditos [DECIDIDO]

**Problema que resolve:** assinar o ChatGPT e o ElevenLabs pode sair caro para quem só precisa de algumas imagens e de uma narração. No Projeto 2, a pessoa compra poucos créditos e gera sem sair do editor.

**Opções em cada item**

| Item | Sem créditos | Com créditos |
|---|---|---|
| Imagem | Copiar ou baixar o prompt, gerar no GPT dela e soltar no modelo | Botão **Gerar aqui**: a imagem entra direto no espaço certo |
| Voz | Gravar, enviar áudio ou usar a própria chave do ElevenLabs | Botão **Gerar narração**: o áudio entra já sincronizado |
| Roteiro | Copiar o pedido, gerar no GPT dela e colar a resposta | Botão **Adaptar ao meu roteiro** (seção 16.5) |

O caminho sem créditos continua sempre disponível. **Os dois produtos terão créditos** [DECIDIDO em 26/12/2026]. No Beemotion, valem para o que puder ser gerado ali: roteiro, mascote, imagem e voz. O Claude da pessoa continua como caminho sem crédito. No Beemotion, ligar os créditos depois do circuito principal. [PROPOSTA de ordem]

**Imagens** [PROPOSTA]

- Serviço: OpenRouter, que reúne vários modelos em uma só API.
- Modelo pedido: família GPT Image, da OpenAI. A versão mais nova encontrada é a **GPT Image 2.6 Sunburst**, voltada a detalhe, com fundo transparente e proporções de 1:3 a 3:1. A versão **Flare** é voltada a velocidade e pode servir de opção econômica.
- Deixar o modelo configurável, para trocar sem refazer o produto.
- O estilo de desenho e o prompt são os mesmos do caminho manual.

**Custo aproximado para nós** (preços de dezembro de 2026, em dólar, antes de impostos e câmbio)

| Uso | Estimativa |
|---|---|
| Uma imagem em qualidade alta, 1440x1440 | US$ 0,07 (cálculo de terceiro, já com a taxa do OpenRouter) |
| Vídeo com 8 imagens | US$ 0,60 |
| Narração de 30 s, cerca de 500 caracteres | US$ 0,04 no melhor modelo do ElevenLabs |

São estimativas. Medir o custo real no nosso formato antes de definir o preço dos créditos. Imagem refeita custa de novo.

**Como funcionam os créditos** [PROPOSTA]

1. A pessoa vê o preço em créditos **antes** de confirmar.
2. O sistema reserva os créditos, gera e só então desconta.
3. Se der erro, os créditos voltam sozinhos.
4. Gerar de novo mostra que haverá novo gasto.
5. Há histórico de uso, saldo visível e aviso de saldo baixo.
6. Pacotes pequenos, com Pix e cartão.
7. Alguns créditos de cortesia para experimentar, com limite por conta.

**Proteção técnica**

- Nossas chaves ficam só no servidor, nunca no navegador nem no código entregue.
- Limite por pessoa, por hora e por dia, e teto de gasto total com alerta.
- Proteção contra contas falsas criadas para ganhar cortesia.
- Filtro de conteúdo proibido e regras de uso aceitas pela pessoa.
- Chave própria do ElevenLabs: guardar só no navegador da pessoa, se tecnicamente possível, com opção de apagar. [TESTAR]

**Regras dos fornecedores, a resolver antes de vender**

- **OpenRouter:** os termos permitem incluir o serviço em produto próprio para clientes, mas proíbem revender acesso à API. Vender "geração dentro do editor", e não "créditos OpenRouter". Somos responsáveis pelo uso que os clientes fizerem, e os termos citam um acordo de dados para uso comercial.
- **OpenRouter com conta da pessoa:** existe conexão em que ela usa o próprio saldo. Pode ser uma terceira opção.
- **ElevenLabs:** os termos gerais não permitem sublicenciar nem revender créditos. Incluir o serviço em produto próprio tem termos separados, chamados OEM, que ainda não foram lidos. **Confirmar com o ElevenLabs por escrito antes de vender voz por créditos.** Até lá, lançar com gravação e chave própria.
- Reserva para a voz: outro fornecedor que permita uso embutido, com boa voz brasileira.
- Validade, reembolso e direito de arrependimento dos créditos: revisar com advogado.

### 16.3 Categoria extra: elementos com fundo transparente [DECIDIDO]

Uma categoria pequena, à parte dos modelos de vídeo e de cena. **Não é o centro do produto**, e o restante da biblioteca não terá essa exportação.

**Para quem é:** quem já edita em outro programa e quer só um elemento animado para colocar por cima.

**O que entra:** títulos, textos animados, frases, destaques, etiquetas de nome, números, setas, chamadas e peças no estilo de vídeo de software (SaaS).

**Fluxo:** escolher o elemento, trocar texto, fonte, cor, tamanho e movimento, conferir sobre fundo claro e escuro e baixar.

**Formato** [TESTAR]

- **MOV ProRes 4444** é o formato mais aceito em programas de edição, mas gera arquivo grande e o navegador não o cria de forma nativa.
- **WebM com transparência** é mais leve, mas nem todo editor aceita.
- **MP4 com fundo verde** pode servir de reserva, porque a pessoa remove o fundo no próprio editor.
- Testar os três no CapCut do celular, no CapCut do computador e no Premiere antes de prometer compatibilidade.

### 16.4 Formatos e durações da biblioteca [DECIDIDO]

No Projeto 2, a pessoa não configura o formato: ela **filtra**, e a biblioteca mostra os modelos que existem naquele formato e duração.

- Maioria **vertical e curta**, que deve ser o uso principal.
- Poucos modelos **horizontais**.
- Poucos modelos **longos**.
- Um ou alguns modelos **montáveis**, com muitas cenas, em que a pessoa adiciona cenas e o vídeo pode ficar longo.

**Divisão inicial sugerida para 20 modelos** [PROPOSTA]

| Tipo | Quantidade |
|---|---|
| Vertical curto, até 30 s | 13 |
| Vertical médio, de 30 a 60 s | 3 |
| Horizontal | 2 |
| Montável por cenas, que pode virar longo | 2 |

**Modelo montável:** já vem com um roteiro semipronto, por exemplo gancho, problema, explicação, prova e chamada. Ao adicionar uma cena, ela entra com as cores, fontes, marca e estilo já escolhidos. Definir um limite de duração depois de medir prévia e exportação em aparelhos comuns. [TESTAR]

### 16.5 Adaptar ao meu roteiro [DECIDIDO no Projeto 2]

Evita que a pessoa troque o texto palavra por palavra.

1. A pessoa escolhe o modelo e clica em **Adaptar ao meu roteiro**.
2. Informa o tema, ou cola um roteiro próprio. Pode completar com público, objetivo, oferta e tom.
3. A IA escreve o texto **dentro da estrutura do modelo**, respeitando o limite de caracteres de cada campo.
4. O roteiro aparece cena por cena. A pessoa edita, pede outra versão de uma cena ou aprova.
5. Depois da aprovação, os textos entram no vídeo, os tempos são recalculados e os pedidos de imagem são atualizados.
6. A pessoa vê a prévia, gera ou envia imagens e voz e baixa.

**Regras**

- Esta função **precisa de IA por API**, porque o Projeto 2 não usa o Claude da pessoa. Consome créditos, com o preço mostrado antes.
- **Sem créditos:** botão que copia um pedido pronto para o GPT dela. A pessoa cola a resposta, e o painel distribui o texto pelas cenas. A resposta precisa vir em um formato fixo, conferido pelo painel. [TESTAR]
- A resposta da IA preenche apenas campos existentes. Ela **não escreve código** no vídeo.
- No modelo montável, a IA também pode sugerir quais cenas adicionar, tirar ou reordenar. A pessoa aprova.
- A IA não inventa preço, dado, prova nem depoimento. Quando falta informação, deixa o campo marcado para a pessoa preencher.
- Aprovar o roteiro não gasta créditos de imagem nem de voz. Cada um tem a própria confirmação.
- Medir o custo real do roteiro antes de definir o preço.

### 16.6 Mascote no Projeto 2 [PROPOSTA]

É viável, mas entra **depois** do Projeto 1. As perguntas, as poses e os limites são os da seção 6.14.

- Geração com créditos, ou pacote para usar no GPT da pessoa.
- O mascote aparece em **modelos e cenas preparados para mascote**, com espaço, tamanho e movimentos previstos. Não entra automaticamente em qualquer modelo.
- Fica salvo na conta para uso em outros vídeos.

## 17. Estrutura de um modelo [PROPOSTA]

```
cenas/poster-editorial/
└── gancho-01/
    ├── cena.json      movimentos, valores e limites
    ├── campos.json    o que a pessoa pode editar
    ├── prompts.json   receita de prompt de cada imagem
    ├── imagens/       imagens padrão
    └── previa.mp4

modelos/poster-lancamento/
├── modelo.json        lista de cenas, ordem, paleta e transições
├── campos.json        o que a pessoa pode editar
├── prompts.json       receita de prompt de cada imagem
├── imagens/           imagens padrão
├── audio/
└── previa.mp4
```

Cada campo precisa de: nome, valor padrão, limite de caracteres e comportamento quando o texto é longo. O modelo deve se adaptar a textos curtos e longos sem quebrar.

**Critérios para publicar um modelo:**

- Funciona com texto curto, médio e no limite.
- Funciona em pelo menos três paletas.
- Funciona com imagens de proporções diferentes.
- Direitos de fontes, imagens e sons conferidos.
- MP4 testado no celular.

**Critérios extras para publicar um modelo de cena:**

- Funciona sozinho, no começo, no meio e no fim do vídeo.
- Funciona ao lado das outras cenas do mesmo estilo.
- Todos os controles exibidos alteram a cena.

## 18. Hospedagem e venda [PROPOSTA]

- **Site com login**, em vez de pasta baixada. Uma pasta pode ser repassada por qualquer comprador.
- A renderização acontece no navegador da pessoa, o que reduz o custo de servidor.
- Necessário: cadastro, pagamento, controle de acesso, armazenamento, termos e política de privacidade conforme a LGPD.
- O Projeto 1 é um aplicativo baixado, com login e licença (seção 7).

### 18.1 Bibliotecas [PROPOSTA]

Critério: a melhor para a função, com licença que permita vender o produto. Versões e licenças lidas no npm em 25/12/2026. Fixar as versões e reler as licenças antes do lançamento. Desempenho ainda não foi medido.

#### Motor, efeitos, som e exportação

| Função | Usar | Reserva | Não usar |
|---|---|---|---|
| Desenho | PixiJS 8.24.0 (MIT) | Three.js 0.188.0 (MIT), se houver 3D; CanvasKit 0.42.0 (BSD-3), se o texto do Pixi não bastar | |
| Motor de tempo | **Próprio**: o quadro é calculado pela receita e pelo tempo | | Remotion: pago acima de 3 pessoas e cria dependência. GSAP: ver abaixo |
| Efeitos | pixi-filters 6.1.5 (MIT) e shaders próprios | gl-transitions 3.9.0 (MIT) | |
| Texto por letra ou palavra | SplitText do PixiJS | opentype.js 2.0.2 (MIT) | |
| Exportar MP4 | Mediabunny 1.66.8 (MPL-2.0) com WebCodecs | @webav/av-cliper 1.2.8 (MIT) | @ffmpeg/core (GPL) embutido |
| Mistura de som | Recurso nativo do navegador | Tone.js 15.1.22 (MIT), para som gerado | |
| Fundo verde | Shader próprio | | |
| Remover fundo por IA | Adiar até fechar a licença do modelo | transformers.js 4.3.2 (Apache-2.0), com modelo a definir | @imgly/background-removal (AGPL) e RMBG-2.0 (não comercial) |

- **GSAP:** a licença restringe ferramentas visuais de animação sem código que concorram com a da Webflow. Não usar dentro do editor sem autorização por escrito.
- **Mediabunny:** pode entrar em produto fechado. Alterações nos arquivos dele precisam ser publicadas.
- **FFmpeg como reserva:** se for necessário, instalar à parte no computador da pessoa e conferir a licença da versão usada.
- **Áudio AAC:** nem todo navegador codifica. Existe complemento do Mediabunny, com partes sob LGPL, que exige revisão jurídica.

**Primeiro teste, que decide a base:** receita de 15 s em 1080x1920 e 30 fps, com texto por letra, grão, halftone, desfoque, fundo verde e música. Medir tempo, memória, sincronia e se a prévia fica igual ao MP4.

#### Interface e site

| Função | Usar | Reserva ou observação |
|---|---|---|
| Base | React 19.3.1 e Vite 8.4.6 (MIT) | Preact |
| Componentes acessíveis | Base UI 1.10.0 (MIT), que já traz a gaveta do celular | React Aria; Vaul não, está sem manutenção |
| Painéis ajustáveis | react-resizable-panels 4.28.1 (MIT) | dockview |
| Painel de controles | **Próprio**, sobre o Base UI | |
| Seletor de cor | react-colorful 5.9.0 (MIT) | |
| Estilo visual | Tailwind 4.3.5 (MIT), com variáveis da marca | |
| Ícones | Lucide 1.96.0 (ISC) | Tabler (MIT) |
| Tradução | i18next 27.2.17 (MIT) | |
| Testes | Playwright 1.66.1 (Apache-2.0) | |
| Site e landing pages | Astro 7.5.3 (MIT), com o editor em React | Next.js |
| Login e banco | Supabase | Better Auth com banco próprio |
| Pagamento | Stripe, com Pix no Brasil e cartão no exterior | Paddle; Hotmart, se quiser afiliados. Tarifas não verificadas |

- O recurso da Stripe que assume impostos de venda no exterior não lista o Brasil como sede. Consultar contador antes de vender para fora.
- Não foi confirmado se a Paddle aceita vendedor brasileiro.

#### Elementos visuais

**Recomendação:** lançar com biblioteca **100% própria**. Fotos, Lottie e Rive entram só como arquivo enviado pelo cliente, que declara ter os direitos.

**Criar do zero, por código:** papel, dobras, grão, halftone, círculos, manchas, recortes, borda rasgada, fita adesiva, setas, sublinhados, rabiscos, tremor de stop motion, entradas de texto e efeitos curtos de som.

**Podem ajudar:** @paper-design/shaders 0.0.84 (Apache-2.0), roughjs 4.6.6 e perfect-freehand 1.2.3 (MIT), Open Peeps (CC0).

**Não embutir nos modelos:** animações grátis do LottieFiles, unDraw e sons com licença não comercial. Unsplash, Pexels e Pixabay têm restrições para redistribuir em biblioteca.

**Pares de fontes sugeridos**, com licença OFL e acentos conferidos. São pacotes estáticos:

| Estilo | Pares |
|---|---|
| Pôster editorial | Big Shoulders Display + Newsreader; Gloock + Instrument Sans; League Gothic + Literata |
| Colagem de papel | Young Serif + Sometype Mono; Bagel Fat One + Familjen Grotesk; Shantell Sans + Darker Grotesque |
| Tipografia animada | Anybody + Rethink Sans; Bricolage Grotesque + DM Mono |

**Registro obrigatório:** `licencas.json` com origem, autor, licença, endereço e data de cada item. Modelo com item sem registro não é publicado.

#### Palco, linha do tempo e interação

Pesquisa de 25/12/2026, com versões e licenças lidas no npm. Nada foi testado em aparelho real.

**Recomendação:** palco e linha do tempo **próprios**, cercados de bibliotecas pequenas de licença livre. Não basear o produto em editor pronto de terceiros.

| Função | Usar | Reserva | Não usar |
|---|---|---|---|
| Mover, girar, redimensionar e encaixar | Própria, camada SVG sobre o palco, com gl-matrix 3.4.4 (MIT) | Moveable 0.53.0 (MIT), só em protótipo: parada desde 12/2023 | tldraw: exige licença em produção |
| Gestos | Pointer Events, ou @use-gesture/react 10.3.1 (MIT) isolado em um adaptador | | |
| Linha do tempo | Própria, com @tanstack/react-virtual 3.15.4 (MIT) | @xzdarcy/react-timeline-editor 1.0.0 (MIT), em protótipo | DesignCombo, OpenVideo e Twick: restrição comercial |
| Reordenar cenas | @dnd-kit/react 0.5.4 (MIT), versão fixa | @dnd-kit/core 6.3.1 (MIT) | |
| Editor de curva | Próprio em SVG, com bezier-easing 3.2.0 (MIT) | | @theatre/studio (AGPL) |
| Estado e desfazer | Zustand 5.1.1 e Immer 11.2.26 (MIT) | mutative 2.0.2 (MIT) | |
| Atalhos | tinykeys 4.0.1 (MIT) | react-hotkeys-hook 5.4.0 | |
| Forma de onda | Cálculo próprio em segundo plano | wavesurfer.js 8.1.6 (BSD-3) | peaks.js: LGPL, avaliar antes |
| Salvar no navegador | Dexie 4.4.7 (Apache-2.0) e OPFS | idb 8.0.4 (ISC) | localStorage para projetos |
| Validar a receita | Zod 4.6.7 (MIT) | | |

**Atenção:** o pacote @openvideo/timeline aparece como MIT no npm, mas o arquivo de licença dentro dele restringe o uso. Ler sempre o arquivo LICENSE do pacote.

**Código aberto para estudar a arquitetura**, com licença MIT: FreeCut (melhor referência), OpenReel, OpenCut e Omniclip. A regra de não copiar visual nem marca continua valendo.

**Regras de construção**

- As duas fases e os dois projetos usam o mesmo editor. Reabrir o vídeo é reabrir a receita, não o MP4.
- Um arraste inteiro vale um único desfazer.
- No toque: área de alça maior que o desenho, valores mostrados longe do dedo e toque longo para reordenar.
- O Safari pode apagar dados locais. Manter cópia na nuvem no Projeto 2 e exportação do projeto.
- Fazer protótipo em iPad e Android antes de prometer.

### 18.2 Dispositivos

| Aparelho | Landing page | Projeto 2, editor | Projeto 1, estúdio |
|---|---|---|---|
| Notebook e PC | Completa | Completo | Completo, no Chrome |
| Tablet | Completa | Adaptado ao toque [TESTAR] | Não é o alvo: depende do Claude Code e da pasta no computador |
| Celular | Completa | Versão simplificada, por cena [TESTAR] | Não é o alvo |
| Celular antigo, tipo tijolão | Página leve com texto e link de compra, se houver navegador compatível | Não roda | Não roda |

- **iPhone e iPad:** exportar vídeo com som pelo navegador exige Safari 26 ou mais novo.
- **Firefox:** não codifica o áudio AAC usado no MP4, e no Android não oferece o WebCodecs. Indicar outro navegador.
- **Projeto 1:** usar Chrome ou Edge no computador, onde os testes serão feitos.
- Aparelho sem suporte recebe aviso claro **antes da compra**.
- No celular, o editor muda de forma: palco em cima, cenas em faixa e controles em gaveta. Não é a tela do computador encolhida.
- Alternativa futura: exportar no servidor. Aumenta a compatibilidade, mas passa a ter custo por vídeo.

---

# PARTE COMUM

## 19. Venda e preço: pontos em aberto

- Forma de cobrança: **assinatura no início**, com possibilidade de trocar depois (seção 19.0).
- Projetos vendidos separadamente, como marcas independentes. [DECIDIDO]
- Preço no Brasil e no exterior.
- Preço e tamanho dos pacotes de créditos do Projeto 2, com margem sobre custo, câmbio, impostos e taxas.
- Informar antes da compra os custos externos: Claude pago, ChatGPT e ElevenLabs.
- Não prometer visualizações nem vendas.
- Não sugerir parceria com Anthropic, OpenAI ou ElevenLabs. Conferir as regras de uso das marcas.

### 19.0 Recorrência [DECIDIDO no Motion Machine; provisório no Beemotion]

**Situação em 26/12/2026**

| | Beemotion | Motion Machine |
|---|---|---|
| Onde roda | Aplicativo baixado, com login e licença [DECIDIDO] | Online [DECIDIDO] |
| Cobrança | Assinatura **por enquanto**. Falta decidir entre assinatura e pagamento único | Assinatura de valor baixo [DECIDIDO] |
| Créditos para comprar | Sim | Sim [DECIDIDO] |
| Valor no Brasil | **R$ 20 a R$ 30 por mês** | **R$ 20 a R$ 30 por mês** |
| Valor fora do Brasil | **US$ 20 a US$ 30 por mês** | **US$ 20 a US$ 30 por mês** |

Faixas definidas pela Vanessa em 26/12/2026. O valor exato dentro da faixa está em aberto.

A decisão final do Beemotion, entre assinatura e pagamento único, será tomada depois, com base em vendas e marketing.

**Conta a respeitar nessa faixa** [PROPOSTA]

- Descontar do valor a taxa do pagamento, impostos, servidor e suporte antes de falar em lucro.
- Créditos de imagem e voz são vendidos **à parte**. Pela estimativa da seção 16.2, cinco vídeos com 8 imagens custam cerca de US$ 3 só em geração, o que consome boa parte da mensalidade. Se houver cortesia, que seja pequena.
- Comparar taxa por cobrança mensal e anual. Tarifa fixa pesa mais em valor baixo. Avaliar plano anual com desconto.
- O preço em dólar é várias vezes maior que o do Brasil. Para ninguém de fora assinar pelo preço brasileiro, o plano em real exige CPF ou CNPJ e pagamento brasileiro (Pix ou cartão emitido no Brasil). O site mostra o preço conforme o país, mas a conferência acontece no pagamento.
- **Atenção no exterior:** o MotionClip foi visto por US$ 50 em pagamento único. Com US$ 20 a US$ 30 por mês, o Beemotion passa desse valor no segundo ou terceiro mês. A página em inglês precisa mostrar o que a assinatura entrega a mais. Testar o preço antes de investir em anúncio.

Começar com assinatura de valor baixo. A Vanessa pode mudar para pagamento único depois, então a forma de cobrança fica em configuração. Valor em aberto.

Funciona nos dois, com esforço diferente.

| | Beemotion | Motion Machine |
|---|---|---|
| Como cobra | O estúdio pede login e confere a assinatura ao abrir | O site só libera para quem tem assinatura ativa |
| O que justifica pagar todo mês | Estilos, vozes, referências e atualizações novas | Modelos, cenas e elementos novos, com alguns créditos inclusos |
| Créditos | Venda avulsa para o que puder ser gerado ali | Pacote mensal e recarga avulsa |
| Proteção contra cópia | Login, licença e HWID, com o que tem valor no servidor. Dificulta, mas não elimina a cópia | Melhor, porque biblioteca e conta ficam no servidor |

**Regras sugeridas** [PROPOSTA]

- Se a assinatura acabar, os vídeos já baixados continuam sendo da pessoa. Ela perde a criação de vídeos novos, a biblioteca e as atualizações.
- No Beemotion, os estilos novos vêm do servidor após o login. Uma cópia repassada fica parada no tempo.
- Só prometer novidades mensais que a equipe consiga entregar. Definir a quantidade antes da venda.
- Mostrar com clareza renovação, cancelamento e o que acontece com os créditos. Revisar com advogado.
- Pix Automático e cartão recorrente: conferir o suporte do meio de pagamento escolhido.

**Ponto de atenção:** o MotionClip, concorrente direto do Beemotion, foi visto por US$ 50 em pagamento único. Além da assinatura, a pessoa ainda paga Claude e ElevenLabs. O valor mensal precisa considerar esse custo total.

**Impacto na construção:** conta, login e conferência de assinatura entram no desenho desde o começo, mas só são ligados antes do lançamento. O primeiro teste não espera por isso.

### 19.1 Nomes: critérios da Vanessa [DECIDIDO]

- Ligação clara com **motion graphics**, no nome ou na frase de apoio.
- Atuais. Nada retrô, nostálgico ou ligado a cinema antigo.
- Bons em português e em inglês.
- Diferentes entre si e ligados ao que cada produto faz.
- Já recusados: Kinora, Cenaria, Framewise, Moviola, Claquete, Takeone, Cutaway, Zoetro, Flipa e Rebobina.
- Também recusados ou já em uso: MotionPilot, Motionist, MotionMind, Motionary, AutoMotion, Motion Lab, Motio, Moveo, Kinetto e MotionSwap.
- Recusados por soarem como plano de banda larga: Motion Ultra, Velox, Lumen, Magma e semelhantes. Não juntar "Motion" a uma palavra solta.
- Também recusados: Motionaut e Mograpop.
- **Mudança de critério em 25/12/2026:** o nome não precisa mais ter "motion". Precisa ser único, ter sentido e não parecer letras aleatórias. A ligação com motion graphics fica na frase de apoio, no logo animado e no SEO.
- Também recusados: Mirabolla e Piparota. Nada folclórico, infantil ou que só funcione no Brasil. O nome precisa soar como marca multinacional.
- Também recusados: linha brasileira (Ginga, Bossa) e termos já em uso ou genéricos (Tween, Ease, Make Motion, Motion Clip, Clips).
- **Projeto 1: Beemotion** [DECIDIDO pela Vanessa em 25/12/2026]. Endereço: **beemotion.studio**. Conceito: abelha em movimento (bee + motion). Escrever sempre "Beemotion", junto e com dois "e".
  - A Vanessa verificou que beemotion.studio está disponível. A consulta oficial do .studio não respondeu aqui. **Registrar o domínio antes de criar o logo final.**
  - Riscos conhecidos: beemotion.com.br está registrado pela Polimport (Polishop), que tem a linha de cosméticos Be Emotion; beemotion.com tem dono; um motion designer de Santo André assina como Bee Motion; existem editores de vídeo chamados Bemotion.
  - Pendente antes de investir em marca e anúncio: busca no INPI nas classes 9, 41 e 42. Para a decisão final sobre registro, consultar um profissional de marcas.
- **Projeto 2: Motion Machine** [nome adotado pela Vanessa em 26/12/2026].
  - Sem registro em consulta oficial de 26/12/2026: motionmachine.com.br, motionmachine.app e motionmachinestudio.com. Registrados por terceiros: motionmachine.com e themotionmachine.com. O .studio não pôde ser conferido.
  - Riscos conhecidos: existe uma biblioteca de animação para Swift chamada MotionMachine e um animador 2D que usa Motion Machine. O nome é descritivo, o que costuma dificultar a exclusividade no registro.
  - Pendente: INPI, marcas no exterior e Instagram. Consultar um profissional de marcas antes de investir em anúncio.
  - Os dois produtos têm "motion" no nome. As identidades visuais precisam ser bem diferentes.
- Nos dois projetos, nome, logo e cores ficam em um único arquivo de configuração. As pastas usam os nomes internos `estudio` e `modelos`.
- **Reservas para o Projeto 2:** Geckoreel e Plugscene. Os dois sem registro no .com e no .com.br em consulta oficial de 25/12/2026. Existe um site de filmes chamado ScenePlug.
- **Descartado para o Projeto 1:** Keyfame.
- **Descartados na checagem:** Wakeframe e Loudscene (já usados em software), Scenejet (.com registrado), Sceneleap (parecido com Videoleap, Motionleap e Beatleap, marcas de aplicativos de edição) e Loudframe (festival de cinema e .com registrado).
- **Regra de checagem, nesta ordem, antes de mostrar qualquer nome à Vanessa:** registro oficial do domínio (RDAP da Verisign para .com e do Registro.br para .com.br), busca de produtos com o nome, INPI, marcas no exterior e Instagram. A consulta de DNS usada antes **não é confiável**: apontou como livres domínios que têm dono. Nomes marcados antes como livres por DNS precisam ser refeitos por esse caminho.
- Não usar "Claude" nem parecer produto oficial da Anthropic, que tem o recurso Claude Motion.
- Antes de fechar: conferir INPI, marcas no exterior, domínio e Instagram.

### 19.2 Mensagem de marketing [DECIDIDO]

**Ideia central do Projeto 1:** em vez de gastar todos os créditos do Claude em tentativa e erro, a pessoa segue um processo pronto no estúdio, gasta pouco e chega a um vídeo bom.

Argumentos que sustentam a mensagem:

- As escolhas vão organizadas em um pedido só.
- O roteiro é aprovado antes de gastar com imagem e voz.
- O motor de animação já está pronto. O Claude não precisa programar tudo do zero.
- Mudanças simples são feitas no painel, sem gastar Claude.

**Ideia central do Projeto 2:** motion graphics sem precisar pagar o Claude.

**Cuidado com a promessa "em segundos":**

- É adequada para **trocar textos, cores e tempos** no painel, e para personalizar um modelo do Projeto 2, se os testes confirmarem.
- Não deve ser usada para o vídeo inédito completo do Projeto 1, que depende de roteiro, imagens, voz e revisão.
- "Gasta pouco crédito" precisa de prova. Medir o mesmo vídeo feito do zero no Claude e feito no estúdio, comparar o consumo e só então anunciar um número.

### 19.3 Marca e brand kit [DECIDIDO]

Um brand kit para **cada produto**, porque são marcas independentes. Os dois já podem começar pela direção visual.

**Conteúdo** [PROPOSTA]

- posicionamento, promessa e tom de voz;
- logo, versão reduzida, ícone e versão animada;
- paleta, com contraste conferido;
- fontes com licença comercial;
- linguagem de movimento: como a marca entra, transita e sai;
- componentes da interface e da landing page;
- modelos de post, anúncio, capa e e-mail;
- regras de uso, em português e inglês.

A assinatura animada deve ser feita no nosso próprio motor. A marca demonstra o produto.

### 19.4 Marketing e SEO [DECIDIDO]

**Landing page** [PROPOSTA]

- Editor de demonstração na própria página: a pessoa mexe e vê mudar antes de comprar.
- Vídeos feitos de verdade no produto.
- Requisitos, custos externos e aparelhos compatíveis visíveis antes do pagamento.
- Depoimentos e números só quando forem reais.

**SEO** [PROPOSTA]

- Páginas em português e inglês, cada uma com pesquisa de palavras própria.
- No Projeto 2, uma página por modelo e por segmento, com prévia e texto útil.
- Tutoriais em página e em vídeo.
- Página rápida, com título, descrição, dados estruturados e versões de idioma corretas.
- Posição no Google não é garantida e costuma demorar. O lançamento não pode depender só disso.

**Lançamento** [PROPOSTA]

1. Lista de espera com vídeo de demonstração.
2. Grupo pequeno de compradores para testar e ajustar.
3. Lançamento no Brasil.
4. Versão em inglês, depois de medir vendas, reembolsos e suporte.

Medir: visitas, vendas, custo por venda, reembolso, vídeos exportados por cliente e pedidos de suporte.

## 20. Segurança e limites

- Chaves só no computador do usuário, fora de pedidos copiados, pastas compartilhadas e vídeos tutoriais.
- Nenhuma senha digitada pelo Claude.
- O login do Claude de cada usuário é usado dentro do próprio Claude Code. A Anthropic não permite que um app de terceiros ofereça login do Claude.ai nem use o plano da pessoa em nome dela.
- O painel do Projeto 1 funciona no computador e não envia dados para nós.
- O Claude cria motion graphics por código. Ele não gera vídeo realista. Cenas filmadas exigem material próprio ou outro serviço.

## 21. Riscos principais

| Risco | Efeito | O que fazer |
|---|---|---|
| Exportação lenta ou incompatível | A pessoa não baixa o vídeo | Testar na etapa 1; ter FFmpeg como alternativa |
| ChatGPT muda o site | Imagens automáticas param | Modo manual sempre disponível; avaliar Codex |
| Termos da OpenAI | Recurso não pode ser vendido assim | Conferir antes do lançamento |
| Limite do plano do Claude | Vídeo para no meio | Salvar cada etapa e permitir continuar |
| Prévia lenta com muitos efeitos | Controles parecem travados | Prévia em resolução menor e exportação em qualidade total |
| Cenas que não combinam entre si | Vídeo sem unidade | Agrupar por estilo e testar as combinações |
| Instalação difícil | Muito suporte | Verificação guiada e tutoriais |
| Concorrente gratuito | Dificuldade de cobrar | Destacar painel, português, estilos e automação |
| Claude Motion chegar aos planos individuais | Parte do valor do Projeto 1 vira recurso nativo | Diferenciar pelos estilos e pelo processo; Projeto 2 não depende do Claude |
| Créditos custam mais do que o previsto ou são abusados | Prejuízo | Preço com margem, limites, teto de gasto e monitoramento |
| ElevenLabs não autorizar voz por créditos | Recurso não pode ser vendido assim | Confirmar antes; gravação, chave própria ou outro fornecedor |
| Cópia da pasta | Perda de vendas | Licença no Beemotion, com recursos entregues pelo servidor, e site com login no Motion Machine |
| Licença de biblioteca incompatível com editor | Refazer parte do produto | Motor e componentes próprios; conferir cada licença |
| Aparelho ou navegador sem suporte | Reembolso e reclamação | Verificação de compatibilidade antes da compra |
| Mascote muda de aparência entre as poses | Vídeo parece amador | Imagem-base aprovada, referência em todo pedido, conferência e refação da pose |
| Voz indisponível ou bloqueada pelo plano da pessoa | Vídeo para depois do roteiro | Conferir chave e voz antes da aprovação e sugerir substituta |
| Assinatura sem novidades suficientes | Cancelamento | Definir entregas mensais que a equipe consiga manter |
| Texto da IA não cabe no modelo | Cena quebrada | Limite por campo, conferência automática e nova versão só da cena |
| Escopo grande demais no início | Produto nunca é lançado | Seguir as etapas da seção 14 e lançar menor, porém completo |

## 22. O que falta da Vanessa

1. Registrar beemotion.studio e o domínio do Motion Machine, e conferir os dois nomes no INPI (seção 19.1). Nada disso impede o início da construção.
2. Confirmação dos três primeiros estilos.
3. Cerca de dois vídeos de referência por estilo.
4. Um tema real para o vídeo de teste.
5. Confirmar se o Claude Code funciona no PC (Windows).
6. ChatGPT aberto no Chrome e chave do ElevenLabs. **A chave não deve ser enviada no chat.**
7. Fontes e identidade visual do produto, se já existirem.
8. Decidir se o roteiro do Projeto 1 terá também a opção por créditos (seção 6.3). O lançamento não depende disso.
9. Confirmar se o Beemotion fica com assinatura ou pagamento único, e definir o valor exato dentro das faixas: R$ 20 a R$ 30 no Brasil e US$ 20 a US$ 30 fora (seção 19.0).
10. Aprovar a frase das amostras e a seleção de vozes (seção 6.15).


## 23. Materiais existentes para reaproveitar

- **Estudio_de_Motion_1.0** (Downloads): direção, matriz de roteiro, técnicas de motion, ferramentas de áudio e código Python. Apenas a lista de arquivos foi vista, o conteúdo ainda precisa ser lido. Conferir a origem e os direitos antes de usar em produto vendido.
- **Motion para vídeos de hamburgueria** (documento no Claude): pesquisa com regras de gancho, ritmo, texto e som.
- **Vídeo 02 · Lista de assets para criar no GPT** (documento no Claude): bom exemplo de prefixo de estilo e personagem fixa.
- **Motion Burguer** (Projeto no Claude): fluxo com Chrome e ChatGPT. O conteúdo não foi acessado nesta conversa. Vale pedir lá um resumo técnico do que funcionou e do que falhou.
- **Vídeo de referência do Reel Crew:** anexar ao novo projeto.

## 24. Primeira tarefa no novo projeto

Copie e cole:

> Leia a especificação inteira. Está liberado começar.
>
> Separe o trabalho em tarefas e crie os agentes para trabalharem ao mesmo tempo, em três frentes: identidade visual, marketing e construção, conforme a seção 14.1.
>
> Antes de iniciar, me diga em poucas linhas o que entendeu dos dois projetos e só as dúvidas que realmente impedem o início. Depois comece pela primeira entrega de cada frente e me mostre para aprovação.
