# Colagem gráfica

Abra `grandes.jpg`, depois `folha.jpg` e `leitura.json`. Os quadros são de um trabalho real, com marca e personagem de uma empresa: **estude a técnica e nunca repita marca, personagem, produto, lugar, história nem frase.** Para acabamento e processo das imagens, use `modelos/cartoon-anos-40/`.

| Ponto | Como é |
|---|---|
| Ritmo | Cerca de 27 s, com corte de 1 a 2,5 s e movimento contínuo dentro de cada cena |
| Gancho | Uma pergunta que contraria o senso comum e um rosto grande no centro, com símbolos girando em volta |
| Imagem | Fotos recortadas em preto e branco, com retícula ou alto contraste, sobre uma cor só, muito forte |
| Ideia | Cada frase vira um objeto que a contradiz ou exagera: rosto que se abre e mostra outro, caveira no lugar do rosto, batom com caveira, cofre com olhos riscados |
| Troca | O papel se rasga e outra imagem está por baixo. A câmera entra em um detalhe e sai em outra cena. O rosto muda no mesmo lugar |
| Mão | Rabiscos, círculos, setas e traços feitos com giz ou caneta marcam o que importa |
| Cor | Vermelho-escuro ou outra cor única, preto, creme e um brilho leve em volta dos claros |
| Letra | Serifa de personalidade, em maiúsculas, com tamanhos muito diferentes, atrás e na frente das fotos |
| Ar | Partículas, moedas, bolhas ou relógios do próprio assunto em primeiro plano |

**Imagens:** rosto de frente em duas ou três idades ou estados com o mesmo enquadramento, objetos do tema recortados, texturas de papel. Retícula, rasgo, rabisco e brilho são por código.

## Números do código original

`codigo.js` é só para ler.

- **Dois ritmos juntos:** recorte se move a 12 desenhos por segundo, com `cadencia(lt, 12)`. Câmera e texto, lisos. Sem isso parece slide.
- **Sombra de papel** em todo recorte, para a direita e para baixo, macia, a 45%. A borda rasgada tem um filete claro.
- **Palavra** sobe de dentro da linha, letra por letra, com 0,03 s entre elas e um giro pequeno que some.
- **Congelar na palavra-chave:** o fundo escurece, tudo para no quadro exato, a câmera sacode por 0,4 s e a palavra carimba de 1,7 para 1 em 0,16 s.
- **Objeto montado em blocos:** corte a imagem em 20 a 25 pedaços e traga um a um, com arco e giro, até encaixar.
- **Rebobinar:** as cenas anteriores passam ao contrário em 1 s, com faixas deslocadas. Serve para juntar três ideias em uma.
- **Contorno feito de objetos:** cartas, moedas ou flores em distâncias iguais formam o desenho.

| Já deu errado | Correção |
|---|---|
| Objeto girando passava na frente do rosto ou da palavra | O que está atrás é desenhado antes; o da frente passa abaixo do rosto |
| Pessoa diferente de uma cena para outra | A mesma pessoa em todos os recortes, pedida na mesma conversa |
| Primeiro quadro sem título | O título já está no quadro zero |
| Parede com repetição visível | Fileiras deslocadas entre si |
