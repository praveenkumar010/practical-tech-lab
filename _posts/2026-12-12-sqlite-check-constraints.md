---
title: "SQLite CHECK constraints: Reject invalid booking quantities"
description: "Enforce a booking quantity range at the database boundary and test invalid inputs with Python."
category: SQL
layout: default
date: 2026-12-12 11:58:00 +0530
---

Application forms can reject invalid quantities, but scripts and other clients may bypass those forms. Put simple row-level invariants in the database as well.

## Build a small booking table

Run this standalone Python 3 example. It uses an in-memory SQLite database and does not modify any existing files.

```python
import sqlite3

c = sqlite3.connect(':memory:')
c.execute('CREATE TABLE bookings (id INTEGER PRIMARY KEY, seats INTEGER NOT NULL CHECK(seats BETWEEN 1 AND 6))')
c.execute('INSERT INTO bookings(seats) VALUES (?)', (3,))

for v in (0, 7, None):
    try:
        c.execute('INSERT INTO bookings(seats) VALUES (?)', (v,))
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError(v)

assert c.execute('SELECT seats FROM bookings').fetchall() == [(3,)]
print('constraints passed')
```

This core example passed locally. One valid booking remains, while zero, seven and NULL are rejected. The placeholders bind values rather than interpolating them into SQL.

## Understand the two constraints

BETWEEN includes both endpoints. CHECK rejects a row when its expression evaluates to zero, but a NULL result does not violate CHECK in SQLite. NOT NULL is therefore important here.

SQLite's ordinary tables use flexible typing. The range check alone is not a guarantee that the stored value is an integer: a fractional value such as 2.5 can satisfy it. If integer storage is required, consider adding a typeof(seats) = 'integer' check or using a STRICT table on SQLite 3.37 or newer. These extensions are untested here.

A row-level quantity constraint also cannot ensure that total bookings fit a venue's capacity. That requires separate transaction-aware logic. In production, handle integrity errors explicitly, close connections and commit successful transactions according to the application's policy. This in-memory demonstration deliberately has no persistence.

## Exercises

- Verify that quantities 1 and 6 succeed.
- Try an UPDATE that changes a valid quantity to 9 and confirm the row is unchanged.
- Add the integer-storage check and test fractional values.

The exercises are untested.

Reference: [SQLite CREATE TABLE documentation](https://www.sqlite.org/lang_createtable.html#check_constraints).

[Explore more practical guides]({{ '/' | relative_url }}#guides).
