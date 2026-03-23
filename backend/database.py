import sqlite3

conn = sqlite3.connect("audit.db", check_same_thread=False)

conn.execute("""
CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    message TEXT
)
""")

def log_event(msg):
    conn.execute("INSERT INTO logs (message) VALUES (?)", (msg,))
    conn.commit()

def get_logs():
    cursor = conn.execute("SELECT id, message FROM logs ORDER BY id DESC LIMIT 50")
    return [{"id": row[0], "message": row[1]} for row in cursor.fetchall()]
