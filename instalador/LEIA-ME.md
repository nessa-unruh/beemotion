# Instalador

Pasta fora do site público. O arquivo vai em partes, porque o GitHub recusa arquivo acima de 100 MB, e a montagem da imagem confere o SHA-512.

Trocar a versão: `npm run instalador -- dividir <arquivo.exe> <versão>`. Primeiro publique o site com o arquivo novo; depois publique a versão no back-end.

Sem `instalador.json`, o site sobe normalmente e o download fica indisponível.
