# Voz e som

## Antes de gerar

- Rode `voz <video> --estimar` e diga o gasto em uma linha. Voz, efeito e música só são gerados depois da aprovação do roteiro: antes disso os comandos recusam.
- Cada cena é um arquivo. Se uma fala sair ruim, gere só ela: `voz <video> c3 --refazer`.
- O sotaque e o timbre vêm da voz que a pessoa escolheu. Texto nenhum conserta uma voz errada: nesse caso, sugira trocar no painel.

## Escolher a voz

Com `voz.escolha: "claude"` no pedido, a escolha é sua, depois do roteiro escrito:

1. Rode `vozes`, ou `vozes portuguese`, `vozes female`. As que a pessoa salvou vêm primeiro, com `"salva": true`: prefira uma delas quando servir ao personagem.
2. Para cada personagem que fala, escolha pela idade, pelo temperamento e pelo papel na história. Português do Brasil, sempre que houver. Em conversa, vozes bem diferentes entre si, para se saber quem fala de olhos fechados.
3. Escreva em `elenco`, no `roteiro.json`: `id`, `nome`, `voz`, `vozNome` e `porque`, em uma frase. Se ninguém fala, sem `elenco`.
4. Sem chave, `vozes` recusa. Escreva o `elenco` sem `voz` e siga: o painel mostra à pessoa onde guardar a chave.

Você não ouve a voz. Quem confirma é a pessoa, no painel, e a troca dela vale mais que a sua escolha.

- Sugira que a pessoa ouça de três a cinco opções com a primeira frase do roteiro e compare calor, clareza, idade e naturalidade. Voz abafada ou dura se troca, não se conserta.
- Criar voz por descrição é no site do ElevenLabs, em inglês: "Native Brazilian Portuguese. [gênero], [idade]. Studio-quality recording. [persona e emoção]. [timbre e ritmo]." Para sotaque forte, `thick`, com o traço de fala: "thick Minas Gerais accent, soft and unhurried". Depois, o identificador vai no painel.
- Nunca clone nem imite uma pessoa sem autorização dela.

## Como escrever a fala

- Frase curta, de gente. De 130 a 160 palavras por minuto, contando as pausas. Deixe espaço para a ação sem fala.
- Número por extenso na fala e em algarismo na tela: "vinte e nove reais" e "R$ 29".
- Sigla, marca ou palavra que a voz erra: escreva em `fala` do jeito que se fala, e o certo em `linha` ou `destaque`.
- Reticências fazem pausa. MAIÚSCULAS dão ênfase em uma palavra, no máximo uma por frase. Não use `<break>`.
- Emoção entre colchetes, em inglês e curta, quando a cena pedir: `[excited]`, `[whispers]`, `[laughs]`. Uma por fala, no máximo.
- História e humor pedem menos fala, de 70 a 125 palavras por minuto: ação e reação ocupam o tempo.
- A voz às vezes troca uma palavra parecida, e as marcações nem sempre são obedecidas. Você não ouve: peça que a pessoa confira cada fala uma vez e refaça só a que falhou.
- Entre falas, de 0,05 a 0,45 s. Com ação ou reação no meio, de 0,8 a 2,4 s.
- Antes da frase mais importante, cerca de 0,3 s de silêncio. Intervalos entre falas variam: todos iguais soam como máquina.

## Som

- A voz é o relógio: a palavra aparece na tela com ela, no máximo 0,05 s antes.
- O volume final fica em -14 LUFS, e a trilha abaixa enquanto alguém fala. Não compense isso nos volumes.
- Escolha a trilha pela função da cena, não pelo gosto: ela sustenta o ritmo, cria expectativa ou sai de cena. Silêncio antes da revelação vale mais que efeito.
- **Com a chave do ElevenLabs, o som é livre:** crie a trilha e cada efeito para este vídeo, com `musica` e `som`. Os sons prontos do Beemotion são só para quem não tem chave. Não use os prontos por economia: use menos efeitos, e os certos.
- Ponto de partida: humor e varejo, funk retrô, big band ou pop, 110 a 125 BPM. Sofisticado, eletrônica leve ou piano, 90 a 105. Suspense, grave contínuo e pulso. Épico cômico, orquestra com pizzicato e metais. Educativo, lo-fi, 85 a 110. Uma batida dura 60 ÷ BPM segundos: cortes e impactos caem nela.
- Com fala, peça na música `sparse, room for voice`. Peça final resolvido.
- **Efeito no quadro da ação.** Priorize peso, contato e mudança. Nem todo movimento tem som. No momento forte, some dois: um grave para o peso e um de textura para o material.
- Varie: o mesmo som em toda cena denuncia montagem automática.
- Efeito não cobre fala. Se cobrir, abaixe o `volume` dele.

Com a chave do ElevenLabs, no mínimo a trilha, o som do gancho, o da virada e o do final são criados. Um vídeo de 30 s costuma pedir de 8 a 15 efeitos.

- `som <video> <nome> "descrição" --segundos 1.2` grava `audio/som-<nome>.mp3`. Descreva em inglês: material, ação, distância e estilo. "Old faucet dripping into a full pan, single drop, close up, dry". Som específico vale mais que genérico. Use o arquivo em `sons`, com `arquivo` no lugar de `tipo`.
- `musica <video> "descrição"` cria a trilha no tamanho do vídeo. Descreva em inglês e por trechos com tempo: "0-6s sneaky pizzicato, sparse; 6-7s full stop; 7-20s warm swing; clear final hit". Nunca cite artista nem música existente.
- Som que se repete no mundo do vídeo, como passo, porta ou ambiente, é um arquivo só, com volumes diferentes. Ambiente contínuo leva `--repete`.
- Gaste uma vez: crie só os sons que o vídeo usa, depois que os tempos estiverem certos.

Você não ouve o resultado. Confira a duração e o instante, e peça à pessoa que ouça uma vez, no fone e no celular.
