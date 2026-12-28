# Motion Machine: plano de SEO em português e inglês

Tarefa M2. 26/12/2026.

## O que este plano não tem

Não tive acesso a uma ferramenta de volume de busca. Os termos abaixo vieram da leitura dos resultados de busca e da especificação. **Antes de escrever os artigos, conferir volume e concorrência** no Planejador de palavras-chave do Google. Posição no Google não é garantida e costuma demorar, então o lançamento não pode depender deste canal.

## O que aparece hoje nas buscas

Consulta de 26/12/2026.

- Buscas amplas por modelos em português trazem Canva, CapCut e Renderforest. Disputar "modelos de vídeo" logo no início é pouco realista.
- Buscas por segmento, como clínica de estética, também trazem [Canva](https://www.canva.com/pt_pt/modelos/s/estetica/) e [FlexClip](https://www.flexclip.com/pt/template/bc7f4323-modern-dental-clinic-medical-instagram-promo), além de pacotes na Hotmart. Há concorrência, mas a página pode ser mais específica.
- Em inglês, aparecem Adobe Express, Envato, Linearity e CapCut.

**Estratégia:** termos longos, por segmento e por tipo de cena, com modelo real e texto útil em cada página.

## Páginas e termos

| Página | Endereço PT | Termo principal PT | Endereço EN | Termo principal EN | Quando |
|---|---|---|---|---|---|
| Inicial | `/` | modelos de motion graphics editáveis | `/en/` | editable motion graphics templates | Lista de espera |
| Ideias para clínica | `/ideias/videos-para-clinica` | ideias de vídeo para clínica | `/en/ideas/clinic-videos` | video ideas for clinics | Livre |
| Ideias para padaria | `/ideias/videos-para-padaria` | ideias de vídeo para padaria | `/en/ideas/bakery-videos` | video ideas for bakeries | Livre |
| Área segura | `/guias/area-segura-reels` | área segura do reels | `/en/guides/reels-safe-zone` | instagram reels safe zone | Livre, com medidas do dia |
| Estrutura de vídeo | `/guias/estrutura-de-video-curto` | roteiro para reels de negócio | `/en/guides/short-video-structure` | short video script structure | Livre |
| Descrever imagem | `/guias/como-descrever-imagem-para-ia` | como descrever imagem para ia | `/en/guides/describe-an-image-for-ai` | how to write an image prompt | Livre |
| Modelo | `/modelos/nome-do-modelo` | modelo de vídeo para [uso] | `/en/templates/template-name` | [use] video template | P1 |
| Segmento | `/modelos/para/clinica` | modelo de vídeo para clínica | `/en/templates/for/clinics` | clinic video template | P1, com modelo adequado |
| Tipo de cena | `/cenas/antes-e-depois` | animação de antes e depois | `/en/scenes/before-and-after` | before and after animation | P1 |

**Regra contra página vazia:** uma página de segmento só existe se tiver ao menos um modelo adequado e texto próprio. Não gerar dezenas de páginas trocando só o nome da profissão.

A versão em inglês não é tradução literal: cada termo precisa da própria pesquisa. Pela especificação, ela entra no ar depois do lançamento no Brasil.

**Nome do produto:** motionmachine.com pertence a terceiros, e já existem outros usos do nome (seção 19.1). A busca pelo nome pode levar a outros sites. Usar "Motion Machine" acompanhado de "modelos de motion graphics".

## O que cada página de modelo traz

1. Prévia do vídeo e botão para usar o modelo.
2. Para que serve e quando não é a melhor escolha.
3. Formato, duração e quantidade de cenas.
4. O que dá para trocar e o limite de caracteres dos textos.
5. Um exemplo adaptado, identificado como exemplo.
6. Modelos do mesmo estilo.

## Roteiro dos dois primeiros guias

**1. 5 vídeos que uma clínica pode publicar**
Abrir com a lista dos cinco: apresentação da equipe, dúvida frequente, preparo para a consulta, como chegar e horários. Para cada um: gancho, três cenas e chamada. Não prometer resultado de tratamento. Conferir as regras de publicidade do conselho profissional, em especial sobre antes e depois.

**2. Onde o seu texto some no Reels**
Abrir com o desenho da área livre em 1080x1920. Separar post orgânico e anúncio, porque as medidas da especificação são diferentes: as de anúncio vêm do guia da Meta, e as de post vêm de medição de terceiro. Medir de novo antes de publicar e informar data e aparelho.

## Parte técnica, para a montagem da página

- Um título principal por página, com título da aba e descrição próprios.
- `hreflang` entre `pt-BR` e `en`, com `x-default`. O visitante não é redirecionado à força pelo idioma.
- Filtros da galeria não criam endereços indexáveis. Só segmentos e modelos com texto próprio entram no `sitemap.xml`.
- Dados estruturados: `VideoObject` em cada modelo e `BreadcrumbList` na navegação, sem nota nem avaliação inventada.
- Galeria com imagem de capa. O vídeo carrega quando aparece na tela.
- Metas do Google para velocidade: LCP até 2,5 s, INP até 200 ms e CLS até 0,1.
- Google Search Console no dia da publicação.

## O que medir

Visitas por página, inscrições por segmento, aparelho informado, modelos abertos e, depois da venda, assinaturas, vídeos exportados e reembolsos por origem.
