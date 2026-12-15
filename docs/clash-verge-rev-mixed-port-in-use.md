# Clash Verge Rev 混合端口被占用怎么办？查监听进程并验证新端口

日志提示混合端口被占用时，先按报错端口查监听进程。调整后确认内核由预期进程监听，再复测应用的代理连接。

如果你手头暂时没有测试用的订阅链接，可以先注册一个账号体验线路

[烤肉云注册入口](https://kaoyang.kaorouyun.com/#/register?code=p1Ds0yfx)

新用户注册可免费使用 1GB 流量，方便先跑测速和规则分流。

## 1. 按日志里的端口查询

在日志里找到 address already in use，记下监听地址和端口。下面以本地端口 7897 为例。

macOS 或装有 lsof 的 Linux：

~~~bash
lsof -nP -iTCP:7897 -sTCP:LISTEN
ps -p 12345 -o pid=,command=
~~~

把 12345 换成第一条命令查到的 PID，核对进程名称。

Windows PowerShell：

~~~powershell
Get-NetTCPConnection -LocalPort 7897 -State Listen |
  Select-Object LocalAddress, LocalPort, OwningProcess
Get-Process -Id 12345
~~~

把 12345 换成 OwningProcess 的值。若没有查到记录，重现报错后立即再查，并核对端口是否一致。

[Clash Verge Rev 端口绑定失败案例](https://github.com/clash-verge-rev/clash-verge-rev/issues/7718)

## 2. 处理占用后确认监听

如果占用者是自己已确认不用的代理程序，从程序界面正常退出，再查端口是否释放。如果两个程序都要保留，在 Clash Verge Rev 的端口设置里选一个空闲端口，保存后查内核日志和监听进程。

如果监听者看起来就是 Clash Verge Rev 内核，核对日志时间、进程和是否存在多个实例。当前内核正常监听混合端口是预期行为。

## 3. 同步旧端口并复测

检查系统代理、浏览器扩展、HTTP_PROXY、HTTPS_PROXY、ALL_PROXY 和应用内的手动代理，更新实际指向旧端口的配置。

将 17897 换成生效的 HTTP 或混合代理端口。在 macOS 或 Linux 终端执行：

~~~bash
curl --silent --show-error --output /dev/null --proxy http://127.0.0.1:17897 --noproxy "" --connect-timeout 5 --max-time 12 --write-out 'CONNECT=%{http_connect} HTTP=%{http_code}\n' https://example.com/
printf 'curl_exit=%s\n' "$?"
~~~

| 结果 | 下一步 |
|---|---|
| CONNECT=200、HTTP=200、退出码为 0 | 公共测试页请求成功。回到原应用复测。 |
| CONNECT=000、退出码为 7 | 核对端口、客户端进程和代理类型。 |
| CONNECT=200、HTTP=000 | 代理已接受隧道请求。查看错误文本，排查 TLS 或后续传输。 |
| 测试页正常、原应用仍失败 | 检查原应用的端口设置，用实际访问目标复测。 |

[curl 命令手册](https://curl.se/docs/manpage.html) · [终端 HTTP 000 排查指南](clash-verge-rev-curl-http-000.md)

## FAQ

### 能直接结束占用端口的进程吗？

先查名称和用途。确认不用时优先正常退出。两个程序都需要时，分别配置不同的监听端口。

### 混合端口改了，订阅要重新导入吗？

仅调整本机监听端口时，通常可以继续使用现有订阅。更新手动配置了旧端口的应用，再用实际场景复测。

[返回仓库技术排查索引](../README.md#技术排查索引)
