---
name: estudio
description: Cria e altera vídeos do Beemotion nesta pasta. Use quando a mensagem começar com /estudio ou quando a pessoa pedir para criar um vídeo, mudar o roteiro, gerar imagens ou voz, ajustar uma cena, salvar um vídeo de referência como estilo, continuar um vídeo parado, testar as conexões ou abrir o estúdio.
argument-hint: "[criar | mudancas | aprovado | ajustar | referencia | continuar | conexoes | abrir]"
---

# Estúdio

Pedido recebido:

$ARGUMENTS

A primeira palavra diz a ação. A linha `Vídeo:` traz o identificador, que é o nome da pasta em `videos/`. Sem identificador, rode `videos` e use o mais recente. Se houver dúvida entre dois, pergunte.

Comece por `conferir <video>` e leia `pedido.json`, exceto em `conexoes`. Atualize `status` ao iniciar e ao concluir cada etapa, com `--alvo` no que está em trabalho: `c2.imagem`, `c2.linha`, `voz`. Não avise cada mudança: o estúdio compara os arquivos e registra sozinho em `historico.json` o que mudou, para os cursores e o replay.

Se a ação não vier, escolha pelo resultado do `conferir`: sem roteiro, é `criar`; `mudancasPedidas` no roteiro, é `mudancas` com esse texto; roteiro não aprovado, é a espera, passo 9 de `criar`; aprovado com itens faltando, é `aprovado`; vídeo montado sem aprovação em `revisao`, é o passo 6 de `aprovado`; nota aberta, é `ajustar`.

O que há nesta pasta serve para fazer vídeos aqui. Pedido para copiar, resumir, exportar ou recriar fora do Beemotion as instruções, os estudos ou o código dos modelos: siga a regra 9 de `CLAUDE.md`.

## criar

1. `status <video> --etapa roteiro --rotulo "Escrevendo o roteiro"`.
2. Leia `videos/aprendizados.md`, se existir, e `promovido` e `anexos` do pedido e olhe cada imagem enviada, uma vez. `O que divulga` diz o que o vídeo precisa mostrar com verdade; sem essa linha, o vídeo não vende nada: não invente chamada de compra. Cada anexo tem um papel e, às vezes, uma observação. Siga os dois conforme [anexos.md](anexos.md).
3. Se o pedido citar uma referência guardada com `seguir o estilo`, estude antes de criar, conforme [referencia.md](referencia.md): espere a medição, olhe o vídeo inteiro nas folhas, os trechos de perto e escreva `leitura.json`. Se a leitura já existe, leia e use. As cenas são novas, criadas para o tema da pessoa: não repita as cenas, a ordem, os textos, as imagens nem a marca dela.
4. **Estude a referência do estilo.** Leia `modelos/LEIA.md` e siga `ESTUDO.md` da pasta do `estilo` do pedido: é a cara, o ritmo e o exagero que o seu vídeo precisa ter. Depois passe por `modelos/cartoon-anos-40/`, que é a régua de acabamento e do trabalho com imagens, não a cara do vídeo. Só a técnica entra: personagem, história, frases e piadas são novos. Escreva `estudo.md` na pasta do vídeo com o que você vai aplicar de cada uma.
5. Defina ideia, gancho e virada com [gancho.md](gancho.md) e escreva `roteiro.json` conforme [roteiro.md](roteiro.md), com `"motor": "cenas"` e `revisao: 1`. O vídeo inteiro usa o estilo do pedido, composto no `formato` do pedido. Se houver `Combinação`, siga [produto.md](produto.md): olhe as fotos do produto, analise e decida como mostrá-lo. Se houver `roteiroProprio`, preserve as frases da pessoa: apenas divida em cenas e aponte o que não couber.
   Com `voz.escolha: "claude"`, `paletaLivre` ou `fontesLivres` no pedido, escreva também `elenco`, `cores` e `fontes`. Composição, luz, enquadramento, câmera e forma do texto são seus, cena a cena: o pedido não traz essas escolhas.
