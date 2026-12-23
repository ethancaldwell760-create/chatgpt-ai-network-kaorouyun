# Clash Verge Rev 下 curl -I 访问 ChatGPT 返回 405，代理坏了吗？

HTTP 405 表示响应方不允许对该资源使用当前请求方法。浏览器打开页面通常发 GET，curl -I 发 HEAD，而 HTTPS 经 HTTP 代理时还会先发 CONNECT。定位 405 的关键是确认谁拒绝了哪一步。

**实测状态：待测。** 以下是诊断步骤和条件判断，未记录节点表现。

## 固定代理和 URL，只改变请求方法

在 Bash 中输入 Clash Verge Rev 当前的 HTTP 或混合端口。这里假设代理监听本机 IPv4 回环地址。两次都不带登录信息、不跟随跳转，GET 会下载响应体并丢弃。

```bash
read -r -p 'HTTP 或混合端口：' port
if [[ $port =~ ^[0-9]{1,5}$ ]] && (( 10#$port >= 1 && 10#$port <= 65535 )); then
  for method in HEAD GET; do
    args=()
    if [[ $method == HEAD ]]; then args=(--head); fi
    curl -q --silent --show-error --max-time 20 --noproxy '' \
      --proxy "http://127.0.0.1:$port" "${args[@]}" \
      --output /dev/null --write-out "$method CONNECT=%{http_connect} HTTP=%{http_code}\n" \
      https://chatgpt.com/
    printf 'curl exit=%s\n' "$?"
  done
fi
```

## 先看 CONNECT，再比较 HTTP

| 观察到的组合 | 下一步 |
| --- | --- |
| CONNECT 返回 405 | 核对代理端口类型和隧道策略，此时还无法判断网站是否接受 HEAD。 |
| 两次 CONNECT 都为 200，HEAD 405，GET 2xx | 将首页探测改为 GET 并丢弃正文，另用浏览器检查实际页面。 |
| 两次 CONNECT 都为 200，HEAD 405，GET 3xx | GET 只验证到跳转。在浏览器网络面板确认下一跳域名，再检查该域名的规则。 |
| 两次隧道均已建立，HTTP 都是 405 | 核对路径和允许的方法。可在本机查看响应头 Allow，避免公开 Cookie 或完整日志。 |

退出码非零时请保留错误信息。000 表示对应阶段没有取得有效状态码。默认情况下 curl 收到 HTTP 405 也可能退出为 0。首页 GET 成功也不能证明登录或发送消息可用。

参考 [curl 参数手册](https://curl.se/docs/manpage.html) 和 [RFC 9110 对 405 的定义](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.6)。

推广披露：通过[烤肉云注册链接](https://kaoyang.kaorouyun.com/#/register?code=p1Ds0yfx)购买服务，我可能获得佣金。
