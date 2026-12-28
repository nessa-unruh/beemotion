# Checklist do Beemotion

Atualizado em 27/12/2026 (Brasília). Um agente por vez, e cada parte só começa com o ok da Vanessa.

## Parte 1. Base (feita)
- [x] Caminho pedido, roteiro, imagens, vídeo e editor
- [x] Pôster editorial, Tipografia animada e Colagem gráfica
- [x] Login, licença e troca de computador no servidor

## Parte 2. Qualidade e estilos novos (feita, aguardando aprovação)
- [x] Instruções do Claude com o nível do manual, gancho obrigatório e movimentos variados
- [x] Acervo comum de movimentos, na pasta do Claude
- [x] Um estilo só por padrão, sem troca de estilo por cena
- [x] Combinação Animação + produto, para qualquer produto, com descrição e fotos
- [x] Produto em camadas, Documentário 2.5D, Cartoon articulado e Animação clássica
- [x] Desenho 3D de cinema
- [x] Criação sem as opções de movimento, câmera, zoom e transição
- [x] Arquivo final em -14 LUFS, com e sem narração
- [x] Link novo, com dois exemplos de Animação + produto: comida e caixa de som

## Próximo, logo depois do vídeo "Silêncio"
- [x] Criação: campo para descrever o que é divulgado (produto físico, digital, serviço ou outro), com orientação do que escrever
- [x] Criação: aparência do produto, real (fiel às fotos) ou desenhado
- [x] Criação: enviar referências em quase todos os estilos, dizendo o que é cada uma e como usar
- [x] Claude: produto real em partes, ângulos e detalhes copiados das fotos da pessoa, com linguagem de fotografia e imperfeição pedida
- [x] Claude: foto amadora vira foto profissional, mudando só a fotografia, nunca o produto
- [x] Claude: comparar com a foto original, limpar bordas e corrigir a cor
- [x] Referência da Blair House no LEIA.md de referencias/

## Parte 3. Blender e cenas programadas
- [ ] Receber animações do Blender no vídeo
- [ ] Claude programar uma cena especial
- [ ] Estilo Cena 3D

## Parte 4. Biblioteca
- [ ] Tela da biblioteca, com busca e filtros
- [ ] Vídeos de referência de cerca de 30 segundos
- [ ] Criar a partir de uma referência, com cenas novas
- [ ] Referência enviada pela pessoa

## Parte 5. Estilos restantes e mascote
- [ ] Estilo Vox, Narrativa cinematográfica e Retrô anos 30
- [ ] Bonequinhos, Apresentação de software e Flat motion
- [ ] Combinação Mascote + produto
- [ ] Mascote apresentador, com criação, poses e biblioteca de mascotes

## Parte 6. Completar criação e editor
- [ ] Formatos horizontal, quadrado e 4:5
- [ ] Vozes com amostra
- [ ] Mais elementos
- [ ] Editor em telas pequenas
- [ ] Melhorias visuais da Vanessa

## Parte 7. Editar seu vídeo
- [ ] Enviar gravação, cortar pela transcrição, legendas e animações

## Parte 8. Aplicativo
- [ ] Instalador novo, com tudo ligado e com login
- [ ] Teste no Windows, com o Claude de verdade

## Parte 9. Venda
- [ ] Créditos e pagamento
- [ ] Vídeos de instrução
- [ ] Landing page e domínio

## Decisões da Vanessa
- [ ] Região do Supabase: Estados Unidos ou São Paulo
- [ ] Imagens do ChatGPT: automáticas ou manuais na versão vendida

## Regra dos modelos aprovados (27/12, 06:51)
- [ ] A partir do "Silêncio", só entra no produto modelo de vídeo aprovado pela Vanessa.
- [ ] De cada modelo, guardar o código das cenas em `produto/exemplos/<video>/` e um `correcoes.md` com cada correção pedida: defeito, solução e regra geral.
- [ ] Quando a implantação for liberada, essas regras vão para as instruções do Claude do cliente como técnica a estudar, não como cena a copiar.

## Leitura de vídeo em JSON (27/12, 06:52), depende do resultado do "Silêncio"
- [ ] Uma leitura em JSON por estilo, feita dos modelos aprovados: modelo da seção 5 do manual mais a lista cena a cena (início, fim, ação do herói, planos, câmera, transição, texto).
- [ ] Instrução para o Claude do cliente fazer a mesma leitura quando receber um vídeo de referência, antes de criar. Só a técnica, nunca história, personagem ou marca.
- [ ] Se só os quadros foram vistos, a ficha registra que o áudio não foi ouvido.
- Obs.: no "Silêncio" as 12 cenas já estavam programadas quando o pedido chegou, a partir das anotações de técnica das referências.

## Troca do motor (27/12, 07:04), nível a atingir: "Silêncio"
- [x] "Silêncio" aprovado pela Vanessa na imagem (07:03). Som em aberto até a chave do ElevenLabs
- [ ] Motor de cenas programadas dentro do Beemotion
- [ ] Textos, tempos, cores e sons editáveis; o resto muda pedindo ao Claude
- [ ] "Silêncio" exportado pelo Beemotion, igual ao aprovado
- [ ] Prova: vídeo de outro tema, pedido pelo próprio Beemotion, sem ajuda nossa
- [ ] Instalador novo com o motor
