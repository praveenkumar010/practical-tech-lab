---
layout: default
title: "Python SQLite Transactions: Roll Back a Failed Batch Update"
description: "Use a SQLite connection context manager to complete multiple task updates together or undo them when one fails, with a reproducible Python exercise."
category: Python
date: 2026-12-10 04:50:00 +0530
---

Imagine a task manager with a button that marks several tasks complete. The first task exists, but the second ID is invalid. Should the first change survive? If the operation is supposed to be all-or-nothing, the answer is no.

A transaction lets related database changes succeed together or be undone together. This guide extends our [tiny SQLite task database]({{ '/guides/python-sqlite-task-database/' | relative_url }}) with batch updates and rollback.

## 1. Prepare a disposable database

Use Python 3.12 or newer. The example uses an in-memory database, so it will not modify any existing database file.

Save the following as `batch_tasks.py`:

```python
import sqlite3

c = sqlite3.connect(":memory:")
c.executescript("""
CREATE TABLE task(
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0 CHECK(done IN (0,1))
);
INSERT INTO task(title) VALUES ('Read docs'), ('Write tests');
""")

def finish(ids):
    with c:
        for i in ids:
            cur = c.execute(
                "UPDATE task SET done=1 WHERE id=? AND done=0",
                (i,),
            )
            if cur.rowcount != 1:
                raise ValueError(f"Cannot finish task {i}")

def states():
    return c.execute(
        "SELECT id, done FROM task ORDER BY id"
    ).fetchall()

try:
    print("Before:", states())

    try:
        finish([1, 99])
    except ValueError as exc:
        print(exc)

    print("After failure:", states())

    finish([1, 2])
    print("After success:", states())
finally:
    c.close()
```

Run `python batch_tasks.py`. Expected output:

```text
Before: [(1, 0), (2, 0)]
Cannot finish task 99
After failure: [(1, 0), (2, 0)]
After success: [(1, 1), (2, 1)]
```

## 2. Follow the failed transaction

| Operation | Task 1 | Task 2 |
| --- | --- | --- |
| Initial committed state | 0 | 0 |
| Update ID 1 inside transaction | 1 | 0 |
| Update ID 99 matches no row | 1 | 0 |
| Exception escapes the context; rollback | 0 | 0 |

The update uses a parameter placeholder rather than interpolating an ID into SQL. The condition also excludes tasks already marked complete. For this ordinary UPDATE statement, rowcount reports how many rows were affected. Zero is not automatically an SQL error, so the application raises its own exception.

Under Python's default legacy transaction control, the first UPDATE opens a transaction. Exiting the connection context normally commits an open transaction; exiting with an exception rolls it back. The context manager does not close the connection, which is why the outer finally block calls close.

## 3. Why the exception must escape the context

Catch the ValueError outside the with block, as the example does. If you catch and suppress it inside the block, the context may exit normally and commit the earlier update.

Do not call commit inside the loop either. Doing so would make each earlier change permanent before the batch has finished.

The example assumes it owns the transaction and that no unrelated pending changes exist on the connection. A connection context manager is not a nested transaction or a savepoint.

## 4. Check the behavior

To turn the demonstration into regression tests, replace the outer try/finally section with this version:

```python
try:
    try:
        finish([1, 99])
    except ValueError:
        pass
    else:
        raise AssertionError("Expected invalid ID to fail")

    assert states() == [(1, 0), (2, 0)]

    finish([1, 2])
    assert states() == [(1, 1), (2, 1)]

    try:
        finish([1])
    except ValueError:
        pass
    else:
        raise AssertionError("Expected completed task to fail")

    print("Three checks passed")
finally:
    c.close()
```

Testing note: the equivalent schema, batch-update function and three checks (rollback, successful commit and rejection of a completed task) were executed successfully using Python and SQLite 3.46.1 during preparation. The standalone demonstration and exercises were not separately executed.

## Limitations

- The code uses the default legacy transaction behavior of sqlite3 in Python 3.12–3.14. Explicit autocommit settings can change the behavior; in particular, autocommit=True does not provide this transaction boundary. Consult the documentation when upgrading Python.
- An empty batch does nothing. Duplicate IDs cause the batch to fail because the second occurrence is already complete. Decide whether that is the right application policy.
- This is a single-connection demonstration, not a concurrent production service. It does not implement retry handling, authentication or backups.
- A database transaction cannot undo external actions such as sending an email or writing an unrelated file.

## Practice exercises

1. Try finish([2, 2]) on a fresh database and check that task 2 remains unfinished.
2. Add a third task and demonstrate a successful three-task batch.
3. Change the business rule to allow already completed tasks, while still rejecting missing IDs.
4. Add an audit table and insert one audit record per successful update inside the same transaction. Verify that a failed batch leaves no audit records.

These extensions are intentionally left untested for practice.

## References

- [Python sqlite3: connection context manager and transaction control](https://docs.python.org/3/library/sqlite3.html)
- [SQLite transaction documentation](https://www.sqlite.org/lang_transaction.html)

A useful next step is to make the task manager persistent, then test failure cases against a temporary database before using real data.
