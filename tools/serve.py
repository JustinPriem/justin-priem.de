"""Lokaler Testserver, der Adressen ohne .html wie GitHub Pages auflöst.

Start (im Projektordner):  python tools/serve.py   ->  http://localhost:8000/
Optional anderer Port:     python tools/serve.py 8123
"""
import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def translate_path(self, path):
        p = urlsplit(path).path
        full = super().translate_path(p)
        # /gaming -> gaming.html (nur wenn es keine Datei/kein Ordner dieses Namens gibt)
        if not p.endswith("/") and not os.path.exists(full) and os.path.isfile(full + ".html"):
            return full + ".html"
        # /minecraft -> minecraft.html, auch wenn es einen Ordner minecraft/ gibt (wie GitHub Pages)
        if not p.endswith("/") and os.path.isdir(full) and os.path.isfile(full + ".html"):
            return full + ".html"
        return full


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f"http://localhost:{port}/  (Strg+C zum Beenden)")
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
