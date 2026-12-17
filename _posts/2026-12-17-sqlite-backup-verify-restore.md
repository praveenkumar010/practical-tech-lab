---
title: "SQLite backup: Create and verify a database snapshot"
description: "Use Python's SQLite backup API to create a consistent snapshot and verify that it can be queried."
category: SQL
layout: default
date: 2026-12-17 19:51:00 +0530
---

Copying only a live SQLite database file can miss committed changes stored in its write-ahead log. SQLite's backup API is designed to copy a database through SQLite itself. Here is a disposable experiment that creates a snapshot and checks its contents.

## Run a backup drill

Use Python 3.11 or later for this example. It creates temporary files, not your production database.

```python
import sqlite3
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as t:
    p = Path(t)
    s = sqlite3.connect(p / 'source.db')
    d = sqlite3.connect(p / 'backup.db')
    try:
        s.execute('create table jobs(id integer primary key)')
        s.execute('insert into jobs values (1)')
        s.commit()
        s.backup(d)

        assert d.execute('pragma integrity_check').fetchone() == ('ok',)
        assert d.execute('select * from jobs').fetchall() == [(1,)]

        s.execute('insert into jobs values (2)')
        s.commit()
        assert d.execute('select count(*) from jobs').fetchone() == (1,)
    finally:
        d.close()
        s.close()
```

The three assertions passed locally in an equivalent temporary database experiment. The backup contains job 1 and remains unchanged after job 2 is committed to the source.

## What the checks tell you

The backup call copies from the source connection into the destination connection. Commit the source transaction before starting this drill. The integrity check tests structural consistency; the query checks that the expected application data is present. Neither alone proves that the entire application can recover.

In production, use a new destination filename and verify the snapshot before marking it successful. Close connections, retain multiple generations, protect backup files with appropriate access controls and store copies separately from the source. Never overwrite the only known-good backup. A restore drill should open a separate copy and run representative application queries before any replacement of production data.

## Limitations

This small test does not simulate concurrent writes, disk exhaustion, interrupted backups or encrypted storage. Large databases need a planned backup window and monitoring. The integrity check does not detect foreign-key violations; use foreign_key_check separately. Temporary files in this exercise are intentionally deleted at the end.

## Exercises

- Enable WAL mode and repeat the drill with a second writer connection.
- Restore a snapshot into a separate directory and compare expected row counts.
- Add a foreign-key check and reject a backup with violations.

These extensions are untested. See the [Python backup API](https://docs.python.org/3/library/sqlite3.html#sqlite3.Connection.backup), [SQLite backup documentation](https://www.sqlite.org/backup.html) and the [TechByte guide library]({{ '/library/' | relative_url }}).
