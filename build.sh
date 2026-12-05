#!/bin/sh
# Publica solo lo que necesita la app (sin documentos, esquema ni carpetas viejas).
set -e
rm -rf dist
mkdir -p dist/icons
cp index.html resumen.html prueba.html manifest.webmanifest sw.js dist/
cp icons/*.png icons/*.ico dist/icons/
echo "Publicación lista: $(ls dist | tr '\n' ' ')"
