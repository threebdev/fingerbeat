import chromium from "@sparticuz/chromium";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { chromium: pw } = require("/opt/node-tools/node_modules/playwright-core");
const [y4m, secs, button, mock, scheme, shot] = process.argv.slice(2);
const browser = await pw.launch({ executablePath: await chromium.executablePath(), headless: true,
  args: [...chromium.args, "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-video-capture=${y4m}`] });
const page = await browser.newPage({ viewport: { width: 412, height: 900 }, deviceScaleFactor: 2, colorScheme: scheme || "light" });
const logs = []; page.on("console", m => logs.push(m.text())); page.on("pageerror", e => logs.push("PAGEERROR " + e.message));
await page.addInitScript(mode => {
  window.__log = [];
  const md = navigator.mediaDevices, realGUM = md.getUserMedia.bind(md);
  if (mode === "denied") { md.getUserMedia = async () => { throw new DOMException("no", "NotAllowedError"); }; return; }
  if (mode === "nocam") { md.getUserMedia = async () => { throw new DOMException("no", "NotFoundError"); }; return; }
  if (mode !== "torch2" && mode !== "notorch" && mode !== "torch1") return;
  // Pretend phone: front, back-wide (no flash), back-main (flash).
  const devs = [{ kind: "videoinput", deviceId: "front", label: "camera2 1, facing front" }, { kind: "videoinput", deviceId: "wide", label: "camera2 2, facing back" }, { kind: "videoinput", deviceId: "main", label: "camera2 0, facing back" }];
  md.enumerateDevices = async () => devs.map(d => ({ ...d, groupId: "", toJSON() { return this; } }));
  md.getUserMedia = async (c) => {
    const v = c.video || {}; let id = v.deviceId && v.deviceId.exact;
    if (!id) id = (v.facingMode && v.facingMode.ideal === "user") ? "front" : (mode === "torch1" ? "main" : "wide");
    window.__log.push("open " + id);
    const s = await realGUM({ video: true }); const tr = s.getVideoTracks()[0];
    const hasTorch = (mode === "torch2" || mode === "torch1") && id === "main";
    tr.getCapabilities = () => (hasTorch ? { torch: true } : {});
    tr.getSettings = () => ({ deviceId: id });
    tr.applyConstraints = async (k) => { window.__log.push("torch on " + id); };
    const stop = tr.stop.bind(tr); tr.stop = () => { window.__log.push("stop " + id); stop(); };
    return s;
  };
}, mock || "");
await page.goto("http://127.0.0.1:8766/index.html");
await page.waitForTimeout(700);
await page.click(button);
const t0 = Date.now(); const seen = [];
while (Date.now() - t0 < +secs * 1000) {
  await page.waitForTimeout(3000);
  seen.push(await page.evaluate(() => `${(performance.now() / 1000).toFixed(0)}s bpm=${document.getElementById("bpm").textContent} | ${document.getElementById("status").textContent} | q=${document.getElementById("qbar").style.width}`));
}
console.log(seen.join("\n"));
console.log("camera calls:", (await page.evaluate(() => window.__log || [])).join(", "));
if (shot) await page.screenshot({ path: shot });
console.log("errors:", logs.filter(l => /ERROR|rror/.test(l)).join(" / ") || "none");
await browser.close();
