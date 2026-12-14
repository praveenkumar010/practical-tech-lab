---
title: "SQLite foreign_key_check: Audit imported records before migration"
description: "Find existing orphaned references in imported SQLite data and verify an illustrative repair."
category: SQL
layout: default
date: 2026-12-15 04:55:00 +0530
---

Enabling foreign key enforcement prevents new violations but does not automatically repair old records. An imported database may already contain orphaned references. Audit a disposable copy before planning a migration.

## Reproduce an inconsistent import

The following Python example uses an in-memory database. Foreign key enforcement is deliberately left off for the simulated legacy import; standard SQLite builds default to off. Do not disable enforcement in a production connection to run this example.

```python
import sqlite3

c = sqlite3.connect(':memory:')
c.executescript("""
CREATE TABLE parent(id INTEGER PRIMARY KEY);
CREATE TABLE child(
    id INTEGER PRIMARY KEY,
    parent_id INTEGER REFERENCES parent(id)
);
INSERT INTO parent VALUES(1);
INSERT INTO child VALUES(10,1),(11,9),(12,NULL);
""")
assert c.execute('PRAGMA foreign_key_check').fetchall() == [
    ('child', 11, 'parent', 0)
]
c.execute('UPDATE child SET parent_id=1 WHERE id=11')
assert c.execute('PRAGMA foreign_key_check').fetchall() == []
c.close()
```

The first assertion identifies child row 11, whose parent 9 does not exist. The four output columns identify the child table, rowid, parent table and foreign key index. A nullable reference is allowed to be NULL. The second assertion verifies the illustrative repair. Both checks passed locally.

## Plan a real migration

The update is only appropriate if independent evidence establishes that parent 1 is correct. Never guess missing relationships. Back up the database, inspect each violation, quarantine ambiguous records, and run the audit again before committing approved repairs. Enable foreign_keys on every application connection outside transactions. A clean audit does not prove business correctness; it checks declared foreign key relationships only. WITHOUT ROWID tables report NULL in the rowid column.

## Exercises

- Add a second orphan and inspect the returned rows.
- Compare a nullable foreign key with a NOT NULL declaration.
- Run the audit on a single child table using PRAGMA foreign_key_check(child).

Exercises are untested. See [SQLite pragma documentation](https://www.sqlite.org/pragma.html#pragma_foreign_key_check) and the [foreign key enforcement guide]({{ '/guides/sqlite-foreign-key-order-items/' | relative_url }}).

[Explore the TechByte playground]({{ '/playground/' | relative_url }}).
