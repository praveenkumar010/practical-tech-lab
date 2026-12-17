---
title: "SQLite progress handler: Interrupt expensive reporting queries"
description: "Use Python sqlite3 progress callbacks to bound query work and restore the connection after cancellation."
category: SQL
layout: default
date: 2026-12-18 00:00:00 +0530
---

A reporting query can consume far more database work than expected. Python's built-in sqlite3 module lets you install a progress callback that asks SQLite to interrupt an operation. This is useful for a local reporting tool where a runaway query should fail gracefully instead of monopolizing the connection.

## Build a small query runner

Use Python 3.11 or newer for the exception error-code check. The example uses a synthetic in-memory database and requires no packages.

```python
import sqlite3

c = sqlite3.connect(':memory:')

def run(sql, budget):
    calls = 0

    def progress():
        nonlocal calls
        calls += 1
        return int(calls >= budget)

    c.set_progress_handler(progress, 100)
    try:
        return c.execute(sql).fetchall()
    finally:
        c.set_progress_handler(None, 0)

assert run('SELECT 42', 10) == [(42,)]

try:
    run(
        'WITH RECURSIVE n(x) AS (VALUES(1) UNION ALL '
        'SELECT x+1 FROM n WHERE x<1000000) SELECT sum(x) FROM n',
        10,
    )
except sqlite3.OperationalError as e:
    assert e.sqlite_errorcode == sqlite3.SQLITE_INTERRUPT
else:
    raise AssertionError('not interrupted')

assert c.execute('SELECT 7').fetchall() == [(7,)]
c.close()
```

All three checks passed with Python 3.13.5 and SQLite 3.46.1: the short query returned 42, the recursive query was interrupted, and the connection accepted another query afterward.

## What the budget means

SQLite invokes the callback periodically, here approximately every 100 virtual machine instructions. Returning a nonzero value requests interruption. Ten callback invocations are a work budget, not ten seconds or ten rows. The exact work performed varies with SQLite version and query plan. Some versions also invoke callbacks during statement preparation.

The finally block removes the handler even if execution fails. Keep the callback cheap and do not execute SQL on the same connection inside it. This example owns its connection and assumes no other handler is installed; a shared connection would require coordination.

## Practical limitations

This is not a hard wall-clock timeout, memory limit, or SQL sandbox. Lock waits, external functions and other work may not invoke the callback promptly. Fetching all rows can itself use substantial memory. In production, validate positive budgets, use parameterized queries, restrict available SQL and data, and consider separate connections and process-level resource limits. Interrupted writes may affect transaction state; this example intentionally demonstrates only reads.

## Exercises (not separately tested)

- Change the recursive upper bound to 5 and check whether the query finishes under the same budget.
- Count callback invocations for two different query shapes using a generous budget.
- Add a monotonic-clock deadline to the callback and explain why it is still not a guaranteed wall-clock timeout.

Read the [Python progress handler reference](https://docs.python.org/3/library/sqlite3.html#sqlite3.Connection.set_progress_handler) and [SQLite progress callback documentation](https://www.sqlite.org/c3ref/progress_handler.html). For a complementary permission-control example, see [SQLite authorizer]({{ '/guides/sqlite-authorizer-read-only-reports/' | relative_url }}). Practice SQL syntax in the [TechByte playground]({{ '/playground/' | relative_url }}); the callback example requires local Python.
