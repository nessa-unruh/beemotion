const arquivos = import.meta.glob('./imagens/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export async function carregarImagens() {
  const pares = await Promise.all(Object.entries(arquivos).map(async ([k, url]) => { const i = new Image(); i.src = url; await i.decode(); return [k.split('/').pop()!.replace('.png', ''), i] as const; }));
  return Object.fromEntries(pares);
}
