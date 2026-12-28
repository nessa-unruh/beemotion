# Estilos de animação e de desenho

Complemento da especificação do **Beemotion** (Projeto 1) e do **Motion Machine** (Projeto 2). O projeto já está em andamento. Este arquivo **substitui a seção 9 (Estilos)** da especificação e não muda o restante.

- **Data:** 26/12/2026
- **[DECIDIDO]**: aprovado pela Vanessa.
- **[PROPOSTA]**: sugestão, pode ser ajustada.
- **[TESTAR]**: precisa de validação técnica.

## 1. Como a escolha funciona [DECIDIDO]

A pessoa escolhe em três níveis:

1. **Estilo de animação:** a referência principal. Define como o vídeo se move e monta as cenas.
2. **Estilo de desenho:** como as imagens são feitas. Exemplo: massinha, guache, lápis de cor.
3. **Opções do estilo:** ajustes próprios daquele estilo de animação. Exemplo: tipo de papel na colagem, ou quantidade de camadas no produto.

O desenho não fica preso à animação. "Explicativo com bonequinhos" pode sair em massinha, guache ou lápis de cor.

**No painel**

- Ao escolher a animação, aparecem só o desenho e as opções que fazem sentido para ela.
- Tudo já vem com um padrão marcado. Quem não quiser configurar pode seguir direto.
- No máximo 5 opções à vista por estilo. O restante fica em "Mais opções". [PROPOSTA]
- Cada animação tem uma prévia curta em movimento.
- Cada desenho mostra **a mesma cena**, para facilitar a comparação.
- "Ver todos os desenhos" libera combinações fora das recomendadas.

**Um estilo só, ou uma combinação pronta [DECIDIDO, 27/12/2026]**

- O padrão é **um estilo de animação no vídeo inteiro**. O Claude não mistura por conta própria, e não há troca de estilo por cena no roteiro nem no editor. A mistura livre por cena foi testada e reprovada pela Vanessa: parecia colagem de vídeos diferentes.
- Na criação, a pessoa pode escolher uma combinação: **Animação + produto**, com Animação clássica ou Cartoon articulado, e **Mascote + produto**, marcada como "Próximo" até o estilo do mascote existir.
- **Qualquer produto:** comida, bebida, joia, eletrônico, roupa, beleza, casa e outros. A pessoa descreve e manda até 8 fotos. Não há lista fechada.
- O Claude analisa o produto e decide como mostrar: abrir em partes, zoom em detalhe, etiquetas, giro, surgimento ou uso. Só descreve característica real.
- **Tudo parece um vídeo só:** mesmo mundo, paleta, letras, luz e fio condutor. O personagem toca o produto, e a ação dele provoca o que acontece. O desenho pode ser diferente: produto em foto real com personagem desenhado é permitido.

**O movimento é do Claude [DECIDIDO, 27/12/2026]**

- O acervo de movimentos é um só, comum a todos os estilos, e fica nas instruções da pasta do estúdio. Cada estilo indica os que combinam mais, e o Claude escolhe livremente.
- O vídeo é dinâmico: entrada, câmera, corte e composição não se repetem de uma cena para outra, a não ser de propósito.
- **Gancho em todo vídeo:** movimento, fala quando há voz, som e, na maioria dos casos, texto na tela já no primeiro segundo.
- Na criação, a pessoa escolhe tema, objetivo, referência, desenho, cores, letras, logo, formato, duração, voz e mascote, mais as opções de aparência e conteúdo do estilo. Movimento, câmera, zoom, entrada, transição, profundidade e ritmo de troca saem da criação e ficam só no editor, com "Variado" como padrão.
- Estilos, biblioteca e referência ensinam a linguagem. O Claude cria cenas novas para o tema. Repetir a estrutura pronta é papel do Motion Machine.

## 2. Os 15 estilos de animação [DECIDIDO]

Os desenhos e as opções de cada estilo são [PROPOSTA].

### 1. Estilo Vox

