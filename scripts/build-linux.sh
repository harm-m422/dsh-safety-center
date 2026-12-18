#!/usr/bin/env bash
# DSH 安全中心 · Linux 构建脚本（AppImage + deb，x64）
#
# 用法：
#   bash scripts/build-linux.sh                 # electron-builder --linux --x64
#   bash scripts/build-linux.sh --linux dir --x64
#
# 所有缓存与临时文件放在 /mnt/mydisk（可用环境变量覆盖），不写 /home、/root。
set -euo pipefail
cd "$(dirname "$0")/.."

export npm_config_cache="${npm_config_cache:-/mnt/mydisk/safety-cache/npm}"
export ELECTRON_MIRROR="${ELECTRON_MIRROR:-https://npmmirror.com/mirrors/electron/}"
export ELECTRON_CACHE="${ELECTRON_CACHE:-/mnt/mydisk/safety-cache/electron}"
export ELECTRON_BUILDER_CACHE="${ELECTRON_BUILDER_CACHE:-/mnt/mydisk/safety-cache/electron-builder}"
export ELECTRON_BUILDER_BINARIES_MIRROR="${ELECTRON_BUILDER_BINARIES_MIRROR:-https://npmmirror.com/mirrors/electron-builder-binaries/}"
export TMPDIR="${TMPDIR:-/mnt/mydisk/safety-tmp}"

mkdir -p "$ELECTRON_CACHE" "$ELECTRON_BUILDER_CACHE" "$TMPDIR" "$npm_config_cache"

# Electron 二进制可能还没下载完（node_modules 是预装的）
if [ ! -s node_modules/electron/path.txt ] || [ ! -d node_modules/electron/dist ]; then
  echo "[build-linux] Electron binary missing, running install.js ..."
  node node_modules/electron/install.js
fi

# package.json 里的 packageManager 是 pnpm；electron-builder 收集依赖时会直接调用它。
# 本机没装 pnpm 时，装一份到缓存目录并只对本次构建生效（不写 /home、不全局安装）。
if ! command -v pnpm >/dev/null 2>&1; then
  PNPM_VERSION="$(node -p "String((require('./package.json').packageManager || '').split('@').pop() || '11.28.5')")"
  PNPM_TOOLS="${DSH_PNPM_TOOLS_DIR:-/mnt/mydisk/safety-tools}"
  if [ ! -x "$PNPM_TOOLS/node_modules/.bin/pnpm" ]; then
    echo "[build-linux] pnpm $PNPM_VERSION not found, installing locally into $PNPM_TOOLS ..."
    mkdir -p "$PNPM_TOOLS"
    npm install --no-audit --no-fund --prefix "$PNPM_TOOLS" "pnpm@$PNPM_VERSION"
  fi
  export PATH="$PNPM_TOOLS/node_modules/.bin:$PATH"
fi

if [ "$#" -gt 0 ]; then
  exec npx electron-builder "$@"
else
  exec npx electron-builder --linux --x64
fi
