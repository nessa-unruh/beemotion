# Beemotion: plano de SEO em português e inglês

Tarefa M2. 26/12/2026.

## O que este plano não tem

Não tive acesso a uma ferramenta de volume de busca. Os termos abaixo vieram da leitura dos resultados de busca e da especificação. **Antes de escrever os artigos, conferir volume e concorrência** no Planejador de palavras-chave do Google. Posição no Google não é garantida e costuma demorar, então o lançamento não pode depender deste canal.

## O que aparece hoje nas buscas

Consulta de 26/12/2026.

- Em português, buscas por motion graphics com Claude trazem tutoriais sobre Claude Motion e Remotion, como [Hashtag Treinamentos](https://www.hashtagtreinamentos.com/claude-motion-no-code) e [eesel](https://www.eesel.ai/pt/blog/claude-motion-animacoes).
- Em inglês, há mais guias e mais produtos disputando o tema, como [MindStudio](https://www.mindstudio.ai/blog/claude-code-video-editing-motion-graphics) e [Tella](https://www.tella.com/motion/motion-graphics-with-claude-code).
- O artigo da Hashtag ainda descreve o Claude Motion como beta. Um guia em português atualizado é uma abertura possível.

## Páginas e termos

| Página | Endereço PT | Termo principal PT | Endereço EN | Termo principal EN | Quando |
|---|---|---|---|---|---|
| Inicial | `/` | estúdio de motion graphics em português | `/en/` | motion graphics studio for windows | Lista de espera |
| 8 decisões antes de pedir um vídeo | `/guias/pedir-video-ao-claude` | como criar vídeo com claude | `/en/guides/ask-claude-for-a-video` | how to make a video with claude | Livre |
| Quanto custa | `/guias/custo-video-com-claude` | quanto custa fazer vídeo com claude | `/en/guides/claude-video-cost` | claude video cost | Livre, com preços do dia |
| Claude Motion: planos e limites | `/guias/claude-motion-planos` | claude motion no plano pro | `/en/guides/claude-motion-plans` | claude motion on pro plan | Livre, com revisão mensal |
| Roteiro antes da imagem | `/guias/roteiro-de-video-animado` | roteiro para vídeo animado | `/en/guides/animated-video-script` | animated video script | Livre |
| Tempo de leitura | `/guias/tempo-de-texto-na-tela` | quanto tempo deixar o texto no vídeo | `/en/guides/text-on-screen-time` | how long should text stay on screen | Livre |
| Estilos | `/estilos` | estilos de motion graphics | `/en/styles` | motion graphics styles | C3 |
| Instalação | `/ajuda/instalar` | instalar beemotion | `/en/help/install` | install beemotion | C8 |

A versão em inglês não é tradução literal: cada termo precisa da própria pesquisa. Pela especificação, ela entra no ar depois do lançamento no Brasil.

O nome Claude nos títulos desses guias descreve o assunto do artigo. Mesmo assim, entra na conferência das regras de marca, junto com a landing page. Não comprar anúncio com "Claude" no texto antes disso.

**Nome do produto:** já existem outros usos de "Bee Motion" e "Bemotion" (seção 19.1). Usar "Beemotion" sempre junto e acompanhado de "estúdio de motion graphics".

## Roteiro dos dois primeiros guias

**1. 8 decisões antes de pedir um vídeo ao Claude**
Responder logo na abertura: definir as 8 escolhas antes reduz as lacunas do pedido. Depois: objetivo, formato, duração, estilo, paleta, fonte, quem fala e chamada final. Fechar com um pedido pronto para copiar e convite para a lista. Não afirmar economia de uso.

**2. Quanto custa fazer vídeo com o Claude**
Abrir com a tabela de custos e a data. Valores vistos em 26/12/2026: Claude Pro por US$ 20 no plano mensal ou US$ 200 no anual ([Claude](https://claude.com/pricing)). O ElevenLabs Starter aparece por US$ 6 mensais, com licença comercial ([ElevenLabs](https://elevenlabs.io/pt/pricing)). Conferir de novo no dia, incluindo impostos, preço em reais e uso da API. O preço do ChatGPT não foi conferido.

## Parte técnica, para a montagem da página

- Um título principal por página, com título da aba e descrição próprios.
- `hreflang` entre `pt-BR` e `en`, com `x-default`. O visitante não é redirecionado à força pelo idioma.
- Endereço canônico, `sitemap.xml` e `robots.txt`.
- Dados estruturados: `SoftwareApplication` na página de venda, sem nota nem avaliação inventada; `VideoObject` nos vídeos; `BreadcrumbList` nos guias.
- Vídeo com imagem de capa, carregado sem atrasar o texto. Transcrição na página.
- Metas do Google para velocidade: LCP até 2,5 s, INP até 200 ms e CLS até 0,1.
- Imagem própria de compartilhamento para cada página.
- Google Search Console no dia da publicação.

## O que medir

Visitas por página, inscrições na lista, porcentagem de inscritos que já pagam o Claude, sistema usado e, depois da venda, assinaturas e reembolsos por origem.
