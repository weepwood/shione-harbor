#!/bin/zsh
# 本机可选入口。端口由系统选择，只监听回环网卡。
set -eu
cd -- "${0:A:h}"
exec python3 - <<'PY'
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import webbrowser

with ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler) as server:
    addr = f"http://127.0.0.1:{server.server_port}/index.html"
    print("汐音港已启动", addr, "\n按 Control + C 关闭本地服务。", flush=True)
    webbrowser.open(addr)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
PY
