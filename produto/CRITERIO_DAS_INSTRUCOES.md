# O que do manual e do kit entrou no Beemotion

27/12/2026. Critério: tudo entra por padrão. Fica fora só o que tem motivo escrito aqui. Onde o manual (Diretor de Motion) e o kit diferem, vale o manual, mais recente.

Arquivos do Claude do cliente, em `produto/app/estudio/.claude/skills/estudio/`: `gancho.md`, `roteiro.md`, `direcao.md`, `cenas.md`, `desenho.md`, `imagens.md`, `produto.md`, `voz.md`, `referencia.md`, `revisao.md`.

## Manual
| Seção | Situação | Onde / motivo |
|---|---|---|
| 1. Instalação, teste do motor | Fora | O instalador do Beemotion substitui |
| 2. Instruções do projeto | Adaptado | Regras em CLAUDE.md e nas instruções. Três paradas de aprovação viraram uma, no roteiro |
| 3. Primeira mensagem | Já estava | Tela de criação |
| 4. Padrão mínimo e as quatro perguntas | Entrou | `revisao.md`; formato e volume, no motor |
| 5. Processo; estudo de referência | Entrou | `referencia.md` |
| 6. Conceito, estruturas, gancho, meio, humor, fórmulas, recursos, CTA | Entrou | `gancho.md`, `roteiro.md`, `direcao.md` |
| 7. Direção de arte | Entrou | `direcao.md` |
| 8. Oito estilos | Entrou | `direcao.md` |
| 9. Movimento, câmera, transições, desfoque | Entrou | `cenas.md` |
| 9. Mapa de profundidade em foto | Fora por ora | Precisa de modelo de IA em Python no computador do cliente. No lugar: cenário e herói gerados separados |
| 10. Tipografia, tamanhos, área segura | Entrou | `direcao.md`, `revisao.md`, conferência de leitura no motor |
| 11. Imagens e prompts A a F | Entrou | `imagens.md` |
| 11. Recorte por Python | Fora | Pede PNG transparente ao ChatGPT; verde sai no motor |
| 12. Personagens, boca, caminhada | Entrou | `desenho.md`, `cenas.md` |
| 13. Voz | Entrou | `voz.md`. Estabilidade: usa a que está salva na voz |
| 13. Conferir a fala por transcrição | Falta | Depende da chave do ElevenLabs para testar. Hoje a pessoa ouve |
| 14. Trilha, efeitos, mixagem | Entrou | `voz.md`; níveis e volume final, no motor |
| 14. Equalização da voz | Falta | O motor iguala o volume, mas ainda não corrige timbre |
| 15 e 22. Código do motor (HTML, Python, FFmpeg) | Fora | O motor do Beemotion faz o mesmo sem instalar Python |
| 16. Controle de qualidade e nota | Entrou | `revisao.md`, `direcao.md` |
| 17. Diagnóstico e lições | Entrou | `direcao.md` |
| 17. Problemas técnicos | Fora | São erros do motor antigo |
| 18. Entrega e versões, texto do post | Adaptado | Exportação do painel não sobrescreve; texto do post quando a pessoa pede |
| 19. Regras por nicho | Entrou, separado | `nichos/`, um arquivo por assunto, lido só quando o vídeo é daquele assunto |
| 19. Vídeo longo horizontal e cortes | Fora | O Beemotion faz vídeo vertical curto |
| 20. Perfil da marca | Adaptado | `videos/aprendizados.md`: Sempre, Nunca, Já usado |
| 21. Licenças | Entrou | Termos no produto; sons gerados na conta de cada cliente |

## Kit
| Arquivo | Situação | Motivo |
|---|---|---|
| 03 Manual, 07 Fórmulas e ganchos | Entrou | Unido ao manual. Fórmulas de comida e loja em `nichos/` |
| 04 Voz e áudio | Entrou | Fora: som em todo evento visual. O manual pede só onde há peso |
| 05 Lições: regra geral | Entrou | Comida real como herói, sem cara de modelo pronto, sem degradê pesado, cena inteira em vez de colagem de pedaços, frase entendida de primeira, preço em fundo sólido |
| 05 Lições: marca, foto, produto e preferência de dono | Fora | São de clientes específicos |
| 06 Super prompt | Entrou | `imagens.md` |
| Pasta de 66 efeitos | Fora | Origem dos sons ainda não confirmada |
| Vídeos de referência | Fora | De terceiros. Só a técnica |
