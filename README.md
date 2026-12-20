# GitHub Release chinese 下载助手

在 GitHub 上看中文界面，按系统筛选并批量下载 Release 文件。**网页汉化使用浏览器扩展**，需要集中处理多个仓库时可以使用桌面端。

[下载扩展 v1.1](https://github.com/axing1234/release-downloader/releases/latest) · [全部版本](https://github.com/axing1234/release-downloader/releases) · [B 站主页](https://space.bilibili.com/493378795?spm_id_from=333.1007.0.0)

## 选择安装包

浏览器扩展已更新到 **v1.1**。桌面版仍在 [v1.0 发布页](https://github.com/axing1234/release-downloader/releases/tag/v1.0) 提供。展开 **Assets**，按设备选择文件。GitHub 自动生成的 Source code 压缩包供开发者使用。

| 使用环境 | 下载与安装 |
| --- | --- |
| Chrome、Edge 等 Chromium 浏览器 | [下载 Chrome 扩展](https://github.com/axing1234/release-downloader/releases/download/ext-v1.1/GitHub-Release-Downloader-Ext-v1.1-chrome.zip)，解压到固定文件夹后加载 |
| Firefox | [下载 Firefox 扩展](https://github.com/axing1234/release-downloader/releases/download/ext-v1.1/GitHub-Release-Downloader-Ext-v1.1-firefox.zip)，解压后临时加载 |
| Windows x64 | [下载便携版 EXE](https://github.com/axing1234/release-downloader/releases/download/v1.0/GitHub-Release-Downloader-Desktop-v1.0.exe)，无需安装 |
| macOS（Apple 芯片和 Intel） | [下载通用版 ZIP](https://github.com/axing1234/release-downloader/releases/download/v1.0/GitHub-Release-Downloader-macOS-v1.0-universal.zip)，解压后将应用拖入「应用程序」 |

## 扩展 v1.1 的默认设置

新安装默认开启 **GitHub 国内访问** 和 **GitHub 网页汉化**。升级会保留已保存的开关状态。若旧版已关闭某项，可点击扩展图标手动开启，或在设置中恢复默认值（也会重置其他选项）。

- **国内访问** 使用固定公开仓库比较原站和第三方镜像。自动模式下，镜像响应快 300 毫秒以上或直连检测失败时才切换。没有可用镜像就保持直连。看到「已开启 · 优先直连」表示功能正在工作。
- **适用页面** 包括仓库主页、Releases、Issues 和 Pulls 列表。带查询参数的链接、登录和设置页面保持直连。访问私有仓库前请关闭国内访问，避免将仓库路径发送给第三方镜像。请勿在镜像页面输入凭据。
- **遇到打不开的页面** 先关闭国内访问，再用 github.com 原始网址重新打开。也可在设置的「国内访问」里重新探测。镜像可用性取决于网络环境，文件下载单独选线。

## 用浏览器扩展汉化 GitHub

1. **Chrome / Edge** 打开 `chrome://extensions` 或 `edge://extensions`，开启「开发者模式」，点击「加载已解压的扩展程序」，选择含有 `manifest.json` 的文件夹。
2. **Firefox** 打开 `about:debugging#/runtime/this-firefox`，选择「临时载入附加组件」，打开解压目录中的 `manifest.json`。重启浏览器后需重新加载。
3. 刷新已打开的 GitHub 页面。点击浏览器工具栏中的蓝色下载图标，在「GitHub 网页汉化」处切换中文和原文。汉化默认开启，使用本地简体中文词典，覆盖常见界面和动态加载的按钮，不翻译仓库正文与源代码。

![v1.1 浏览器扩展弹窗，仓库输入框下方右侧为网页汉化开关](extension/screenshots/popup.png)

## 下载发行文件

- **在扩展中扫描**　粘贴仓库网址或输入 `sharkdp/bat`，点击「扫描」，选择发行版本，按 Windows、macOS、Linux 或安卓筛选，勾选文件后下载。
- **在 GitHub 页面选择**　进入仓库的 Releases 页面，打开右下角下载面板。可查看下载队列、暂停或继续任务、切换线路。
- **在桌面端批量整理**　输入多个仓库并选择保存位置，扫描后勾选需要的文件。桌面端支持按平台与架构整理下载结果，网页汉化需要单独加载扩展。

「GitHub 国内访问」和「GitHub 网页汉化」可以分别开关。启用镜像或加速线路时，请求可能经过第三方服务。访问私有仓库时建议使用直连。下载可执行文件后，建议与原作者提供的校验值核对。

<details>
<summary>查看扩展设置页</summary>

![下载助手设置](extension/screenshots/settings.png)
</details>

## 从源码构建

在仓库根目录运行以下命令。扩展已包含编译好的汉化脚本，常规打包只需 Python 3。桌面端使用 Rust，需在目标系统上安装对应的编译工具链。

~~~sh
python extension/build.py
cargo build --release --locked --manifest-path rust/Cargo.toml
~~~

扩展包生成在仓库根目录，桌面端产物位于 `rust/target/release/`。更新词典请参阅[汉化脚本构建说明](extension/README.md)。

## 项目来源与许可

本项目是 release-downloader 的中文定制分支，保留原项目的 [Apache-2.0 许可](LICENSE)。浏览器扩展集成 [setube/github-chinese](https://github.com/setube/github-chinese) 的翻译引擎与简体中文词典，随包附带 [MIT 许可](extension/src/github-chinese.LICENSE.txt)。
