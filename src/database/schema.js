export async function initDatabase(db) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS posts (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT    NOT NULL,
      content     TEXT    NOT NULL,
      category    TEXT    NOT NULL DEFAULT 'Pergunta',
      author_name TEXT    NOT NULL,
      created_at  INTEGER NOT NULL,
      updated_at  INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS answers (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id     INTEGER NOT NULL,
      content     TEXT    NOT NULL,
      author_name TEXT    NOT NULL,
      created_at  INTEGER NOT NULL,
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS monitorias (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      subject     TEXT    NOT NULL,
      description TEXT    NOT NULL,
      schedule    TEXT    NOT NULL,
      contact     TEXT    NOT NULL,
      author_name TEXT    NOT NULL,
      created_at  INTEGER NOT NULL
    );
  `);
}
