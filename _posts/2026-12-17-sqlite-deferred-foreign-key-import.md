---
title: "SQLite deferred foreign keys: Import child rows before parents"
description: "Use a deferred constraint to import related rows in one transaction and roll back incomplete batches."
category: SQL
layout: default
date: 2026-12-17 05:50:00 +0530
---

A batch of related records may arrive in an inconvenient order. For example, a shipment line may arrive before its shipment header. Rather than disabling foreign keys, declare a deferred constraint when the data model permits temporary inconsistency within a transaction.

## Run a successful and a failed import

This Python 3 example uses a disposable in-memory SQLite database.

```python
import sqlite3

c = sqlite3.connect(':memory:')
c.execute('PRAGMA foreign_keys=ON')
c.executescript("""
CREATE TABLE parent(id INTEGER PRIMARY KEY);
CREATE TABLE child(
    id INTEGER PRIMARY KEY,
    parent_id INTEGER NOT NULL REFERENCES parent(id)
        DEFERRABLE INITIALLY DEFERRED
);
""")
c.execute('BEGIN')
c.execute('INSERT INTO child VALUES(1,9)')
c.execute('INSERT INTO parent VALUES(9)')
c.commit()
assert c.execute('SELECT * FROM child').fetchall() == [(1,9)]

c.execute('BEGIN')
c.execute('INSERT INTO child VALUES(2,99)')
try:
    c.commit()
except sqlite3.IntegrityError:
    c.rollback()
else:
    raise AssertionError('invalid commit')
assert c.execute('SELECT * FROM child').fetchall() == [(1,9)]
c.close()
```

Both assertions and the expected commit failure were tested with SQLite 3.46.1. The first batch succeeds because parent 9 exists by commit time. The second batch fails because parent 99 never arrives. A failed deferred-constraint commit leaves the transaction open; explicitly rolling back prevents accidentally retaining pending changes.

## When to use this pattern

An immediate constraint normally rejects a violating statement before it finishes. A deferred constraint checks the relationship at transaction commit instead. If each statement runs in its own implicit transaction, deferral offers no useful window for importing related rows.

Enable foreign keys on every connection before opening a transaction. Deferral does not postpone NOT NULL or UNIQUE checks, and a foreign key action of RESTRICT can still reject a parent change immediately. Prefer inserting parents first when ordering is straightforward. For large imports, choose transaction sizes that balance consistency, lock duration and recovery cost. Never treat a successful commit as proof of business correctness.

## Exercises

- Remove DEFERRABLE INITIALLY DEFERRED and observe where the first batch fails.
- Add the missing parent to the second batch before committing and verify both children remain.
- Add a third child with a NULL parent and observe the NOT NULL failure.

Exercises are untested. See the [SQLite foreign key documentation](https://www.sqlite.org/foreignkeys.html#fk_deferred) and the [TechByte guide to immediate foreign key enforcement]({{ '/guides/sqlite-foreign-key-order-items/' | relative_url }}).
