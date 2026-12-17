# Clash Verge Rev 退出后无法上网？检查系统代理残留

退出 Clash Verge Rev 后网页打不开，先确认系统代理是否仍指向本地端口，再查该端口有没有监听，最后用同一网址复测。

## 1. 查看退出后留下的代理设置

Windows 打开「设置 → 网络和 Internet → 代理」，查看手动代理和自动设置脚本。macOS 可运行 scutil --proxy，留意 HTTP、HTTPS 和自动代理配置。核对当前地址、端口和原有的 Clash Verge Rev 设置是否一致。

[Windows 代理设置说明](https://support.microsoft.com/en-us/windows/experience/connectivity-networking/use-a-proxy-server-in-windows)

## 2. 核对本地端口和单次请求

macOS 用户可运行下面的命令。把 7897 换成实际端口。

~~~bash
scutil --proxy
lsof -nP -iTCP:7897 -sTCP:LISTEN
curl -q --noproxy '*' -sS -o /dev/null --max-time 10 -w 'HTTP=%{http_code}\n' https://example.com/
~~~

Windows PowerShell 可用 Get-NetTCPConnection -LocalPort 7897 -State Listen 检查监听。curl 仅对本次请求跳过应用层代理。系统路由和 TUN 仍可能影响结果。

| 观察结果 | 下一步 |
|---|---|
| 系统仍指向 127.0.0.1 的旧端口，端口也没有监听 | 若确认是自己留下的代理设置，恢复原配置，再重新打开浏览器测试。 |
| 跳过代理的测试成功，浏览器仍失败 | 查浏览器代理扩展、自动代理脚本和系统代理设置。 |
| 跳过代理的测试也失败 | 根据错误提示继续查 DNS、网络连通性或仍生效的 TUN 路由。 |
| 端口仍有监听 | 先确认进程归属，再决定是否调整对应应用。 |

公司或学校管理的网络按管理员提供的代理设置核对。排查后用同一浏览器、同一网址复测。

[混合端口占用排查](clash-verge-rev-mixed-port-in-use.md) · [退出后代理设置异常案例](https://github.com/clash-verge-rev/clash-verge-rev/issues/7250)

## 订阅参考

如果你也在比较订阅，可以在恢复本机网络后，再核对烤肉云当前的套餐与客户端兼容性。

[查看烤肉云注册与套餐](https://kaoyang.kaorouyun.com/#/register?code=p1Ds0yfx)

注：以上为个人推广链接（Affiliate），通过此链接注册或购买，我可能会获得少量推广收益，不影响你的正常套餐价格