- **Como é:** recortes de foto ilustram cada frase, com papel, setas, marca-texto, mapas e jornal. Cortes rápidos.
- **Bom para:** explicar temas, notícias, curiosidades, finanças.
- **Desenhos:** recorte editorial (padrão), colagem recortada, halftone, gravura antiga.
- **Opções**
  - Fundo: papel claro, papel pardo, jornal, cor chapada, quadriculado
  - Destaques: marca-texto, círculo à mão, setas, sublinhado
  - Cor de destaque: uma cor da paleta
  - Elementos extras: mapa, gráfico, documento, linha do tempo
  - Textura: limpa, impressa, tela antiga
- **Nome:** "Estilo Vox" em tudo que a pessoa vê. É marca de terceiro; a Vanessa foi avisada e decidiu usar (28/12/2026). O identificador interno continua `explicativo-editorial`.

### 2. Documentário cinematográfico 2.5D

- **Como é:** foto separada em camadas, com profundidade, luz de cena e câmera passeando.
- **Bom para:** história, arte, biografias, mistério.
- **Desenhos:** foto realista com recortes (padrão), foto em preto e branco com grão, tinta a óleo, gravura antiga.
- **Opções**
  - Clima: misterioso, emocionante, solene, nostálgico
  - Luz: foco de galeria, janela, noite, luz de vela
  - Câmera: aproximar, afastar, lateral, sobrevoo
  - Elementos: fotos antigas, papel rasgado, molduras, poeira no ar
  - Profundidade: suave, média, forte

### 3. Colagem gráfica

- **Como é:** tipografia forte, máscaras e peças que giram, orbitam e se sobrepõem.
- **Bom para:** moda, beleza, cultura, marcas com atitude.
- **Desenhos:** halftone (padrão), colagem recortada, risografia, papel em camadas, gravura antiga.
- **Opções**
  - Visual: escuro com brilho, claro em papel, colorido pop
  - Composição: central, espalhada, em órbita, em grade
  - Bordas: corte limpo, tesoura, papel rasgado
  - Rabiscos por cima: sem, poucos, muitos
  - Sombra: sem, leve, papel levantado

### 4. Produto em camadas

- **Como é:** o produto se desmonta e remonta, com etiquetas em cada parte.
- **Bom para:** comida, cosméticos, eletrônicos, roupas, móveis.
- **Desenhos:** foto recortada em fundo chapado (padrão), 3D fofo, massinha, cor chapada.
- **Opções**
  - Movimento: desmontar, montar, cair em camadas, girar
  - Quantidade de camadas: 3 a 8
  - Etiquetas: nome, benefício, número, preço, sem etiqueta
  - Fundo: cor única, duas cores, círculo atrás, raios
  - Detalhes: respingos, fumaça, brilho, ingredientes voando
- **Assets:** pedir uma imagem para cada camada, no mesmo ângulo e na mesma luz.

### 5. Mascote apresentador

- **Como é:** o mascote interage com o produto e conduz a fala.
- **Bom para:** comércio local, comida, marcas infantis, serviços.
- **Desenhos:** o do próprio mascote (padrão), cartoon, cartoon retrô, 3D fofo, massinha.
- **Opções**
  - Mascote: usar um salvo, criar novo
  - Personalidade: engraçado, simpático, exagerado, sério
  - Produto: foto real, mesmo desenho do mascote
  - Fundo: raios, cor chapada, cenário, loja
  - Fala: narração, voz do mascote, balão de texto

### 6. Narrativa cinematográfica

- **Como é:** conta uma história com clima, suspense e luz de cinema.
- **Bom para:** segurança, saúde, seguros, imóveis, campanhas emocionais.
- **Desenhos:** foto cinematográfica (padrão), foto realista colorida, quadrinhos, tinta a óleo.
- **Opções**
  - Gênero: suspense, emoção, superação, humor
  - Cores: laranja e azul, frio, quente, preto e branco
  - Elementos: relógio, chuva, câmera de segurança, mensagem de celular
  - Ritmo: lento, crescente, rápido
  - Final: revelação, produto, frase, logo

### 7. Tipografia animada

