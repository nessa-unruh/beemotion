# Beemotion: como abrir no Windows

Versão de teste: roda no seu computador, sem login.

## Primeira vez

1. Clique com o botão direito no arquivo zip, escolha **Propriedades**, marque **Desbloquear**, se aparecer, e confirme.
2. Extraia o zip em um lugar simples, por exemplo `C:\Beemotion`. Evite Área de Trabalho e Documentos: se eles estiverem no OneDrive, a sincronização disputa os arquivos com o estúdio.
3. Dê dois cliques em **abrir-estudio.cmd**. O painel abre no Chrome.
4. No aplicativo do Claude, abra a aba **Code**, escolha a pasta `Beemotion` e aceite confiar nela.

Para gerar imagens automaticamente, o Claude também precisa da extensão **Claude in Chrome** e do ChatGPT aberto no Chrome. Sem isso, use o modo manual.

A chave do ElevenLabs é colocada no painel, em Conexões. Ela fica em `.beemotion`, na pasta do seu usuário, fora desta pasta. Nunca cole a chave na conversa.

## Uso

1. Escolha tudo no painel e clique em **Copiar pedido**.
2. Cole no Claude.
3. Aprove o roteiro no painel e cole a aprovação no Claude.
4. Ajuste o vídeo no painel e baixe o MP4. Ele fica em `videos\<nome>\saida`.

## Se algo falhar

- **O Windows mostrou um aviso ao abrir:** este pacote ainda não tem assinatura digital. Só continue se recebeu o arquivo de nós.
- **O painel não abriu:** abra `abrir-estudio.cmd` de novo e leia a mensagem. O registro fica em `.beemotion\servidor.log`, dentro desta pasta.
- **"Abra pelo atalho do Beemotion":** o endereço antigo venceu. Use o atalho.
