# Massinha

Abra `grandes.jpg`, `folha.jpg` e `leitura.json`. `codigo.py` é o código original, em 3D: não roda aqui, mas mostra tempos, poses e luz.

**A referência foi feita em 3D, e o palco daqui é 2D.** O que se alcança: a aparência da massa, a luz, o ritmo quadro a quadro e as partes soltas voando. O que não se alcança: câmera que dá a volta, luz que muda sobre o volume enquanto o boneco gira e deformação contínua da massa. Escolha histórias que não dependam disso e, se a pessoa pedir, diga.

| Ponto | Como é aqui |
|---|---|
| Matéria | Marcas de dedo e de espátula em tudo, inclusive parede e mesa. Borda gorda, nada reto, brilho úmido em pontos |
| Olhos | Bolinhas lisas e brilhantes: é o que dá vida |
| Luz | Uma lâmpada ou janela visível, sombra macia de contato, fundo desfocado como foto de maquete |
| Plano | Um só, com a câmera quase parada. A ação cresce dentro dele |
| Tempo | Doze poses por segundo. **Não suavize entre poses** |
| Peso | Objeto tomba por partes, achata ao pousar, assenta |

## Como fazer com imagens

1. **Tudo no mesmo ângulo e na mesma luz.** Escreva no começo de cada pedido: "foto de maquete de massinha, câmera de frente na altura do peito, lente 50 mm, lâmpada em cima à direita, janela clara à esquerda". Personagem que muda de ângulo entre poses denuncia o truque.
2. **Mais poses que nos outros estilos:** de 10 a 16 do personagem para 6 segundos de ação, com a pose anterior sempre anexada. Peça a do meio de todo gesto grande.
3. **Separe em peças o que se move:** cada camada, tampa ou objeto é uma imagem com a mesma luz. Tombar, voar, girar pouco e empilhar é código.
4. **Giro de mais de uns 20 graus pede imagem própria.** Girar o recorte mostra que ele é chapado.
5. **Ritmo:** `cadencia(lt, 12)` em tudo que é massa, com troca seca de pose e deslocamento de 2 a 4 px entre elas, para a massa respirar. Texto, luz e câmera ficam lisos.
6. **Tombo de pilha:** a primeira peça cai 0,38 s depois de a pilha inclinar, e as outras vêm a cada 0,17 s. O desvio para o lado termina antes de a queda começar.
7. **Rosto:** a boca fica logo abaixo do nariz e pequena. Baixa e larga, o boneco perde a graça.
8. **Sombra** em cada peça, no chão e em cima da peça de baixo. Desfoque só no fundo e no que está colado na câmera.

Reprova: massa lisa como plástico, sombra apontando para lados diferentes, membro que derrete de uma pose para outra, movimento liso de computador.
