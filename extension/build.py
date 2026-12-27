#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 extension/ 打包成可安装的压缩包

用法：python build.py
产物（输出到仓库根目录）：
  GitHub-Release-Downloader-Ext-v1.2-chrome.zip    Chrome / Edge / Brave / 360 / QQ
  GitHub-Release-Downloader-Ext-v1.2-firefox.zip   Firefox

注意：文件名保持 ASCII，GitHub Release 上传时中文名会被转义成乱码。
"""
import json
import os
import shutil
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VER = json.load(open(os.path.join(HERE, "manifest.json"), encoding="utf-8"))["version"]
NAME = f"GitHub-Release-Downloader-Ext-v{VER}"

SKIP_DIRS = {"screenshots", "__pycache__", "node_modules", ".git"}
SKIP_FILES = {"build.py", "make_icons.py", "README.md", ".DS_Store"}

# 自建加速节点的 Worker 代码：主文件放仓库 worker/ 下（方便单独维护和直接在
# Cloudflare 后台粘贴），打包时同步一份到 src/，设置页用 getURL 读出来显示。
WORKER_SRC = os.path.join(ROOT, "worker", "gh-relay.js")
WORKER_DST = os.path.join(HERE, "src", "relay-worker.txt")


def sync_worker():
    if not os.path.isfile(WORKER_SRC):
        return
    data = open(WORKER_SRC, encoding="utf-8").read()
    if os.path.isfile(WORKER_DST) and open(WORKER_DST, encoding="utf-8").read() == data:
        return
    open(WORKER_DST, "w", encoding="utf-8", newline="\n").write(data)
    print("同步 worker/gh-relay.js -> src/relay-worker.txt")


def collect():
    out = []
    for dp, dns, fns in os.walk(HERE):
        dns[:] = [d for d in dns if d not in SKIP_DIRS]
        for fn in fns:
            if fn in SKIP_FILES or fn.endswith((".pyc", ".zip", ".bmp")):
                continue
            full = os.path.join(dp, fn)
            rel = os.path.relpath(full, HERE).replace("\\", "/")
            out.append(rel)
    return sorted(out)


def firefox_manifest():
    m = json.load(open(os.path.join(HERE, "manifest.json"), encoding="utf-8"))
    m.pop("minimum_chrome_version", None)
    m.pop("optional_host_permissions", None)
    # Firefox 没有 offscreen 权限，声明了会报警告
    if "permissions" in m:
        m["permissions"] = [p for p in m["permissions"] if p != "offscreen"]
    # 但它本来就有后台页面（带 DOM 和 Blob）：把 off.js 直接放进 background.scripts，
    # 分片下载照常可用，不会再退化成单连接
    m["background"] = {"scripts": ["src/common.js", "src/hot.js", "src/off.js", "src/bg.js"]}
    m["browser_specific_settings"] = {
        "gecko": {
            "id": "gh-release-helper@axing1234",
            "strict_min_version": "115.0"
        }
    }
    # Firefox 的 action 不接受 default_icon 里的 128 以外尺寸？实际都支持，保持原样
    return m


def write_zip(target, manifest_override=None, extra_note=None):
    names = collect()
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for rel in names:
            data_path = os.path.join(HERE, rel)
            if rel == "manifest.json" and manifest_override:
                z.writestr(rel, json.dumps(manifest_override, ensure_ascii=False, indent=2))
            else:
                z.write(data_path, rel)
        if extra_note:
            z.writestr("安装说明.txt", extra_note)
    size = os.path.getsize(target) / 1024
    print(f"{os.path.basename(target)}  {len(names)} 文件  {size:.0f} KB")
    return target


NOTE_COMMON = open(os.path.join(ROOT, "使用说明.txt"), encoding="utf-8").read()


def main():
    sync_worker()
    c = write_zip(os.path.join(ROOT, f"{NAME}-chrome.zip"), None, NOTE_COMMON)
    f = write_zip(os.path.join(ROOT, f"{NAME}-firefox.zip"), firefox_manifest(), NOTE_COMMON)
    # 免解压直接用：生成一个解压好的目录，方便「加载已解压的扩展程序」直接选
    out_dir = os.path.join(ROOT, "浏览器扩展")
    if os.path.isdir(out_dir):
        shutil.rmtree(out_dir, ignore_errors=True)
    # 目录被资源管理器/杀毒软件占用时 rmtree 会静默失败，这里允许覆盖写入，
    # 否则整个打包流程会在「复制目录」这一步报 FileExistsError（zip 其实已经好了）。
    shutil.copytree(HERE, out_dir, dirs_exist_ok=True, ignore=shutil.ignore_patterns(
        "screenshots", "__pycache__", "build.py", "make_icons.py", "README.md", "*.zip"))
    open(os.path.join(out_dir, "安装说明.txt"), "w", encoding="utf-8", newline="\r\n").write(NOTE_COMMON)
    print("目录：浏览器扩展/")
    return c, f


if __name__ == "__main__":
    main()
