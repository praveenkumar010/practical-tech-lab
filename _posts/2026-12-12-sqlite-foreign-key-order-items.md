---
title: "SQLite foreign keys: Prevent orphaned order items"
description: "Enable foreign key enforcement and test missing parents and cascading deletes."
category: SQL
layout: default
date: 2026-12-12 14:55:00 +0530
---

An order item should refer to an existing order. Checking this only in application code leaves other database clients free to insert inconsistent records. A foreign key expresses the relationship in the schema.

## Create and test the relationship

Run this Python 3 example with an in-memory database. It does not touch existing files.

```python
import sqlite3
from contextlib import closing

with closing(sqlite3.connect(':memory:')) as db:
    db.execute('PRAGMA foreign_keys = ON')
    db.executescript("""
        CREATE TABLE orders(id INTEGER PRIMARY KEY);
        CREATE TABLE items(
            id INTEGER PRIMARY KEY,
            order_id INTEGER NOT NULL
                REFERENCES orders(id) ON DELETE CASCADE
        );
        INSERT INTO orders VALUES (1);
        INSERT INTO items VALUES (10,1);
    """)
    try:
        db.execute('INSERT INTO items VALUES (11,99)')
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError('orphan accepted')

    db.execute('DELETE FROM orders WHERE id=1')
    assert db.execute('SELECT COUNT(*) FROM items').fetchone() == (0,)
```

The core example passed locally with SQLite 3.46.1. Order 99 does not exist, so its item is rejected. Deleting order 1 removes its associated item because the schema explicitly requests CASCADE.

## Production considerations

Enable foreign keys on every connection before beginning a transaction; changing the pragma inside a transaction has no effect. Check that PRAGMA foreign_keys returns 1. NOT NULL is necessary if every item must have a parent, because a nullable foreign key can otherwise be NULL.

CASCADE is appropriate only when child records should disappear with their parent. For financial records, retaining history or rejecting deletion may be preferable. The example uses an ephemeral database; a persistent application must explicitly commit successful changes and handle failures according to its transaction policy.

An index on items(order_id) can help SQLite find child rows when deleting a parent. For an existing database, inspect violations using PRAGMA foreign_key_check before assuming old records are valid.

## Exercises

- Replace CASCADE with RESTRICT and verify that deleting a parent with children fails.
- Insert two orders and several items, then delete only one order and check the remaining rows.
- Add an index on the child key and inspect a query plan.

Exercises are untested. Reference: [SQLite foreign key documentation](https://www.sqlite.org/foreignkeys.html).

[Explore more practical guides]({{ '/' | relative_url }}#guides).
