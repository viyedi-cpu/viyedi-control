#!/bin/sh
# Publica solo lo que necesita la app (sin documentos, esquema ni carpetas viejas).
set -e
rm -rf dist
mkdir -p dist/icons dist/vendor
cp index.html resumen.html prueba.html manifest.webmanifest sw.js dist/
cp icons/*.png icons/*.ico dist/icons/
cp vendor/*.js dist/vendor/   # PDF (jsPDF): servido desde la app, funciona sin internet
echo "Publicación lista: $(ls dist | tr '\n' ' ')"
