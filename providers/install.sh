#!/usr/bin/env bash
# 重新安装/升级随包 provider（不联网不可用；需要 npm）。
# 用法：bash providers/install.sh
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
install() {
  local dir="$1" spec="$2"
  echo "== $spec -> $dir"
  mkdir -p "$HERE/$dir"
  [ -f "$HERE/$dir/package.json" ] || (cd "$HERE/$dir" && npm init -y >/dev/null 2>&1)
  (cd "$HERE/$dir" && npm i "$spec" --no-audit --no-fund 2>&1 | tail -1)
}
install dsh-rescue-guard dsh-rescue-guard@0.9.2
install dsh-plugin-health dsh-plugin-health@3.4.0
install dsh-plugin-healthcheck dsh-plugin-healthcheck@0.3.2
install dsh-doctor dsh-doctor@0.4.3
install dsh-plugin-diagnose dsh-plugin-diagnose@0.2.11
install dsh-compat-guardian dsh-compat-guardian@0.2.1
install dsh-plugin-ops dsh-plugin-ops@0.21.5
install dsh-fix dsh-fix@0.2.0
install dsh-git-backup dsh-git-backup@0.1.5
echo "done. 提示：dsh-rescue-guard 的适配器默认也从 profile node_modules 找，包内那份作为兜底。"
