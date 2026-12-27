# GitHub Release chinese 下载助手

在 GitHub 上看中文界面，按系统筛选并批量下载 Release 文件。**网页汉化使用浏览器扩展**，需要集中处理多个仓库时可以使用桌面端。

[下载扩展 v1.2](https://github.com/axing1234/release-downloader/releases/latest) · [全部版本](https://github.com/axing1234/release-downloader/releases) · [B 站主页](https://space.bilibili.com/493378795?spm_id_from=333.1007.0.0)

## 安装与升级

| 使用环境 | 下载与安装 |
| --- | --- |
| Chrome、Edge 等 Chromium 浏览器 | [下载 Chrome 扩展](https://github.com/axing1234/release-downloader/releases/download/ext-v1.2/GitHub-Release-Downloader-Ext-v1.2-chrome.zip)，解压到固定文件夹后加载 |
| Firefox | [下载 Firefox 扩展](https://github.com/axing1234/release-downloader/releases/download/ext-v1.2/GitHub-Release-Downloader-Ext-v1.2-firefox.zip)，解压后临时加载 |
| Windows x64 | [下载便携版 EXE](https://github.com/axing1234/release-downloader/releases/download/v1.0/GitHub-Release-Downloader-Desktop-v1.0.exe)，无需安装 |
| macOS（Apple 芯片和 Intel） | [下载通用版 ZIP](https://github.com/axing1234/release-downloader/releases/download/v1.0/GitHub-Release-Downloader-macOS-v1.0-universal.zip)，解压后将应用拖入「应用程序」 |

解压后按[使用教程](使用说明.txt)加载扩展。升级时将新包解压到原目录并重新加载，检查弹窗左上角显示 **v1.2**。GitHub 自动生成的 Source code 是源码。桌面版仍为 [v1.0](https://github.com/axing1234/release-downloader/releases/tag/v1.0)，本次新增功能适用于浏览器扩展。

![扩展主界面](extension/screenshots/popup.png)

## 镜像更新

内置 9 条下载镜像和 GitHub 直连，公开网页单独使用 2 条镜像。匿名查询发行列表遇到限流时会尝试备用线路。登录、授权及敏感操作请使用 GitHub 官方网站。详见[镜像检测报告](MIRRORS.md)。

## 热门项目

在弹窗顶部点击「热门项目」，切换「近期活跃」和「新晋热门」。前者选取近 30 天有推送的项目，后者选取近 30 天创建的项目。两个榜单都从 GitHub 官方仓库搜索接口获取公开、未归档、非 Fork 且超过 100 星的项目，按累计星标降序各显示最多 100 项。这里的热度按累计星标计算，不代表最近 12 小时的增量。

点击语言筛选器可在当前榜单内筛选。点击项目名访问仓库，点击「扫描」查看发行文件。部分项目只提供源码，没有发布安装包。

首次安装时联网同步，使用浏览器 alarms 定时权限每 12 小时检查更新。浏览器关闭期间不会运行，重新启动或打开榜单时会补查。可点「刷新」立即更新。网络异常或 API 限流时保留最近一次成功的数据，30 分钟后重试。首次同步失败时暂无缓存。

![热门项目](extension/screenshots/hot.png)

## 按需求搜索项目

打开扩展，选择「按需求搜索」，输入「我想找一款 Windows 截图工具」或英文关键词。停顿约 0.9 秒自动搜索，也可以按回车立即搜索。点击项目名查看仓库，点击「扫描」查看发行文件。没有发布 Release 的项目可以返回搜索结果重新选择。

扩展用本地规则处理常见中文需求，最多显示 20 个相关公开仓库。搜索词只发送给 GitHub 官方搜索接口，请勿输入敏感信息。遇到限流时可使用「在 GitHub 查看」或稍后再试。搜索结果只在当前弹窗保留。

![需求搜索](extension/screenshots/search.png)

## 默认设置与访问排障

新安装默认开启 **GitHub 国内访问** 和 **GitHub 网页汉化**。升级会保留已保存的开关状态。若旧版已关闭某项，可点击扩展图标手动开启，或在设置中恢复默认值（也会重置其他选项）。

- **国内访问** 使用固定公开仓库比较原站和第三方镜像。自动模式下，镜像响应快 300 毫秒以上或直连检测失败时才切换。没有可用镜像就保持直连。看到「已开启 · 优先直连」表示功能正在工作。
- **适用页面** 包括仓库主页、Releases、Issues 和 Pulls 列表。带查询参数的链接、登录和设置页面保持直连。访问私有仓库前请关闭国内访问，避免将仓库路径发送给第三方镜像。请勿在镜像页面输入凭据。
- **遇到打不开的页面** 先关闭国内访问，再用 github.com 原始网址重新打开。也可在设置的「国内访问」里重新探测。镜像可用性取决于网络环境，文件下载单独选线。

## 用浏览器扩展汉化 GitHub

1. **Chrome / Edge** 打开 `chrome://extensions` 或 `edge://extensions`，开启「开发者模式」，点击「加载已解压的扩展程序」，选择含有 `manifest.json` 的文件夹。
2. **Firefox** 打开 `about:debugging#/runtime/this-firefox`，选择「临时载入附加组件」，打开解压目录中的 `manifest.json`。重启浏览器后需重新加载。
3. 刷新已打开的 GitHub 页面。点击浏览器工具栏中的蓝色下载图标，在「GitHub 网页汉化」处切换中文和原文。汉化默认开启，使用本地简体中文词典，覆盖常见界面和动态加载的按钮，不翻译仓库正文与源代码。

## 下载发行文件

- **在扩展中扫描**　粘贴仓库网址或输入 `sharkdp/bat`，点击「扫描」，选择发行版本，按 Windows、macOS、Linux 或安卓筛选，勾选文件后下载。
- **在 GitHub 页面选择**　进入仓库的 Releases 页面，打开右下角下载面板。可查看下载队列、暂停或继续任务、切换线路。
- **在桌面端批量整理**　输入多个仓库并选择保存位置，扫描后勾选需要的文件。桌面端支持按平台与架构整理下载结果，网页汉化需要单独加载扩展。

「GitHub 国内访问」和「GitHub 网页汉化」可以分别开关。启用镜像或加速线路时，请求可能经过第三方服务。访问私有仓库时建议使用直连。下载可执行文件后，建议与原作者提供的校验值核对。

## 从源码构建

在仓库根目录运行以下命令。扩展已包含编译好的汉化脚本，常规打包只需 Python 3。桌面端使用 Rust，需在目标系统上安装对应的编译工具链。

~~~sh
python extension/build.py
cargo build --release --locked --manifest-path rust/Cargo.toml
~~~

扩展包生成在仓库根目录，桌面端产物位于 `rust/target/release/`。更新词典请参阅[汉化脚本构建说明](extension/README.md)。

## 项目来源与许可

本项目是 release-downloader 的中文定制分支，保留原项目的 [Apache-2.0 许可](LICENSE)。浏览器扩展集成 [setube/github-chinese](https://github.com/setube/github-chinese) 的翻译引擎与简体中文词典，随包附带 [MIT 许可](extension/src/github-chinese.LICENSE.txt)。
