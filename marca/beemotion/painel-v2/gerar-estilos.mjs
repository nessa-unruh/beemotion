// Gera um arquivo JSON por estilo de animação e um com os desenhos, a partir de src/estilos.ts. Uso: node gerar-estilos.mjs
import { mkdirSync, writeFileSync } from 'node:fs'; import { ANIMACOES, DESENHOS, TEXTO_FORMAS } from './src/estilos.ts';
mkdirSync('estilos', { recursive: true }); for (const { grupo, ...a } of ANIMACOES) writeFileSync(`estilos/${a.id}.json`, JSON.stringify(a, null, 2)); writeFileSync('estilos/desenhos.json', JSON.stringify([...DESENHOS, TEXTO_FORMAS], null, 2));
