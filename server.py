import json
import os
import sqlite3
import uuid
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "robofiesta.db")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS registrations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                registration_id TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL,
                event TEXT NOT NULL,
                team_size INTEGER NOT NULL,
                college TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


class RoboFiestaHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def _send_json(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self):
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length) if length > 0 else b"{}"
        try:
            return json.loads(raw.decode("utf-8"))
        except json.JSONDecodeError:
            return {}

    def do_GET(self):
        if self.path == "/api/registrations":
            with get_db() as conn:
                rows = conn.execute(
                    "SELECT registration_id, name, email, phone, event, team_size, college, created_at "
                    "FROM registrations ORDER BY id DESC"
                ).fetchall()
            self._send_json(200, {"registrations": [dict(r) for r in rows]})
            return
        if self.path == "/":
            self.path = "/index.html"
        super().do_GET()

    def do_POST(self):
        data = self._read_json()

        if self.path == "/api/register":
            required = ["name", "email", "phone", "event", "teamSize", "college"]
            if any(not data.get(k) for k in required):
                self._send_json(400, {"error": "All fields are required."})
                return
            try:
                team_size = int(data["teamSize"])
                if not (1 <= team_size <= 6):
                    self._send_json(400, {"error": "Team size must be between 1 and 6."})
                    return
            except (TypeError, ValueError):
                self._send_json(400, {"error": "Invalid team size."})
                return

            reg_id = f"RF-{uuid.uuid4().hex[:6].upper()}"
            created_at = datetime.now(timezone.utc).isoformat()
            with get_db() as conn:
                conn.execute(
                    """
                    INSERT INTO registrations (registration_id, name, email, phone, event, team_size, college, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        reg_id,
                        str(data["name"]).strip(),
                        str(data["email"]).strip(),
                        str(data["phone"]).strip(),
                        str(data["event"]).strip(),
                        team_size,
                        str(data["college"]).strip(),
                        created_at,
                    ),
                )
                conn.commit()
            self._send_json(201, {"registration_id": reg_id, "status": "confirmed"})
            return

        if self.path == "/api/chat":
            msg = str(data.get("message") or "").strip().lower()
            if not msg:
                self._send_json(400, {"reply": "Please type a question about RoboFiesta 2027!"})
                return
            if any(w in msg for w in ["event", "competition", "battle", "drone", "maze", "soccer"]):
                reply = (
                    "RoboFiesta 2027 features 6 events: BattleBots Arena (15kg), Turbo Line Follower, "
                    "Micromouse Maze, FPV Drone Sprint, RoboSoccer 2v2, and TomoGPTchi AI Challenge. "
                    "Click any event card to see rules, team size, prizes, and coordinator contact."
                )
            elif any(w in msg for w in ["schedule", "time", "when", "day", "date"]):
                reply = (
                    "RoboFiesta 2027 runs March 14–15, 2027 (9:00 AM onwards). "
                    "Day 1 has Check-in, Qualifiers, and Round 1; Day 2 has Finals and Prize Distribution."
                )
            elif any(w in msg for w in ["register", "sign up", "form", "fee", "price"]):
                reply = (
                    "Head to the Register section, fill in your team leader's details, pick your event, "
                    "and submit! You'll get an instant Registration ID saved in our database."
                )
            elif any(w in msg for w in ["venue", "where", "location", "address"]):
                reply = "Venue: RV Institute of Technology and Management (RVITM), JP Nagar 8th Phase, Bengaluru."
            elif any(w in msg for w in ["prize", "reward", "money"]):
                reply = "Total prize pool exceeds ₹2,00,000 across all 6 events (placeholders marked for organizers)."
            else:
                reply = (
                    "I'm RAY, your RoboFiesta 2027 assistant at RVITM Bengaluru! Ask me about events, "
                    "rules, schedule, venue, prizes, or registration."
                )
            self._send_json(200, {"reply": reply})
            return

        self._send_json(404, {"error": "Not found"})


if __name__ == "__main__":
    init_db()
    srv = ThreadingHTTPServer(("127.0.0.1", 5050), RoboFiestaHandler)
    print("RoboFiesta server running at http://127.0.0.1:5050")
    srv.serve_forever()
