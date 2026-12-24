# python3 build.py template.html hr.wasm facefinder.bin site/index.html blood/core.blood [more .blood files to show]
import base64, html, sys
tpl, wasm, trees, out, *src = sys.argv[1:]
b64 = lambda p: base64.b64encode(open(p, "rb").read()).decode()
kb = round(len(open(wasm, "rb").read()) / 1024)
page = open(tpl).read()
for key, val in {"__WASM_B64__": b64(wasm), "__TREES_B64__": b64(trees), "__WASM_KB__": str(kb),
                 "__BLOOD_SRC__": html.escape("\n".join(open(p).read() for p in src))}.items():
    assert key in page, key
    page = page.replace(key, val)
open(out, "w").write(page); print(len(page))