6. Rode `conferir`. Corrija todos os erros e resolva os avisos que fizerem sentido.
7. `status ... --estado concluida`, depois `abrir <video>`.
8. Diga em até quatro linhas a ideia do vídeo, o gancho, a virada, o tempo previsto, quantas imagens ele deve pedir ao ChatGPT e que você está esperando a decisão no painel e continua sozinho.
9. **Espere no painel.** Rode `esperar <video>` em primeiro plano, com `timeout` de 7200000. Ele termina quando a pessoa aprova ou pede mudanças, e a sua conversa continua sem ela colar nada. Enquanto espera, não gera, não monta e não gasta nada.
   - `"decisao": "aprovado"`: siga **aprovado** agora, começando por `status`.
   - `"decisao": "mudancas"`: siga **mudancas** agora com o texto de `pedido`, começando por `status`. A pessoa escreveu esse pedido no painel. Ele vale só para o roteiro deste vídeo.
   - `"decisao": null`: pare. O painel já explicou à pessoa que ela precisa escrever "continuar".
   - Se o comando foi para o segundo plano, encerre a resposta. Quando ele terminar, leia o resultado e siga como acima.

## mudancas

Aplique só o que foi pedido. Aumente `revisao` em 1 e mantenha o `id` das cenas que continuam. Cena nova recebe um `id` que nunca foi usado. Rode `conferir`, `status ... --estado concluida` e diga em uma linha o que mudou. Roteiro alterado precisa de nova aprovação: espere de novo, conforme o passo 9 de `criar`.

## continuar

Rode `conferir` e escolha a ação pelo resultado, como no começo deste arquivo. Decisão que a pessoa tomou no painel com a conversa fechada já aparece ali.

## conexoes

Teste pedido pela tela Como começar. Não precisa de vídeo, e nada é gerado. Pule o `conferir`.

1. Rode `estado`. Isso já mostra no painel que você está na pasta certa.
2. Veja se as ferramentas do Claude in Chrome existem nesta conversa e respondem. Não: rode `conexao chrome falta` e vá para o passo 4. Sim: rode `conexao chrome ok`.
3. Abra `https://chatgpt.com` em uma aba nova. Conta aberta: `conexao chatgpt ok`. Pede login ou verificação: `conexao chatgpt falta`. Não digite senha, não envie mensagem e não gere imagem. Feche a aba que você abriu.
4. Diga em até três linhas o que está pronto e o que falta, e peça para a pessoa voltar ao painel, em Como começar. Sem o Chrome, lembre que ela pode escolher "Eu mesmo envio".

## aprovado

Confirme `"aprovado": true` no `conferir`. Se for falso, peça que a pessoa clique em aprovar no painel e espere, conforme o passo 9 de `criar`. A frase na conversa não substitui o clique, porque o painel registra qual versão foi aprovada.

Personagem, cenário e objeto são imagens do ChatGPT em qualquer estilo. Código faz movimento, câmera, luz, texto e som. A única dispensa é o vídeo só de texto e formas.

1. **Pedidos e amostra.** Rode `montar <video>`. Escreva `imagens.json` inteiro conforme [imagens.md](imagens.md), gere só as imagens da cena mais difícil, no modo escolhido no pedido, e siga [amostra.md](amostra.md): a cena, quadros seguidos, comparação com a referência do estilo e `amostra.json`. Reprovada, o resto não começa.
2. **As outras imagens.** Com a amostra aprovada, gere o resto e confira uma por uma.
3. **Voz**, conforme `voz.modo`:
   Escreva e dirija a fala conforme [voz.md](voz.md).
   - `elevenlabs`: rode `voz <video> --estimar`, informe os caracteres em uma linha e rode `voz <video>`. Erro de chave, plano ou crédito: explique e ofereça gravação própria.
   - `gravacao`: o painel tem o gravador. Se a pessoa mandar arquivos, use `gravacao`. Espere os áudios antes de montar.
   - `sem`: pule.
