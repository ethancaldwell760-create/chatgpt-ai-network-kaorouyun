# Clash Verge Rev Windows TUN 启动失败怎么排查？

> HTTP 代理可用而 TUN 报错时，先核对本地端口、虚拟网卡、服务模式和首条错误日志。

## 排查

在 PowerShell 中将 7897 改为实际端口：

```powershell
Get-NetTCPConnection -LocalPort 7897 -State Listen
Get-NetAdapter | Sort-Object Status,Name
curl.exe -I --proxy http://127.0.0.1:7897 --connect-timeout 5 --max-time 15 https://example.com/
```

显式代理有 HTTP 响应但 TUN 无法启动，重点检查虚拟网卡、权限和 Service Mode。记录 Windows 构建号及第一条 `Start Tun listening error`，每次只改变一个条件再复测。显式代理也失败时检查内核启动、策略组和上游连接。

上游案例：[Issue #6782](https://github.com/clash-verge-rev/clash-verge-rev/issues/6782)。

## FAQ

**HTTP 代理能用，TUN 为什么不能用？** TUN 还依赖虚拟网卡和系统路由。

**节点全红就是线路失效吗？** 先关闭 TUN，以同一节点测试显式代理并查看日志。

[烤肉云注册入口（推广链接）](https://kaoyang.kaorouyun.com/#/register?code=p1Ds0yfx)。通过此链接注册或购买时，我可能获得推广收益。
