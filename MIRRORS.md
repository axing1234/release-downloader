# 镜像检测报告 · 2026-12-27

测试使用当前网络和公开仓库。失败或限流只表示本次未通过。第三方线路的速度和内容可能变化，重要文件请核对官方校验值。

## Release 下载

以本项目 v1.0 Chrome 安装包为样本，分别从第 0 和 65536 字节开始读取 16 KiB，核对 HTTP 206、Content-Range 和内容。分片通过后，再与原包逐字节比对。只接受直返或跳转至 GitHub 官方附件域名。

|域名|分片一|分片二|完整包|处理|
|---|---|---|---|---|
|GitHub 直连|通过|通过|通过|保留|
|gh-proxy.com|通过|通过|通过|保留|
|ghproxy.net|通过|通过|通过|保留|
|ghfast.top|连接失败|连接失败|—|移除|
|gh-proxy.org|通过|通过|通过|保留|
|github.moeyy.xyz|连接失败|超时|—|移除|
|ghproxy.cc|连接失败|连接失败|—|移除|
|gh.llkk.cc|内容异常|内容异常|—|移除|
|hub.gitmirror.com|连接失败|连接失败|—|移除|
|cors.isteed.cc|HTTP429|HTTP429|—|移除|
|gh-proxy.net|连接失败|连接失败|—|移除|
|ghproxy.cfd|HTTP301|HTTP301|—|移除|
|ghproxy.homeboyc.cn|超时|超时|—|移除|
|gh.xxooo.cf|连接失败|连接失败|—|移除|
|gitproxy.click|HTTP302|HTTP429|—|移除|
|ghp.ci|连接失败|连接失败|—|移除|
|ghfile.geekbang.fun|连接失败|连接失败|—|移除|
|gh.api.99988866.xyz|超时|TLS 失败|—|移除|
|gh.ddlc.top|HTTP429|HTTP429|—|移除|
|ghproxy.markxu.icu|连接失败|连接失败|—|移除|
|wget.la|通过|通过|超时|未采用|
|hk.gh-proxy.org|TLS 失败|TLS 失败|—|未采用|
|cdn.gh-proxy.org|TLS 失败|TLS 失败|—|未采用|
|edgeone.gh-proxy.org|通过|通过|通过|新增|
|gh.monlor.com|通过|通过|通过|新增|
|hub.ddayh.com|通过|通过|通过|新增|
|ghproxy.053000.xyz|通过|通过|通过|新增|
|ghproxy.com|超时|超时|—|未采用|
|ghproxy.cn|HTTP302|HTTP302|—|未采用|
|ghproxy.vip|通过|通过|通过|新增|
|ghproxy.link|HTTP307|HTTP307|—|未采用|
|gh-proxy.at9.net|通过|通过|通过|新增|
|cors.eu.org|HTTP429|HTTP429|—|未采用|

## 公开网页

检查 octocat/Hello-World 页面标记及仓库名。保留和新增的两条线路还通过了 axing1234/release-downloader 首页、发行页和议题页检查。未测试登录和写入。

|域名|首次|复测|处理|
|---|---|---|---|
|gh-proxy.at9.net|通过|通过|保留|
|cors.isteed.cc|HTTP403|HTTP403|移除|
|cors.eu.org|HTTP429|HTTP429|移除|
|kkgithub.com|TLS 失败|TLS 失败|移除|
|bgithub.xyz|HTTP403|HTTP403|移除|
|hub.fgit.cf|连接失败|连接失败|移除|
|hub.fastgit.xyz|HTTP429|HTTP429|移除|
|dgithub.xyz|TLS 失败|TLS 失败|移除|
|github.abskoop.workers.dev|HTTP404|HTTP404|移除|
|ghproxy.vip|通过|通过|新增|

## 发行列表 API

保留 gh-proxy.org 和 gh-proxy.com，新增 edgeone.gh-proxy.org。三者均两次返回含 ext-v1.1 的发行列表。ghproxy.net 未通过 API 检查，仅用于下载和线路配置。官方直连保留。配置 Token 时只向官方 API 查询发行列表。
