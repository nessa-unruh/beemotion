#!/bin/sh
# Prepara um vídeo para a página. Uso: sh ferramentas/midia.sh video.mp4 id segundo-da-capa
# Ex.: sh ferramentas/midia.sh ~/meu.mp4 massinha 3.2   Com um id que já existe, troca o vídeo sem mexer em mais nada.
set -e
S=public/exemplos
ffmpeg -v error -y -i "$1" -vf scale=540:-2 -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$S/$2.mp4"
ffmpeg -v error -y -ss "$3" -i "$1" -frames:v 1 -vf scale=540:-1 -c:v libwebp -quality 80 "$S/$2.webp"