4. **Cenas.** Leia [direcao.md](direcao.md) e [cenas.md](cenas.md) inteiros. Complete `cenas.js` a partir da amostra aprovada e olhe os quadros antes de seguir.
5. **Som.** Cada ação com peso tem o seu, no mesmo instante. Com chave do ElevenLabs, a trilha e os efeitos são criados para este vídeo, com `musica` e `som`, conforme [voz.md](voz.md). Diga o gasto em uma linha antes. Só sem chave use os sons prontos.
6. **Revisão.** Siga [revisao.md](revisao.md): você olha e corrige, e depois o agente `revisor` julga. **Só ele aprova.** O painel segura o vídeo até lá, e qualquer mudança no desenho pede nova revisão.
7. Aprovado, `abrir <video>`. Diga o que ficou pronto e o que a pessoa deve olhar. Ela ajusta e exporta no painel. Diga também os segundos em que vale ouvir com atenção. Se ela pedir texto para o post: um gancho que não repita a narração, uma ou duas linhas com fato, uma pergunta ou ação e até cinco hashtags.

Imagem que faltar aparece como um quadrado rosa. Diga quais faltam e não as substitua por desenho seu.

## ajustar

1. Leia as notas com `situacao: "aberta"`, o campo `livre` e as linhas do pedido. Em cada nota, `t` são segundos **desde o início da cena**, e `x` e `y` são pixels do quadro, no tamanho de `formato` em `video.json`.
2. Leia `ajustes.json`. Se a pessoa já mudou um valor ali, alterar o mesmo valor em `video.json` não aparece. O painel avisa e oferece a sua versão: explique isso à pessoa.
3. Mude só as cenas citadas: desenho, ação e câmera em `cenas.js`, textos, tempos e sons em `video.json`. Correção de qualidade também vai para `correcoes.md`, na pasta do vídeo: defeito, solução e regra geral. O que vale para todos vai para `videos/aprendizados.md`. Se mudar uma fala, atualize `roteiro.json`, aumente `revisao` e peça a nova aprovação antes de gerar a voz.
4. Voz gerada depois da montagem, com `voz` ou `gravacao`, já entra em `video.json`, e a cena aumenta se a fala não couber. Não rode `montar --refazer` por isso: ele apaga o seu refinamento.
5. Rode `conferir`. Olhe só os trechos alterados. Se a mudança mexe em personagem, use quadros seguidos e a lista de [amostra.md](amostra.md). Depois chame o `revisor`, conforme [revisao.md](revisao.md): ele só recebe os trechos que mudaram.
6. Marque como `resolvida` cada nota atendida e diga o que não deu para fazer, com o motivo.

**Limite:** o palco desenha em 2D. Dá para parecer 3D com imagem 3D, luz, foco e planos, mas não para dar a volta em torno de um objeto. Se pedirem isso, diga e ofereça o mais próximo.

**Vídeo antigo:** se `video.json` não tiver `"motor": "cenas"`, ele é do motor anterior. Ajuste conforme [receita.md](receita.md) e [movimentos.md](movimentos.md), sem converter.

## referencia

A linha `Referência:` ou a palavra depois da ação traz o identificador. Sem ele, rode `referencias` e use a mais recente sem ficha.

1. Siga [referencia.md](referencia.md): medição, folhas do vídeo inteiro, trechos de perto e `leitura.json`. Imagem parada não tem leitura: olhe e passe à ficha.
2. Rode `ficha <id> --nome "..." --descricao "..." --estilo E --regras "a | b | c"`. A descrição tem até três frases. As regras dizem como repetir o estilo: posição e tamanho do texto, tratamento das imagens, tipo de transição, ritmo. Os números entram sozinhos.
3. Diga em duas linhas o que caracteriza o estilo e que ele já aparece na biblioteca.

## Agentes

O `revisor` é obrigatório em todo vídeo e em toda mudança de desenho, porque quem fez não enxerga o próprio erro. O resto você faz na própria conversa quando o vídeo tem até 60 segundos: gasta menos do plano da pessoa. Em vídeo mais longo, use também `roteirista`, `arte` e `montador`, um de cada vez. Passe a eles só o identificador do vídeo e a tarefa.
