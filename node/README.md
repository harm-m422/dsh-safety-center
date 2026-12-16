# Optional bundled Node runtime

发布版安装包/便携版自带 Node.js 运行时兜底，对应文件是 `node/node.exe` 和 `node/LICENSE`。

本仓库不提交 `node.exe`（`.gitignore` 已忽略）。从源码构建时：

- 如果本机已安装 DSH 桌面版，Electron 应用会自动使用 DSH 自带 Node，通常不需要这个文件；
- 如果把一个 Windows x64 的 `node.exe` 放进本目录，electron-builder 会把它复制到
  `resources/node/node.exe`，与发布版行为一致；
- 放进去后请保留对应版本的 `LICENSE`。

当前发布版使用的 Node 版本是 24.22.3。
