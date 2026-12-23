#!/bin/bash
echo "$@" >> /tmp/tools/zcc.log
out=()
for a in "$@"; do
  case "$a" in
    --) ;;
    --target=wasm32-unknown-unknown) out+=(-target wasm32-freestanding) ;;
    *) out+=("$a") ;;
  esac
done
exec /tmp/zig/ziglang/zig cc "${out[@]}"
