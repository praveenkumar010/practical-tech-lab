---
title: "SQLite savepoints: Keep valid rows in a partial import"
description: "Use SAVEPOINT, ROLLBACK TO and RELEASE to reject invalid records without discarding a whole SQLite import."
category: SQL
layout: default
date: 2026-12-12 06:51:00 +0530
---

Imagine importing inventory records where one duplicate ID should be rejected but the other valid rows should survive. A savepoint marks a position inside a transaction that you can roll back to without abandoning earlier work.

## Build a small import

Run this with Python 3 and its standard sqlite3 module. The database lives in memory.

```python
import sqlite3

db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE items(id INTEGER PRIMARY KEY, name TEXT NOT NULL)')
db.execute('BEGIN')
rejected = []

for row in [(1, 'pen'), (1, 'duplicate'), (2, 'book')]:
    db.execute('SAVEPOINT item')
    try:
        db.execute('INSERT INTO items VALUES (?,?)', row)
    except sqlite3.IntegrityError:
        db.execute('ROLLBACK TO item')
        rejected.append(row)
    finally:
        db.execute('RELEASE item')

db.commit()
assert db.execute('SELECT * FROM items ORDER BY id').fetchall() == [
    (1, 'pen'), (2, 'book')
]
assert len(rejected) == 1
db.close()
```

Both assertions passed in a local test. The rejected row is the second record, because ID 1 already exists. Parameter binding keeps input values separate from SQL syntax.

## Understand the three commands

SAVEPOINT item establishes a rollback boundary. ROLLBACK TO item undoes changes after that boundary but leaves the savepoint active. RELEASE item removes that boundary. Because an outer transaction is active, RELEASE does not independently commit each row; the final commit persists the accepted rows together.

For a single INSERT using SQLite's default ABORT conflict behavior, the failed statement itself is normally undone, so a savepoint is not strictly necessary. The technique becomes valuable when one logical record requires several statements and all must succeed or fail together.

## Production considerations

This example handles integrity errors only. A real importer should roll back the outer transaction on unexpected failures and close the connection in a finally block. Some conflict policies or serious database errors can roll back the entire transaction; do not assume every error leaves the savepoint usable. Deferred constraints may fail at final commit rather than at INSERT. Keep rejection reports free of sensitive data.

Use an all-or-nothing transaction instead when partial imports violate business rules.

## Exercises

- Add a row with a null name and verify that two rows are rejected.
- Add an audit table and insert an audit record before each item insert. Check that rolling back the duplicate also removes its audit record.
- Replace the final commit with rollback and confirm that no imported rows remain.

Exercises were not executed. Reference: [SQLite savepoint documentation](https://www.sqlite.org/lang_savepoint.html).

[Explore more practical guides]({{ '/' | relative_url }}#guides).
