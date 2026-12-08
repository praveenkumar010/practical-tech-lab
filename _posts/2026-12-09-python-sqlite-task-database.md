---
title: "Python SQLite Tutorial: Build a Tiny Task Database"
date: 2026-12-09 01:04:00 +0530
category: Python
description: "Learn to create a SQLite table, insert tasks safely, update their status and query unfinished work using Python."
layout: default
---

Want to store tasks without installing a database server? Python's standard-library `sqlite3` module lets you practice SQL locally. This tutorial builds a small task database and explains how to avoid a common SQL injection mistake.

## Create and query a database

Use Python 3. Save this example as `tasks.py` and run `python tasks.py`. We use an in-memory database so every run starts fresh.

```python
import sqlite3

conn = sqlite3.connect(":memory:")
try:
    conn.execute("""
        CREATE TABLE tasks (
            id INTEGER PRIMARY KEY,
            title TEXT NOT NULL,
            done INTEGER NOT NULL DEFAULT 0
                CHECK(done IN (0, 1))
        )
    """)

    conn.executemany(
        "INSERT INTO tasks(title) VALUES (?)",
        [("Learn SQL",), ("Build API",)]
    )

    conn.execute(
        "UPDATE tasks SET done = ? WHERE id = ?",
        (1, 1)
    )
    conn.commit()

    pending = conn.execute(
        "SELECT id, title FROM tasks WHERE done = ? ORDER BY id",
        (0,)
    ).fetchall()
    print(pending)
finally:
    conn.close()
```

Expected output:

```text
[(2, 'Build API')]
```

The core SQL statements and expected result were tested using Python's sqlite3 module. The complete tutorial and Jekyll rendering have not been independently tested.

## Understand each operation

- CREATE TABLE defines the columns. SQLite assigns an integer ID when you omit the INTEGER PRIMARY KEY column during insertion.
- INSERT adds rows. The default value of done is zero, meaning unfinished.
- UPDATE changes only the row matching the WHERE condition. Omitting WHERE would update every row.
- SELECT retrieves unfinished tasks, ordered by ID.
- commit saves the transaction; close releases the connection.

## Why use question marks?

The question marks are parameter placeholders. Pass values separately rather than inserting user input into SQL strings with f-strings. This keeps values separate from SQL syntax, including titles containing apostrophes. A single-item tuple needs a trailing comma, as in `(0,)`. Placeholders represent values, not table or column names.

## Make the data persistent

Replace `":memory:"` with `"tasks.db"` to store data in a local file. For repeated runs, use CREATE TABLE IF NOT EXISTS and separate database initialization from task insertion. Otherwise, the example will fail on its second run because the table already exists. Repeated inserts can also create duplicate tasks; decide whether your application should permit them.

SQLite is useful for local tools and small applications. It allows multiple readers but only one writer at a time, so a heavily concurrent service may need a different database. This example does not implement authentication, migrations or backups.

## Practice exercises

1. Insert a third task and confirm it appears in the pending list.
2. Count unfinished tasks using SELECT COUNT(*) with a WHERE condition.
3. Delete a completed task by ID using a parameterized DELETE statement.
4. Turn the example into a command-line portfolio project with add, list and complete commands.

For another beginner Python exercise, read the [dictionary frequency map tutorial]({{ '/guides/python-dictionary-frequency-map/' | relative_url }}).

## References

- [Python sqlite3 documentation](https://docs.python.org/3/library/sqlite3.html)
- [SQLite CREATE TABLE reference](https://www.sqlite.org/lang_createtable.html)
- [When to use SQLite](https://www.sqlite.org/whentouse.html)
