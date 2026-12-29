# 指定了 --proxy，curl 为什么还会跳过 Clash Verge Rev？

脚本能拿到 HTTP 200，Clash Verge Rev 的连接面板里却找不到这次请求。先看 curl 自己有没有使用代理。即使写了 `--proxy`，环境变量 `no_proxy` 或 `NO_PROXY` 中的排除项仍可能匹配目标主机。

下面做两次请求，只在第二次清空本次命令的排除列表。**如果网络规定所有请求都必须经过代理，请跳过这组实验**，因为第一次可能直连。

## 在运行脚本的终端里做对照

适用于 Bash 和 curl 8.7.0 及以上。先用 `curl --version` 确认版本，再从客户端设置里读取本机 HTTP 或混合端口。示例假设监听地址为 `127.0.0.1`，不适用于仅支持 SOCKS 的端口。

```bash
(
  read -r -p '本机 HTTP 或混合端口：' port
  if ! [[ $port =~ ^[0-9]{1,5}$ ]] || (( 10#$port < 1 || 10#$port > 65535 )); then
    echo '请输入 1 到 65535 之间的端口号'
    exit 1
  fi
  url=https://example.com/
  for mode in inherit clear; do
    opts=()
    if [[ $mode == clear ]]; then opts=(--noproxy ''); fi
    rc=0
    command curl -q -sS -o /dev/null --max-time 12 \
      --proxy "http://127.0.0.1:$port" "${opts[@]}" \
      -w "$mode proxy=%{proxy_used} CONNECT=%{http_connect} HTTP=%{http_code}\n" \
      "$url" || rc=$?
    printf 'exit=%s\n' "$rc"
  done
)
```

`-q` 放在第一个参数位置，跳过默认 curl 配置文件。`inherit` 沿用环境变量，`clear` 用空字符串覆盖排除列表。两次都不会改动终端配置。请保留那对单引号，`--noproxy '*'` 会让所有主机都跳过代理。

## 先比较 proxy，再看请求停在哪一步

例如，下面两次请求都成功，但只有第二次使用了显式代理。以下为示意输出。

```text
inherit proxy=0 CONNECT=000 HTTP=200
exit=0
clear proxy=1 CONNECT=200 HTTP=200
exit=0
```

| 观察结果 | 下一步 |
| --- | --- |
| proxy 从 0 变成 1 | 在本机检查两个大小写变量，寻找目标主机、父域或通配符 `*`。若同时存在，curl 优先读取小写变量。 |
| 两次都是 1 | 对这个主机，两次都选用了代理。若 CONNECT 为 200，再按请求时间和域名核对客户端规则，查看是否命中 DIRECT。 |
| clear 仍没有建立隧道 | 先看退出码和错误文本。若提示无法连接本机端口，核对监听地址、端口及客户端运行状态。CONNECT 为 000 只说明没取得 CONNECT 响应码。 |

## 常见问题

**为什么示例正常，原脚本仍异常？** 排除项按主机匹配。经允许后，把 `url` 换成原目标同一主机的公开 HTTPS 首页，在原脚本的运行环境复测。不要带上 API 密钥、订阅地址或登录信息。分享时只贴两组数字和脱敏错误。

**proxy=0 就代表流量完全没经过 Clash 吗？** 这个字段只记录 curl 的代理选择。系统 TUN 仍可能接管连接。反过来，proxy=1 也无法证明客户端最终选择了哪个出口。

**出现 unknown --write-out variable 怎么办？** 检查脚本实际调用的 curl 版本。旧版缺少 `proxy_used`，字段空白不能当成 0。

验证范围：本地模拟检查了代理选择，实际 Clash Verge Rev、TUN 和目标网络待测。

## 比较线路前，先确认请求经过了代理

如果清空排除项后 `proxy` 才从 0 变成 1，先修正原脚本的配置。等两次请求都能在客户端日志中找到，再固定目标地址，只切换出口，比较连接结果。

[烤肉云注册入口（可选线路参考）](https://neipai.kaorouyun.com/#/register?code=p1Ds0yfx)。通过此链接注册或购买，我可能获得推广收益。

参考：[curl 命令手册](https://curl.se/docs/manpage.html#--noproxy) · [write-out 字段](https://curl.se/docs/manpage.html#-w) · [默认配置文件排查](clash-curlrc.md)