- **Como é:** a palavra é o elemento principal.
- **Bom para:** frases, ganchos, anúncios, anúncios de vaga ou evento.
- **Desenhos:** texto e formas (padrão), foto ao fundo, duotone, rabisco.
- **Opções**
  - Entrada: palavra por palavra, letra por letra, bloco, máquina de escrever
  - Movimento: suave, batida, elástico, corte seco
  - Tamanho: discreto, grande, tela cheia
  - Destaque: cor, tamanho, caixa, sublinhado
  - Fundo: cor única, troca por frase, textura, foto

### 8. Pôster editorial

- **Como é:** um pôster por frase, zoom lento e corte no ritmo da voz.
- **Bom para:** marca pessoal, reflexão, moda, frases fortes.
- **Desenhos:** foto em preto e branco com grão (padrão), duotone, halftone, foto realista colorida.
- **Opções**
  - Composição: texto em cima, embaixo, atrás da pessoa, tela cheia
  - Zoom: aproximar, afastar, alternar, parado
  - Grão: sem, leve, forte
  - Cor de fundo: uma só, alternada por pôster
  - Troca: corte seco, piscada, deslizar

### 9. Apresentação de software (SaaS)

- **Como é:** telas, cursor, cliques e cartões em movimento limpo.
- **Bom para:** aplicativos, sites, cursos online, serviços digitais.
- **Desenhos:** telas e ícones em cor chapada (padrão), 3D fofo, traço simples.
- **Opções**
  - Tela: celular, computador, as duas, só cartões
  - Origem: imagem enviada pela pessoa, tela ilustrativa
  - Visual: claro, escuro, vidro, blocos arredondados
  - Movimento: cursor, zoom no detalhe, telas empilhadas, rolagem
  - Elementos: notificações, gráficos, avaliações, botões
- **Regra:** tela ilustrativa não pode parecer uma função que o produto não tem. Avaliação e número precisam ser reais.

### 10. Flat motion

- **Como é:** formas e ícones em movimento suave.
- **Bom para:** empresas, educação, saúde, processos.
- **Desenhos:** cor chapada (padrão), traço simples, papel em camadas, risografia.
- **Opções**
  - Cenário: ícones soltos, cena completa, infográfico
  - Pessoas: sem, simples, detalhadas
  - Formas: arredondadas, geométricas, orgânicas
  - Transição: forma que cresce, deslizar, objeto que vira outro
  - Contorno: sem, fino, grosso

### 11. Cartoon articulado

- **Como é:** personagem anda, gesticula e mexe a boca, com movimento exagerado e elástico.
- **Bom para:** humor, redes sociais, público jovem.
- **Desenhos:** cartoon (padrão), quadrinhos, rabisco, cor chapada, massinha.
- **Opções**
  - Exagero: leve, médio, muito
  - Personagens: 1, 2, 3 ou mais
  - Cenário: simples, completo, cor única
  - Expressões: discretas, caricatas
  - Efeitos: balões, linhas de velocidade, estrelas, onomatopeias

### 12. Retrô anos 30

- **Como é:** braços de borracha, corpo quicando e movimento no ritmo da música.
- **Bom para:** hamburguerias, cafés, barbearias, marcas nostálgicas.
- **Desenhos:** cartoon retrô (padrão), gravura antiga, traço simples.
- **Opções**
  - Cor: preto e branco, sépia, duas cores, colorido
  - Película: limpa, leve, muito gasta
  - Movimento: quicar, dançar, caminhar no ritmo
  - Mistura: tudo desenhado, desenho com foto real
  - Cartelas de texto: com, sem
- **Regra:** criar personagens próprios. Não reproduzir personagens conhecidos.

### 13. Explicativo com bonequinhos

- **Como é:** personagens simples encenam a história enquanto um narrador explica.
- **Bom para:** ensinar, saúde, direitos, finanças, treinamento.
- **Desenhos:** traço simples ou cor chapada (padrão), massinha, guache, lápis de cor, giz de cera.
- **Opções**
  - Boneco: palito, cabeça grande, silhueta, detalhado
  - Cenário: branco, simples, completo
  - O desenho aparece: pronto, sendo traçado, peça por peça
  - Apoios: ícones, setas, números, palavras-chave
  - Quem fala: só narrador, narrador e personagens

### 14. Animação clássica de personagens

