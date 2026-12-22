# Clash Verge Rev 换端口后 curl 仍连旧端口？用 -q 排查默认配置

浏览器已恢复，终端却仍提示无法连接旧端口时，先看报错里写的是哪台主机。若是本机回环地址和旧端口，可以先查 curl 启动时读了什么。若报错指向远端 443，下面的端口判断就不适用。

## 先隔离默认配置

在 macOS 或 Linux 的同一终端运行。先在本机确认默认配置没有自动附带凭据、额外 URL 或写文件指令。示例只请求公开首页，实际代理环境待测。

```bash
url='https://chatgpt.com/'
command curl -sS -o /dev/null --max-time 15 -w 'HTTP %{http_code}\n' "$url"
command curl -q -sS -o /dev/null --max-time 15 -w 'HTTP %{http_code}\n' "$url"
```

按 [curl 手册](https://curl.se/docs/manpage.html)，把 `-q` 放在第一个参数位置可跳过默认配置。两次调用都保留环境变量。第二条可能直连，网络要求必须使用代理时跳过这组，直接做下面的显式测试。

## 用当前端口验证

把示例端口换成 Clash Verge Rev 当前的 HTTP 或混合端口。保持 TUN 和规则不变，在连接面板核对同一时刻的域名与出口。

```bash
port=7890
command curl -q --proxy "http://127.0.0.1:$port" --noproxy "" -sS -o /dev/null --max-time 15 -w 'HTTP %{http_code}\n' https://chatgpt.com/
```

- **只有第一条访问旧端口**。检查 `$CURL_HOME/.curlrc`、`$XDG_CONFIG_HOME/curlrc`（变量已设置时）和 `~/.curlrc` 中的 `proxy`、`preproxy` 及嵌套配置。先备份，只改引用旧端口的行，再复跑第一条。
- **前两条都访问旧端口，显式指定后恢复**。检查终端启动脚本和 IDE 注入的 `https_proxy`、`HTTPS_PROXY`、`ALL_PROXY`。新开终端复核，避免旧进程继承过期值。
- **显式测试仍连接被拒绝**。核对监听地址、端口和客户端运行状态。若收到 HTTP 响应，仍需单独验证登录和发消息功能。

求助时只附三次测试的错误编号、是否命中旧端口和脱敏后的规则名，避免贴出完整配置。

推广披露：通过[烤肉云注册链接](https://kaoyang.kaorouyun.com/#/register?code=p1Ds0yfx)注册或购买，我可能获得佣金。
