import base64, html, sys
tpl = open(sys.argv[1]).read(); wasm = open(sys.argv[2], "rb").read(); src = open(sys.argv[3]).read()
out = tpl.replace("__WASM_B64__", base64.b64encode(wasm).decode()).replace("__BLOOD_SRC__", html.escape(src)).replace("__WASM_KB__", str(round(len(wasm) / 1024)))
open(sys.argv[4], "w").write(out); print(len(out))