- **Como é:** desenho animado tradicional. Conta uma história com começo, meio e fim, cenário e diálogo.
- **Bom para:** histórias, conteúdo infantil, campanhas, séries para redes.
- **Desenhos:** **livre**. Destaque para cartoon, guache, aquarela, lápis de cor, massinha, anime e infantil.
- **Opções**
  - Gênero: aventura, comédia, romance, fantasia, dia a dia
  - Personagens: quantidade, nome e voz de cada um
  - Cenário: casa, cidade, natureza, escola, fantasia, descrever
  - Planos: abertos, próximos, variados
  - Época: atual, antiga, futurista

### 15. Cena 3D

- **Como é:** um mundo em 3D com a câmera andando por dentro.
- **Bom para:** imóveis, lojas, produtos, maquetes, segurança.
- **Desenhos:** 3D fofo (padrão), 3D de cinema, cor chapada.
- **Opções**
  - Lugar: maquete, loja, casa, estúdio
  - Luz: dia, fim de tarde, noite
  - Material: fosco, realista, papel
  - Câmera, só no editor: passeio, giro em volta, sobrevoo
- **Situação:** aprovado em 27/12/2026 e marcado como "Próximo". É feito com o Blender, instalado no computador da pessoa.

### Diferença entre os estilos de personagem

| Estilo | Foco |
|---|---|
| 5. Mascote apresentador | O personagem da marca mostra o produto |
| 11. Cartoon articulado | O jeito de mover, exagerado e engraçado |
| 12. Retrô anos 30 | A época e o ritmo |
| 13. Bonequinhos | Explicar um assunto |
| 14. Clássica | Contar uma história |

## 3. Os 28 estilos de desenho

| Grupo | Estilos |
|---|---|
| Foto | Realista colorida, cinematográfica, preto e branco com grão, duotone |
| Impressão e recorte | Recorte editorial, halftone, colagem recortada, papel em camadas, risografia, gravura antiga |
| Personagem e ilustração | Cartoon, cartoon retrô, quadrinhos, anime, infantil, cor chapada |
| Feito à mão | Traço simples, rabisco (doodle), lápis de cor, giz de cera, carvão |
| Pintura | Guache, aquarela, tinta a óleo |
| 3D | Massinha, 3D fofo, 3D de cinema, feltro ou pelúcia |

### Opções dentro do desenho [PROPOSTA]

| Grupo | O que a pessoa pode ajustar |
|---|---|
| Foto | Luz, enquadramento, fundo real ou recortado, intensidade do grão |
| Impressão e recorte | Tamanho dos pontos, tipo de borda, textura do papel, número de cores |
| Personagem e ilustração | Espessura do contorno, sombra, proporção do corpo, nível de detalhe |
| Feito à mão | Espessura do traço, traço firme ou solto, textura do papel, preenchimento |
| Pintura | Pinceladas suaves ou marcadas, quantidade de água ou tinta, papel ou tela |
| 3D | Brilho, marcas de dedo na massinha, proporção, tipo de luz |

### Regras do desenho

- O desenho vale para o vídeo inteiro: cenário, objetos e personagens.
- **Trocar o desenho exige gerar as imagens de novo.** O painel avisa antes e mostra quantas serão refeitas.
- Halftone, grão, duotone e contorno simples são tratamentos do motor e mudam na hora.
- O movimento acompanha o material. Massinha e papel usam menos quadros por segundo; guache e lápis podem ter leve tremor. [PROPOSTA]
- O mascote salvo mantém o próprio desenho. Se a pessoa escolher outro, o painel pergunta se quer recriá-lo.
- Nos prompts, descrever técnica, material, traço e luz. Não pedir "no estilo de" artista vivo, estúdio ou personagem conhecido.

## 4. Opções comuns a todos

Ficam fora das opções do estilo, porque valem sempre: formato, duração, paleta, fontes, narração e vozes, música, legenda, ritmo geral e logo.

**Legenda dinâmica** é um recurso disponível em todos os estilos, e não um estilo.

## 5. Vídeo de referência

A referência enviada pela pessoa é lida em **três partes separadas**: animação, desenho e opções. Ela pode usar tudo ou trocar só uma parte. Exemplo: o movimento da referência com desenho em massinha.

