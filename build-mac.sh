#!/bin/bash
# Build Orbit Player untuk macOS.
#   ./build-mac.sh            -> build untuk Mac ini (Intel / Apple Silicon) lalu pasang ke /Applications
#   ./build-mac.sh universal  -> build satu app untuk Intel + M4, jadi zip di dist/ (tanpa memasang)
set -euo pipefail
cd "$(dirname "$0")"

APP_NAME="Orbit Player"
MODE="${1:-native}"

command -v node >/dev/null || { echo "Node.js belum terpasang."; exit 1; }
[ -d node_modules ] || npm install

if [ "$MODE" = "universal" ]; then
  ARCH_FLAG="--universal"; OUT="dist/mac-universal"
elif [ "$(uname -m)" = "arm64" ]; then
  ARCH_FLAG="--arm64"; OUT="dist/mac-arm64"
else
  ARCH_FLAG="--x64"; OUT="dist/mac"
fi

rm -rf "$OUT"
npx electron-builder --mac dir $ARCH_FLAG

APP="$OUT/$APP_NAME.app"
[ -d "$APP" ] || { echo "App tidak ditemukan di $APP"; exit 1; }

# Tanda tangan ad-hoc (wajib di Apple Silicon supaya app bisa dibuka)
xattr -cr "$APP"
codesign --force --deep --sign - "$APP"
codesign --verify --deep --strict "$APP" && echo "Tanda tangan OK"

if [ "$MODE" = "universal" ]; then
  ZIP="dist/OrbitPlayer-universal.zip"
  rm -f "$ZIP"
  ditto -c -k --keepParent "$APP" "$ZIP"
  echo "Selesai: $ZIP"
  echo "Di Mac tujuan: unzip, seret ke Applications, lalu jalankan: xattr -cr \"/Applications/$APP_NAME.app\""
else
  rm -rf "/Applications/$APP_NAME.app"
  cp -R "$APP" /Applications/
  echo "Terpasang: /Applications/$APP_NAME.app"
fi
