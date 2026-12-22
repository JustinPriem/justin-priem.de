"""Erstellt die langen Vorschaubilder der Projekte: assets/projects/<id>.webp

Liest js/projects-data.js, öffnet jede Website unsichtbar in Chrome/Edge und fotografiert
sie von oben nach unten. Cookie-Banner und andere Overlays werden fürs Foto ausgeblendet.

Start (im Projektordner):  python tools/make-project-shots.py            alle Projekte
                           python tools/make-project-shots.py aelke      nur einzelne ids
Braucht: pip install pillow websockets
"""
import asyncio
import base64
import io
import json
import re
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

import websockets
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "projects"
VIEW_W, VIEW_H = 1200, 800
MAX_H = 4400        # so weit nach unten wird fotografiert (px der Website)
SCALE = 0.5         # Bildbreite 600px
PARALLEL = 4
BROWSER = next(p for p in (
    Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
) if p.exists())

SCROLL = """(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let y = 0; y < Math.min(document.documentElement.scrollHeight, %d); y += 600) { scrollTo({ top: y, behavior: 'instant' }); await wait(180); }
  scrollTo({ top: 0, behavior: 'instant' });
  const done = [...document.images].filter((i) => i.getBoundingClientRect().top < %d).map((i) => i.decode());
  await Promise.race([Promise.allSettled(done), wait(4000)]);
  await wait(500);
})()""" % (MAX_H, MAX_H)
CLEAN = """(() => {
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (cs.position !== 'fixed') continue;
    const r = el.getBoundingClientRect();
    if (r.top <= 5 && r.height < 170 && r.width > innerWidth * .6) { el.style.setProperty('position', 'absolute', 'important'); continue; }
    el.style.setProperty('display', 'none', 'important');
  }
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  for (const el of [document.documentElement, document.body]) { el.style.setProperty('overflow', 'visible', 'important'); el.style.setProperty('filter', 'none', 'important'); }
  return Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
})()"""


def projects():
    text = (ROOT / "js" / "projects-data.js").read_text(encoding="utf-8")
    found = re.findall(r'id:\s*"([^"]+)".*?url:\s*"([^"]+)"', text)
    wanted = sys.argv[1:]
    return [p for p in found if not wanted or p[0] in wanted]


async def shoot(port, pid, url, gate):
    async with gate:
        req = urllib.request.Request(f"http://127.0.0.1:{port}/json/new?about:blank", method="PUT")
        tab = json.load(await asyncio.to_thread(urllib.request.urlopen, req))
        async with websockets.connect(tab["webSocketDebuggerUrl"], max_size=None) as ws:
            count = 0

            async def cmd(method, **params):
                nonlocal count
                count += 1
                await ws.send(json.dumps({"id": count, "method": method, "params": params}))
                while True:
                    msg = json.loads(await asyncio.wait_for(ws.recv(), 25))
                    if msg.get("id") == count:
                        if "error" in msg:
                            raise RuntimeError(msg["error"])
                        return msg["result"]

            async def js(code):
                res = await cmd("Runtime.evaluate", expression=code, awaitPromise=True, returnByValue=True)
                return res["result"].get("value")

            await cmd("Emulation.setDeviceMetricsOverride", width=VIEW_W, height=VIEW_H, deviceScaleFactor=1, mobile=False)
            # Sonst gilt der Tab als „im Hintergrund“ und Einblend-Effekte starten nie
            await cmd("Emulation.setFocusEmulationEnabled", enabled=True)
            await cmd("Emulation.setEmulatedMedia", features=[{"name": "prefers-reduced-motion", "value": "reduce"}])
            await cmd("Page.navigate", url=url)
            for _ in range(40):
                await asyncio.sleep(0.4)
                if await js("location.href !== 'about:blank' && document.readyState") == "complete":
                    break
            await asyncio.sleep(1.5)
            await js(SCROLL)
            height = await js(CLEAN)
            await asyncio.sleep(0.3)
            clip = {"x": 0, "y": 0, "width": VIEW_W, "height": max(VIEW_H, min(height, MAX_H)), "scale": SCALE}
            shot = await cmd("Page.captureScreenshot", format="png", clip=clip, captureBeyondViewport=True)
            img = Image.open(io.BytesIO(base64.b64decode(shot["data"]))).convert("RGB")
            target = OUT / f"{pid}.webp"
            img.save(target, "WEBP", quality=72, method=6)
            print(f"{pid:24} {img.size[0]}x{img.size[1]}  {target.stat().st_size // 1024} KB", flush=True)


async def main():
    OUT.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        proc = subprocess.Popen([
            str(BROWSER), "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--mute-audio",
            "--lang=de-DE", "--disable-renderer-backgrounding",
            "--disable-background-timer-throttling", "--disable-backgrounding-occluded-windows",
            "--remote-debugging-port=0", f"--user-data-dir={tmp}", "about:blank",
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            port_file = Path(tmp) / "DevToolsActivePort"
            while not port_file.exists():
                await asyncio.sleep(0.1)
            await asyncio.sleep(0.2)
            port = port_file.read_text().split()[0]
            gate = asyncio.Semaphore(PARALLEL)
            todo = projects()
            results = await asyncio.gather(*(shoot(port, i, u, gate) for i, u in todo), return_exceptions=True)
            for (pid, _), res in zip(todo, results):
                if isinstance(res, Exception):
                    print(f"{pid}: FEHLER {res!r}")
        finally:
            proc.terminate()
            proc.wait(10)


if __name__ == "__main__":
    asyncio.run(main())
