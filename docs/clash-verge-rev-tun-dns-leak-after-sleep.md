# Clash Verge Rev TUN 睡眠唤醒后 DNS 异常怎么排查？

> 唤醒后突然无法解析域名，先比较睡眠前后的系统 DNS 和客户端日志，再用显式代理请求区分解析异常与连接故障。

## 1. 睡眠前后各记录一次

固定同一个 Wi-Fi 和策略组。记录系统版本、客户端版本、TUN 与 DNS 覆写状态，分别在睡眠前和唤醒后运行命令。macOS 的睡眠唤醒案例见 [上游 Issue #7593](https://github.com/clash-verge-rev/clash-verge-rev/issues/7593)。Windows 命令用于对照排查。

macOS：

```bash
scutil --dns
dscacheutil -q host -a name example.com
```

Windows PowerShell：

```powershell
Get-DnsClientServerAddress
Resolve-DnsName example.com
```

## 2. 区分 DNS 变化和连接异常

DNS 服务器地址改变只是线索。系统配置、缓存与浏览器的加密 DNS 都可能影响结果。按查询时间核对客户端日志中的目标域名和解析错误。仅在故障发生后重启 Clash Verge Rev 一次，再用同一网络和策略组复测。

若开启 TUN 后全部域名解析失败，检查当前运行时 DNS 配置以及覆写状态。维护者在 [Issue #8122](https://github.com/clash-verge-rev/clash-verge-rev/issues/8122) 说明过基础配置残留影响运行时配置的案例。修改前先备份，避免直接删除整个配置。

## 3. 用显式 HTTP 代理交叉检查

将 7897 换为客户端实际 HTTP 或混合端口。Windows PowerShell 可用 curl.exe。

```bash
curl --proxy http://127.0.0.1:7897 --noproxy "" --connect-timeout 5 --max-time 15 -I https://example.com/
```

如果显式代理有 HTTP 响应，但系统解析失败，优先追查系统解析链路。如果代理端口拒绝连接，先确认客户端监听端口。如果请求超时，查客户端日志以区分解析、握手和上游连接问题。显式代理请求只验证这条代理路径，确认 DNS 是否绕出 TUN 还需结合实际查询流量。参见 [curl 命令手册](https://curl.se/docs/manpage.html)。

## FAQ

**解析出 IP 就表示没有 DNS 泄漏吗？** 不能据此判断。需要核实查询实际发给了谁，浏览器和终端也可能走不同路径。

**重启恢复就能确认是客户端缺陷吗？** 只能说明故障与重启前后的状态变化有关。保留时间、版本和脱敏日志，再与上游案例对照。

## 线路参考

[烤肉云注册入口（推广链接）](https://kaoyang.kaorouyun.com/#/register?code=p1Ds0yfx)。通过此链接注册或购买时，我可能获得推广收益。
