import hashlib
import json
import os
import re
import sqlite3
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = Path(os.environ.get("RSVP_DB_PATH") or (BASE_DIR / "data" / "rsvp.db"))
DATA_DIR = DB_PATH.parent
TOKEN_RE = re.compile(r"^[A-Za-z0-9_-]{16,128}$")


def init_db() -> None:
    """Initialize SQLite database with WAL mode and unique device hash constraint."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB_PATH, timeout=10.0) as conn:
        conn.execute("PRAGMA journal_mode=WAL;")
        conn.execute("PRAGMA busy_timeout=5000;")
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS rsvp_confirmations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                device_token_hash TEXT NOT NULL UNIQUE,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def get_db_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, timeout=10.0, isolation_level="IMMEDIATE")
    conn.execute("PRAGMA busy_timeout=5000;")
    return conn


def get_rsvp_status(device_token: str | None) -> tuple[int, bool]:
    with get_db_connection() as conn:
        count = conn.execute("SELECT COUNT(*) FROM rsvp_confirmations").fetchone()[0]
        confirmed = False
        if device_token and TOKEN_RE.match(device_token):
            token_hash = hash_token(device_token)
            row = conn.execute(
                "SELECT 1 FROM rsvp_confirmations WHERE device_token_hash = ? LIMIT 1",
                (token_hash,),
            ).fetchone()
            confirmed = row is not None
        return count, confirmed


def record_rsvp(device_token: str) -> tuple[str, bool, int]:
    token_hash = hash_token(device_token)
    now_iso = datetime.now(timezone.utc).isoformat()
    with get_db_connection() as conn:
        try:
            conn.execute(
                "INSERT INTO rsvp_confirmations (device_token_hash, created_at) VALUES (?, ?)",
                (token_hash, now_iso),
            )
            conn.commit()
            status = "confirmed"
            already_confirmed = False
        except sqlite3.IntegrityError:
            conn.rollback()
            status = "already_confirmed"
            already_confirmed = True

        count = conn.execute("SELECT COUNT(*) FROM rsvp_confirmations").fetchone()[0]
        return status, already_confirmed, count


class InvitationHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def send_json(self, code: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/healthz":
            try:
                with get_db_connection() as conn:
                    conn.execute("SELECT 1").fetchone()
                self.send_json(HTTPStatus.OK, {"status": "ok"})
            except sqlite3.Error:
                self.send_json(
                    HTTPStatus.SERVICE_UNAVAILABLE,
                    {"status": "error"},
                )
            return

        if parsed.path == "/api/rsvp":
            token = self.headers.get("X-Device-Token", "").strip() or None
            try:
                count, confirmed = get_rsvp_status(token)
                self.send_json(
                    HTTPStatus.OK,
                    {"count": count, "confirmed": confirmed},
                )
            except sqlite3.Error:
                self.send_json(
                    HTTPStatus.INTERNAL_SERVER_ERROR,
                    {"error": "Unable to retrieve attendance count."},
                )
            return

        # Block direct HTTP access to backend code, config, backups, or SQLite database
        clean_path = parsed.path.lstrip("/")
        if (
            clean_path.startswith("data/")
            or clean_path == "data"
            or clean_path.startswith("backup/")
            or clean_path == "backup"
            or clean_path in {"server.py", "render.yaml", "requirements.txt", ".gitignore"}
            or clean_path.endswith((".db", ".db-wal", ".db-shm"))
        ):
            self.send_error(HTTPStatus.NOT_FOUND, "Not Found")
            return

        super().do_GET()

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path != "/api/rsvp":
            self.send_json(HTTPStatus.NOT_FOUND, {"error": "Endpoint not found."})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid Content-Length."})
            return

        if length <= 0 or length > 4096:
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid request body."})
            return

        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid JSON payload."})
            return

        token = str(data.get("deviceToken", "")).strip()
        if not TOKEN_RE.match(token):
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid device token."})
            return

        try:
            status, already_confirmed, count = record_rsvp(token)
            code = HTTPStatus.OK if already_confirmed else HTTPStatus.CREATED
            self.send_json(
                code,
                {
                    "status": status,
                    "alreadyConfirmed": already_confirmed,
                    "count": count,
                },
            )
        except sqlite3.Error:
            self.send_json(
                HTTPStatus.INTERNAL_SERVER_ERROR,
                {"error": "Unable to record confirmation."},
            )


if __name__ == "__main__":
    init_db()
    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", "8765"))
    server = ThreadingHTTPServer((host, port), InvitationHandler)
    print(f"Serving engagement invitation & RSVP API on http://{host}:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
