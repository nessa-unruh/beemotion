# Ilustração vintage

Abra `grandes.jpg`, `folha.jpg` e `leitura.json`. `pedidos-imagens.md` tem o texto que gerou cada imagem e `codigo.py`, o código original, só para ler.

| Ponto | Como é aqui |
|---|---|
| Personagem | Elegante, olhos grandes, cabelo com volume, roupa simples com um acessório de cor forte |
| Olhar | Direto para quem assiste. Fecha os olhos ou olha de lado para comentar |
| Fala | A boca troca cerca de oito vezes por segundo, só enquanto há voz |
| Fundo | Pintado e desfocado, luz de fim de tarde, poeira brilhando |
| Contorno | Fio de luz dourada em cabelo e ombros. Une a figura ao lugar |
| Produto | Um plano só dele, enchendo a largura, com vapor ou brilho. Aparece no meio de uma frase |
| Letra | Cursiva grossa, uma ou duas palavras, no mesmo lugar, na hora em que são ditas |
| Fim | Gesto que aponta e uma palavra grande |

## Imagens a pedir

1. **A pose mãe**, da cintura para cima, de frente, boca fechada.
2. **Bocas na mesma pose:** fechada, entreaberta, aberta em A, em E sorrindo, em O pequena, em U de bico, dentes no lábio. Anexe a mãe e escreva "mude somente a boca; cabelo, olhos, roupa, mãos, tamanho e posição idênticos".
3. **Olhos e expressões:** piscando, olhos fechados de prazer, olho arregalado, olhar de lado, piscadela.
4. **Corpo:** segurando, mordendo com as duas mãos, apontando.
5. Produto grande, inteiro e mordido. Cenário vazio.

O ChatGPT muda detalhes mesmo quando se pede que não. Por isso, alinhe as imagens pelos olhos e **use de cada uma só a região da boca ou dos olhos**, com `colada`, em cima da pose mãe. `formaDaBoca()` escolhe a boca pela voz. Se cabelo ou roupa tremem na fala, a máscara está grande demais.

## O movimento

- **Cabelo é a metade da vida.** Ele segue a cabeça com atraso de 0,1 a 0,2 s, ondula sempre um pouco e dá um impulso nos acentos da fala. Faça com `dobra`: `esquerda` e `direita` para cada lado do cabelo, e o giro da cabeça lido um pouco antes, em `lt - 0.1`.
- **Cabeça em chaves**, uma pose por meia frase, entre -4 e 4 graus. Nunca balanço regular.
- **Corpo inteiro sobe** 10 a 13 px antes de morder e desce na mordida.
- **Troca de expressão** é seca e passa por um quadro de olho meio fechado. Esmaecer entre dois rostos duplica os olhos.
- **Planos:** meio, close do produto, meio, rosto de perto, meio. Cada um com aproximação de 3% a 10%.

| Já deu errado | Correção |
|---|---|
| Fios de cabelo desenhados por código pareciam riscos | Só o cabelo da imagem, dobrado |
| Braço passava por cima da manga | A manga é uma camada na frente |
| Antebraço ondulava ao subir | Trocar antes para a pose de braço erguido |
| Produto inteiro logo depois da mordida | A marca da mordida vale para todas as poses seguintes |
| Vídeo sem texto e com pouco som | Fala com boca, palavra na tela e som em cada gesto |

Boca pelo volume e pela palavra: fechada em M, B e P; bico em O e U; aberta em A; sorrindo em E e I. Nunca a mesma boca por mais de três trocas durante a fala.

Reprova: boca que mexe sem voz, rosto que muda de pessoa entre expressões, produto inteiro depois da mordida.
