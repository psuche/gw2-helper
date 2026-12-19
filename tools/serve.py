"""Serve GW2Helper at http://localhost:8765 (local machine only).

Run by hand:     python tools/serve.py
Run hidden:      pythonw tools/serve.py   (what the "GW2Helper server" scheduled task does at logon)

Differences from `python -m http.server`:
- sends no-cache headers, so edits to the page or data files show on a normal refresh;
- writes no request log, because pythonw has no console and logging to it would crash the server.
"""
import http.server
import socketserver
import sys
from pathlib import Path

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
ROOT = Path(__file__).resolve().parent.parent


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, must-revalidate")
        super().end_headers()

    def log_message(self, format, *args):
        pass


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


if __name__ == "__main__":
    with Server(("127.0.0.1", PORT), Handler) as httpd:
        httpd.serve_forever()
