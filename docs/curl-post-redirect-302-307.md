# AI 接口返回 200，POST 正文却没了？用 curl 对照 302 和 307

你给测试接口发了六个字节，日志里却出现一条没有正文的 GET。先把同一次请求的两跳放在一起看。用 `--data` 发起 POST、用 `-L` 跟随跳转时，curl 默认在收到 302 后改用 GET。收到 307 时，下面这段可重发的正文会随 POST 一起到达新路径。**两次最后都能得到 200。**

适用于 macOS 或 Linux 的终端，需要 Python 3.6 以上和 curl。下面只访问本机，不需要 AI 账号、代理或密钥。其他 SDK 的跳转策略要单独核实。

## 先看接收端真正收到了什么

打开第一个终端，粘贴整段命令。服务只监听本机，`/302` 和 `/307` 都指向同一个 `/result`。如果端口被占用，先把两段命令里的 18731 一起换成空闲端口。

```sh
python3 - <<'PY'
from http.server import BaseHTTPRequestHandler, HTTPServer

class Demo(BaseHTTPRequestHandler):
    def handle_request(self):
        data = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        if self.path in ("/302", "/307"):
            self.send_response(int(self.path[1:]))
            self.send_header("Location", "/result")
            self.end_headers()
            return
        self.send_response(200)
        self.end_headers()
        self.wfile.write(f"{self.command} {len(data)} bytes\n".encode())

    do_POST = do_GET = handle_request

HTTPServer(("127.0.0.1", 18731), Demo).serve_forever()
PY
```

保持它运行。在第二个终端执行下面的命令。`-q` 放在第一位可跳过个人 curl 配置，`--noproxy '*'` 只用于这次回环实验。让 `--data` 自己选择 POST，不加 `-X POST`。

```sh
for code in 302 307; do
  curl -q --noproxy '*' -sS -L --max-redirs 1 --max-time 5 \
    --data 'q=demo' -w 'status=%{http_code} hops=%{num_redirects}\n' \
    "http://127.0.0.1:18731/$code"
done
```

本机 curl 8.7.1 的输出按循环顺序排列。

```text
GET 0 bytes
status=200 hops=1
POST 6 bytes
status=200 hops=1
```

第一行和第三行由接收端生成，分别表示请求方法和它按 `Content-Length` 读到的字节数。`status` 和 `hops` 来自 curl，分别指最终状态码和跟随次数。第一个终端还能看到两次首跳都是 POST。试完在第一个终端按 Ctrl+C 停止服务。

## 把结果用到自己的接口

先用已有的测试日志匹配同一笔请求。只记路径、状态、方法和正文长度，去掉查询参数，不分享密钥、Cookie 或提示词。

| 你看到的证据 | 下一步 |
|---|---|
| 首跳 302，下一跳 GET，正文为 0 | 查接口文档中的正式路径，尤其是末尾斜杠和版本号。确认目标可信后，在测试环境直接请求该路径。 |
| 首跳 307，下一跳 POST，正文长度与发出时一致 | 继续查接收端的 Content-Type、字段名和解析错误。长度相同仍不能证明内容相同。 |
| 没有跳转，200 返回一段 HTML | 检查响应类型和实际路径，确认拿到的是 API 响应还是登录页。 |

如果你维护服务端，而且接口约定要求客户端临时换址后保留方法，可以在测试环境验证 307。若首跳已经执行了生成或扣费操作，先查请求记录，避免重放同一笔请求。

## 常见问题

**能直接加 `-X POST` 吗？** 这个选项会改变请求行里的方法名。它不能保证 curl 在下一跳重新发送正文。排查时同时看方法和字节数。

**为什么浏览器能打开最终地址？** 地址栏通常发 GET。它只能验证这个页面可访问，无法验证接口收到了 POST 数据。

如果你还要在另一条线路上复测，可选用[烤肉云注册入口](https://neipai.kaorouyun.com/#/register?code=p1Ds0yfx)。通过此链接注册或购买，我可能获得推广收益。上面的实验不需要订阅，换线路也不会改变 curl 的默认跳转规则。

## 继续排查

- [curl -I 得到 405，如何区分 HEAD 和 GET](clash-head-405.md)
- [回复最后才出现，如何识别 curl 输出缓冲](ai-sse-curl-buffering.md)

参考 [curl 官方手册的 --location](https://curl.se/docs/manpage.html#-L)、[everything curl 的跳转说明](https://everything.curl.dev/http/redirects.html) 和 [RFC 9110 的 307 定义](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.8)。
