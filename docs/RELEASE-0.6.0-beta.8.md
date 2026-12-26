# DSH 安全中心 0.6.0-beta.8（deb 元数据英文化 · 测试版）

> 预发布 / 本地测试构建。非 DeepSeek 官方项目；未签名。**本轮只构建了 Linux 测试包**，Windows 尚未重新打包。
> 基于 0.6.0-beta.7；本版只改 `.deb` 的 synopsis/description 语言。

## 为什么 `.deb` 描述里会出现 `?`

截图里的那一串 `??????` 不是包内容损坏：

- `dpkg-deb -f` 和 `dpkg-query` 读出来的 `Description` 是正确的 UTF-8 中文；
- 但 **Ubuntu Snap Store（“应用中心”）使用 packagekit.dart**，未给 PackageKit 事务设置 locale；
  PackageKit 回落为非 UTF-8 编码，把中文/西里尔等多字节字符显示成 `?`，ASCII 部分正常。
  这是上游问题：[ubuntu/app-center#1923](https://github.com/ubuntu/app-center/issues/1923)、
  [packagekit.dart#35](https://github.com/canonical/packagekit.dart/pull/35)。

## 本版做法

- `.deb` 的 `build.linux.synopsis` 与 `build.linux.description` 改为纯英文：
  - `DSH Safety Center - local security inspection and recovery tool (unofficial)`
  - `DSH Safety Center: local security inspection and recovery tool for DSH (unofficial).`
- 应用本体、界面、README/文档仍为中文；只有 deb 包元数据用英文，避免 Snap Store 的 `?`。
- 等 Snap Store 包含 packagekit.dart locale 修复后，可以再考虑恢复双语元数据（不影响当前功能）。

## 验证

- `dpkg-deb -f ...deb Description` 纯 ASCII；`dpkg-query` 显示一致。
- 单元测试 42/42；新版 mock 冒烟 58/58（代码逻辑未改）。

## 安装（Linux 测试包）

```bash
chmod +x DSH-Safety-Center-0.6.0-beta.8-x86_64.AppImage
./DSH-Safety-Center-0.6.0-beta.8-x86_64.AppImage

# 或
sudo dpkg -i DSH-Safety-Center-0.6.0-beta.8-amd64.deb
sudo apt install -f   # 如缺依赖
```

## 说明

- 防护页开关、恢复中心的“立即备份/删除”仍是原型；独立静态预览仍是示例数据。
- 未签名；Windows 本轮未构建；应用自身代码许可仍为 `UNLICENSED`。
