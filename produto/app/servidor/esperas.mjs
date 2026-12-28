// Quem está esperando a decisão do roteiro. A espera é uma conexão aberta pelo comando `esperar`: se ela cai sem aviso,
// a conversa do Claude Code foi fechada ou interrompida, e o painel mostra isso na hora.
export function criarEsperas(avisar = () => {}) {
  const abertas = new Map(), ultimas = new Map();
  const mudar = (id, estado, extra = {}) => { const e = { estado, em: new Date().toISOString(), ...extra }; ultimas.set(id, e); avisar(id, e); };
  return {
    ver: (id) => ultimas.get(id) ?? null,
    /** Mantém a resposta aberta enquanto o Claude espera. Uma espera nova assume o lugar da anterior: duas conversas não continuam o mesmo vídeo. */
    entrar(id, res, ate) {
      abertas.get(id)?.end('substituida\n'); abertas.set(id, res); res.write('ligada\n');
      const pulso = setInterval(() => res.write('.\n'), 20000);
      res.on('close', () => { clearInterval(pulso); if (abertas.get(id) !== res) return; abertas.delete(id); if (ultimas.get(id)?.estado === 'esperando') mudar(id, 'caiu'); });
      mudar(id, 'esperando', { ate });
    },
    /** O comando diz como a espera terminou: a decisão chegou ao Claude ou o tempo acabou. */
    terminar(id, estado) { mudar(id, estado); },
    fechar() { for (const r of abertas.values()) r.end(); abertas.clear(); },
  };
}
