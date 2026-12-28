# Documentário 2.5D

Abra `grandes.jpg`, depois `folha.jpg` e `leitura.json`. **Estude a técnica e nunca repita tema, pessoa, objeto, história nem frase do exemplo.** 

| Ponto | Como é |
|---|---|
| Ritmo | 12 s, seis lugares. Em vídeo mais longo, cenas de 2 a 6 s com algo novo a cada segundo |
| Gancho | Fumaça se abre e revela o lugar. Cidade em branco, ano em vermelho, dígito a dígito |
| Espaço | Cada foto vira lugar: porta que se atravessa, parede com molduras à frente, mesa com papéis, mapa, jornal |
| Ação | O objeto da história se mexe: sai do gancho, viaja no mapa, volta. A câmera sozinha não conta nada |
| Câmera | Chega girada de 5 a 12 graus e assenta em 0,6 a 1 s. Na saída, mergulha em 0,2 s |
| Luz | A lâmpada acende falhando em 0,15 s. Resto escuro, com vinheta forte |
| Letra | Serifa itálica pesada, branca, de 104 a 150 px. A palavra-chave em vermelho, de 186 a 330 |
| Prova | Etiqueta rasgada com nome, legenda de máquina de escrever, data. Só com fato verdadeiro |
| Fim | O mesmo lugar do começo, com o caso resolvido, e a luz fechando |

## Como fazer aqui

`codigo.js` é o original de outra ferramenta, só para ler tempos e curvas. As funções daqui estão em `cenas.md`.

| Efeito | Aqui |
|---|---|
| Fumaça | Duas ou três imagens de fumaça ou `nuvem`, em `plano` de 1.3 a 1.6, subindo e sumindo em 1 s |
| Entrar na foto | `camera` com zoom até o vão da porta encher a tela, e a cena seguinte já aparece ali |
| Parede com profundidade | A foto da parede em `plano` 0.9, molduras recortadas da mesma foto em 1.15, objeto em 1. Atrás de tudo, a mesma foto maior e desfocada, para nunca aparecer fundo vazio |
| Objeto que some | Recua 24 px, gira 9 graus, voa crescendo e desfocando em 0,5 s. O contorno tracejado se desenha no lugar, com poeira |
| Mapa | O motor é 2D: use o mapa de cima, com giro leve, e escureça o alto. A linha se desenha, o objeto anda na ponta dela e balança 3 graus |
| Jornal | A página inteira em uma `camada`. O rosto sai do papel com sombra e o círculo se fecha em 0,45 s |
| Detalhe | Moldura vermelha no trecho e véu escuro no resto |
| Digitação e etiqueta | `texto` com jeito `escreve`. A etiqueta abre da esquerda para a direita em 0,35 s |
| Acabamento | `grao` médio, `vinheta` forte, poeira lenta. **Texto acima da vinheta** |

O original inclinava fotos e mapa em perspectiva real. Aqui, giro e escala substituem isso. Não planeje mesa vista de lado.

**Imagens de época:** use as enviadas pela pessoa ou de uso livre, com a página de origem anotada em `imagens.json`. Confira a licença de cada uma: foto antiga não é livre só por ser antiga. Não invente retrato de pessoa histórica como se fosse foto. Recriação, como moldura ou trajeto, não recebe legenda de foto real.

## Já deu errado

| Defeito | Correção |
|---|---|
| Fato errado no roteiro | Conferir em fonte antes de gravar a voz |
| Recorte comeu o casaco e o colarinho | Conferir sobre fundo colorido e completar o contorno à mão com `recorte` |
| Fundo vazio aparecia quando a câmera subia | Cenário maior que o quadro e versão desfocada atrás |
| Objeto afundava no mapa ou ficava atrás do texto | Posição própria, com a câmera reservando a faixa do texto |
| Etiqueta ficava pouco tempo | Entra junto com o nome falado e fica 1 s ou mais |
| Foto retocada apresentada como real | O que leva legenda de foto real é a foto original |
| Foto pequena ampliada 3 vezes | Só no fundo, com pouca luz. Em primeiro plano, até 1,5 vez |
