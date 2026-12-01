#!/usr/bin/env bash
# Empaquette l'app webOS en .ipk avec les outils officiels LG (ares-cli).
# Prérequis : npm i -g @webos-tools/cli   (ou @webosose/ares-cli)
#
# Usage :
#   ./package-ipk.sh            # produit ./dist/com.noussa.iptv_<ver>_all.ipk
#   ./package-ipk.sh install    # produit l'ipk PUIS l'installe sur la TV cible
#
# Pour installer, la TV doit être en Mode développeur (app "Developer Mode"
# du LG Content Store) et enregistrée via :  ares-setup-device
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/dist"
STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT
mkdir -p "$OUT"

if ! command -v ares-package >/dev/null 2>&1; then
  echo "ares-package introuvable. Installez les outils LG :" >&2
  echo "  npm install -g @webos-tools/cli" >&2
  exit 1
fi

# On ne copie que les fichiers de l'application (pas dist/, ni les scripts).
for item in appinfo.json index.html js css assets; do
  cp -r "$HERE/$item" "$STAGE/"
done

echo ">> Empaquetage…"
ares-package "$STAGE" -o "$OUT"
IPK="$(ls -t "$OUT"/*.ipk | head -1)"
echo ">> Créé : $IPK"

if [ "${1:-}" = "install" ]; then
  echo ">> Installation sur la TV cible (ares-install)…"
  ares-install "$IPK"
  echo ">> Lancement :  ares-launch com.noussa.iptv"
fi
