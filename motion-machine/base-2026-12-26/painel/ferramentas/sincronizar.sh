#!/bin/sh
# Copia o motor compilado e a base visual para o projeto. Rodar antes de compilar.
set -e
P=${1:-/mnt/project-files}; cd "$(dirname "$0")/.."
rm -rf vendor/motor && mkdir -p vendor && cp -r "$P/produto/motor/dist" vendor/motor
rm -rf src/marca && cp -r "$P/marca/beemotion/interface" src/marca && rm -rf src/marca/telas src/marca/amostra.html
