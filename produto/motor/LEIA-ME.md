# Motor do Beemotion, versão 2

Desenho, som, montagem da receita e exportação em MP4. A forma de chamar está em `../CONTRATOS.md`, seções 3 e 4.

- `src/nucleo/`: receita, ajustes, montagem, avisos e lista de controles. Sem DOM.
- `src/motor/`: desenho em PixiJS, som, reprodução e exportação. Usa `dist/motor.css`, que traz as fontes.
- `teste/`: exemplos de uso e testes.

```
npm install
npx playwright install chromium
node compilar.mjs
node teste/nucleo.mjs
node teste/tocar.mjs
node teste/controles.mjs poster-editorial       (ou colagem-papel, tipografia-animada)
node teste/exportar.mjs saida.mp4 colagem-papel voz
node teste/exportar.mjs corte.mp4 poster-editorial corte
python3 ferramentas/medir-sincronia.py corte.mp4 1 6
```

Imagens: PNG com transparência, fundo verde de qualquer tom ou foto comum. O motor reconhece o fundo pela borda. O objeto é aproximado para ocupar sempre o mesmo espaço.

Só o formato vertical está pronto. Os outros precisam de composição própria.

Pendente antes de vender: revisão do codificador AAC de reserva, que contém FFmpeg sob LGPL.