O sistema aproxima a direção visual. Não copia imagens, logo, personagens ou cenas do vídeo original.

## 6. Assets de personagem

1. O Claude define a lista exata pelo roteiro: personagens, poses, expressões, bocas, partes separadas do corpo, objetos e cenários.
2. A pessoa aprova a imagem-base de cada personagem.
3. O GPT gera o restante com a imagem-base como referência e fundo transparente.
4. Os arquivos voltam para a pasta, e o Claude confere se o personagem continua igual.
5. O Claude monta e anima. Só a pose com problema é refeita.

## 7. Nos dois produtos

| | Beemotion | Motion Machine |
|---|---|---|
| Animação | A pessoa escolhe um dos 15, ou uma combinação com produto | Cada modelo já pertence a um estilo |
| Desenho | Recomendados primeiro, com acesso a todos | Só os desenhos testados naquele modelo |
| Opções | Mudam o pedido ao Claude ou o vídeo pronto | Controles prontos na tela |
| Trocar o desenho | Novas imagens pelo GPT | Prompt para copiar ou créditos |

## 8. Dados

Cada estilo é um arquivo, para que novos estilos entrem sem mexer no painel. O exemplo abaixo é [PROPOSTA].
{
  "id": "colagem-grafica",
  "nome": "Colagem gráfica",
  "desenhoPadrao": "halftone",
  "desenhosRecomendados": ["halftone", "colagem-recortada", "risografia", "papel-camadas", "gravura-antiga"],
  "opcoes": [
    {
      "id": "bordas",
      "rotulo": "Bordas",
      "tipo": "escolha",
      "valores": ["corte-limpo", "tesoura", "papel-rasgado"],
      "padrao": "tesoura",
      "efeito": "imediato"
    }
  ]
}
O campo `efeito` informa o que a mudança exige:

- `imediato`: muda na hora, pelo motor.
- `novas-imagens`: precisa gerar imagens de novo.
- `novo-roteiro`: altera texto ou cenas.
- `claude`: precisa de uma mudança no motor.

O painel usa esse campo para avisar **antes** da troca. Nenhuma opção aparece sem funcionar de verdade.

## 9. Ordem de construção [PROPOSTA]

1. **Base:** 8, 7 e 3
2. **Recorte e câmera:** 1, 2, 4 e 6
3. **Personagens:** 5, 13, 11, 12 e 14
4. **Formas e telas:** 9 e 10
5. **3D com Blender:** 15

Em 27/12/2026 a Vanessa adiantou o 2, o 4, o 11 e o 14, que estão prontos junto com o 8, o 7 e o 3.

Os 15 entram no lançamento. Se uma etapa já estiver em andamento, continuar de onde está.

**Um estilo está pronto quando:**

- Funciona com dois temas diferentes.
- Funciona com o desenho padrão e pelo menos mais dois recomendados.
- Todas as opções mudam o resultado de verdade.
- Fica claramente diferente dos outros.
- A Vanessa aprovou um vídeo de teste.

## 10. Novidades futuras [PROPOSTA]

- **Animação:** stop motion, rabisco sobre foto, lançamento de tecnologia, mapa animado, bento grid, vidro, scrapbook, brutalista, conversa de celular, glitch, VHS, neon, quadro branco, infográfico, ciência ilustrada, morphing, líquido e 3D simples.
- **Desenho:** isométrico, pixel art, Bauhaus, Memphis, Y2K, vaporwave, pop art, surrealista, low poly, blueprint, adesivo e xerox.

## 11. Mensagem para colar no projeto em andamento

> Leia o arquivo ESTILOS_DE_ANIMACAO_E_DESENHO.md. Ele substitui a seção 9 da especificação, e o restante continua valendo.
>
> Não recomece o que já foi feito. Primeiro, compare com o que existe hoje e me diga em poucas linhas o que já está pronto, o que muda e o que falta. Depois atualize o TAREFAS.md e continue o trabalho.
>
> No painel, a escolha deve ter três níveis: estilo de animação, estilo de desenho e opções daquele estilo. Me mostre essa tela para aprovação antes de construir todos os estilos.
