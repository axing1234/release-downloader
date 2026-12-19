# GitHub Release chinese 下载助手 · 浏览器扩展

[下载最新版](https://github.com/axing1234/release-downloader/releases/latest) · [安装与使用](../README.md)

在弹窗输入仓库地址，点击「扫描」后选择版本和文件。也可以直接在 GitHub 发布页打开右下角的下载面板。
「GitHub 国内访问」会使用第三方镜像，和网页汉化开关相互独立。

![扩展弹窗](screenshots/popup.png)

## GitHub 网页汉化

默认使用 [setube/github-chinese](https://github.com/setube/github-chinese/tree/b126e443def69c7ca7526cf731408b488b77fe7d) 的简体中文词典和翻译引擎，支持动态更新的界面。翻译在本地完成。点击扩展图标，在「GitHub 国内访问」右侧直接切换「GitHub 网页汉化」。也可以打开扩展设置，勾选或取消「GitHub 网页汉化」并保存即可切换。安装扩展后请刷新已经打开的 GitHub 页面。

集成入口是 tools/github-chinese.js，打包产物和 MIT 许可在 extension/src 下。常规打包直接运行 python extension/build.py。重新生成汉化脚本时，在仓库根目录执行以下命令，使用固定版本的上游源码和 esbuild。

~~~sh
git clone https://github.com/setube/github-chinese ../github-chinese
git -C ../github-chinese checkout b126e443def69c7ca7526cf731408b488b77fe7d
npx --yes esbuild@0.25.12 ./tools/github-chinese.js --alias:github-chinese=../github-chinese/src --bundle --target=chrome109,firefox115 --charset=utf8 --minify --outfile=extension/src/github-chinese.js
python -c "import shutil; shutil.copyfile('../github-chinese/LICENSE','extension/src/github-chinese.LICENSE.txt')"
~~~
