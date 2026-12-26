#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  for bin in "$HOME"/.nvm/versions/node/v*/bin/node(NOn); do
    if [[ -x "$bin" ]]; then
      export PATH="${bin:h}:$PATH"
      break
    fi
  done
fi
if ! command -v node >/dev/null; then
  print '没有找到 Node.js。将打开离线版。'
  open index.html
  exit 0
fi
exec node tools/portable.mjs --open
