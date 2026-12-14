# Clash Verge Rev 浏览器能访问，curl 却返回 HTTP 000？终端排查指南

浏览器能访问而 curl 返回 000 时，先显式指定本地代理，再结合隧道状态和退出码，判断故障发生在哪一步。

宝藏工具分享！最近挖到的烤肉云真的太香了，实测网速飞快、稳得一批，体验感拉满～而且新用户注册就送 1GB 免费体验，零成本上车，感兴趣的小伙伴快冲！
[烤肉云注册地址](https://neipai.kaorouyun.com/#/register?code=p1Ds0yfx)


## 核对终端使用的代理端口

我会先在 Clash Verge Rev 设置中确认 HTTP 或混合代理端口。把下方 7897 换成实际端口，再在 macOS 或 Linux 终端执行。命令只请求一次公共 HTTPS 页面。

```bash
curl --silent --show-error --output /dev/null --proxy http://127.0.0.1:7897 --noproxy "" --connect-timeout 5 --max-time 12 --write-out 'proxy_connect=%{http_connect} http=%{http_code}\n' https://example.com/
printf 'curl_exit=%s\n' "$?"
```

`proxy_connect` 是代理对 CONNECT 请求返回的状态码，`http` 是目标请求的 HTTP 状态码。`--noproxy ""` 清空本次测试的代理排除列表。 [curl 命令手册](https://curl.se/docs/manpage.html)

## 按输出定位下一步

| 看到的输出 | 下一步检查 |
|---|---|
| `proxy_connect=000`，`curl_exit=7` | 检查客户端是否运行、端口是否正确，以及代理是否监听。 |
| `proxy_connect=407` | 检查代理是否要求认证。分享日志前删除凭据。 |
| `proxy_connect=200`，`http=000` | 代理已接受隧道请求，继续从错误文本排查 TLS 或后续传输。 |
| `curl_exit=28` | 请求超时。看 `proxy_connect` 判断超时前是否已收到隧道响应。 |
| `curl_exit=60` | 检查系统时间和证书信任链，保留证书验证。 |
| `http=403` 或 `http=429` | 已收到目标请求的 HTTP 状态码，下一步按目标服务的提示排查。 |

表中是诊断判读示例。curl 默认收到 HTTP 4xx 时仍可能退出为 0，因此也要读取 `http`。 [curl 错误码文档](https://curl.se/libcurl/c/libcurl-errors.html)

## 对照原来失败的命令

显式指定代理后成功时，用同一个 URL 重跑原命令，检查终端的代理环境变量和 `NO_PROXY` 设置。公共测试页成功、原目标仍失败时，用实际目标再测试一次，在 Clash Verge Rev 的「连接」面板核对命中规则和实际节点。

## FAQ

### HTTP 000 是服务端返回的错误吗？

它表示 curl 没有取得可报告的 HTTP 状态码。继续结合 `proxy_connect`、退出码和错误文本判断。

### 测试页能打开，是否说明 ChatGPT 对话可用？

本次测试仅覆盖公共测试页。请在浏览器验证登录和发送消息。 [ChatGPT 网页 403/429 排查](chatgpt-403-429-clash-verge-rev.md)

[返回仓库技术排查索引](../README.md#技术排查索引)
