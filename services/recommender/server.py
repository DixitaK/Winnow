import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse


PORT = int(os.environ.get("PORT", "5000"))


class Handler(BaseHTTPRequestHandler):
    def send_json(self, status, payload):
        encoded = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(encoded)))
        self.end_headers()
        self.wfile.write(encoded)

    def do_GET(self):
        if urlparse(self.path).path == "/health":
            return self.send_json(200, {"ok": True})
        self.send_json(404, {"error": "Route not found."})

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path != "/recommend":
            return self.send_json(404, {"error": "Route not found."})

        try:
            size = int(self.headers.get("Content-Length", "0"))
            if size > 1_000_000:
                return self.send_json(413, {"error": "Request is too large."})
            payload = json.loads(self.rfile.read(size) or b"{}")
        except (ValueError, json.JSONDecodeError):
            return self.send_json(400, {"error": "Request body must be valid JSON."})

        query = parse_qs(parsed.query)
        try:
            available_time = int(query.get("time", ["15"])[0])
        except ValueError:
            return self.send_json(400, {"error": "Time must be a number of minutes."})
        available_time = max(1, min(240, available_time))
        intention = query.get("intention", ["all"])[0]
        items = payload.get("items", [])
        if not isinstance(items, list):
            return self.send_json(400, {"error": "Items must be a list."})

        candidates = [
            item for item in items
            if isinstance(item, dict)
            and not item.get("completed")
            and isinstance(item.get("minutes"), (int, float))
            and item["minutes"] <= available_time
            and (intention == "all" or item.get("goal") == intention)
        ]

        if not candidates:
            if intention == "all":
                reason = f"Nothing in your queue fits {available_time} minutes yet. Try another time or save something new."
            else:
                reason = f"Nothing for this intention fits {available_time} minutes yet. Try another intention or save a match."
            return self.send_json(200, {"item": None, "reason": reason})

        candidates.sort(key=lambda item: (item["minutes"], item.get("createdAt", 0)), reverse=True)
        item = candidates[0]
        if intention == "all":
            reason = f"This is the longest item that fits your {available_time}-minute window."
        else:
            reason = f"This matches your intention and fits within {available_time} minutes."
        self.send_json(200, {"item": item, "reason": reason})

    def log_message(self, format_string, *args):
        print("recommender:", format_string % args)


if __name__ == "__main__":
    print(f"Python recommendation service listening on {PORT}")
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
