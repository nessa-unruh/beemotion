// Vídeos da página, um por estilo. PROVISÓRIOS: para trocar, rode ferramentas/midia.sh com o id do estilo,
// ou mude a lista abaixo. A ordem é a da abertura e a da galeria; o primeiro começa no centro.
export interface Exemplo { id: string; nome: string; descricao: string }
export const exemplos: Exemplo[] = [
  { id: 'cavana', nome: 'Produto em camadas', descricao: 'Um hambúrguer se abre e mostra cada ingrediente' },
  { id: 'anos40', nome: 'Cartoon anos 40', descricao: 'Um senhor esnobe prova um hambúrguer e vira rei' },
  { id: 'documentario', nome: 'Documentário 2.5D', descricao: 'O roubo da Mona Lisa contado com fotos em profundidade' },
  { id: 'cafe', nome: 'Cartoon articulado', descricao: 'Um homem com sono toma café e acorda aos gritos' },
  { id: 'minimalista', nome: 'Editorial minimalista', descricao: 'O cheiro de um bolo leva de volta à infância' },
  { id: 'tipografia', nome: 'Tipografia animada', descricao: 'Palavras que pesam, giram, gritam e cortam' },
  { id: 'massinha', nome: 'Massinha', descricao: 'Um cozinheiro empilha hambúrgueres até cair' },
  { id: 'poster', nome: 'Pôster editorial', descricao: 'A história de Cleópatra em cartazes de preto, prata e vinho' },
  { id: 'colagem', nome: 'Colagem gráfica', descricao: 'Retrato em preto e branco com recortes e palavras' },
  { id: 'classica', nome: 'Animação clássica', descricao: 'Uma imperatriz rega flores em um jardim de vidro' },
  { id: 'vox', nome: 'Estilo Vox', descricao: 'Como um chocolate derretido no bolso levou ao micro-ondas' },
  { id: 'anos60', nome: 'Desenho de TV anos 60', descricao: 'O cachorro troca o jantar do dono distraído' },
  { id: 'cinematografica', nome: 'Narrativa cinematográfica', descricao: 'Uma câmera de segurança percebe um invasor de madrugada' },
  { id: 'flat', nome: 'Flat motion', descricao: 'Sol, despertador e café em formas geométricas' },
  { id: 'vitrine', nome: 'Vitrine editorial', descricao: 'Peças de decoração montam um ambiente' },
  { id: 'software', nome: 'Apresentação de software', descricao: 'Telas de um sistema surgem e se encaixam' },
  { id: 'retro', nome: 'Retrô anos 30', descricao: 'Um despertador dança em preto e branco' },
  { id: 'bonequinhos', nome: 'Bonequinhos', descricao: 'O café tranca a porta do cérebro para o sono' },
  { id: 'bondinho-camadas', nome: 'Mascote + produto', descricao: 'O mascote defende cada camada do hambúrguer' },
  { id: 'vintage', nome: 'Ilustração vintage', descricao: 'Uma moça de lenço vermelho morde um hambúrguer' },
  { id: 'cavana-natal', nome: 'Animação + produto', descricao: 'O Papai Noel come tanto que o botão da roupa voa' },
  { id: 'bondinho', nome: 'Mascote apresentador', descricao: 'O mascote convida para embarcar no bondinho' },
];
export const comparado = 'cavana'; // vídeo do lado bom da comparação
