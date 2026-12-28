// Amostras da tela de escolha: um trecho curto por animação e a mesma cena em cada desenho.
const clipes = import.meta.glob<string>('./amostras/p-*.mp4', { eager: true, import: 'default', query: '?url' }), cenas = import.meta.glob<string>('./amostras/d-*.webp', { eager: true, import: 'default', query: '?url' });
export const clipeDe = (id: string) => clipes[`./amostras/p-${id}.mp4`]; export const cenaDe = (id: string) => cenas[`./amostras/d-${id}.webp`];
