---
title: "SQLite RETURNING: Claim a queued job with a conditional update"
description: "Use a conditional SQLite UPDATE with RETURNING to distinguish a successful job claim from an already claimed row."
category: SQL
layout: default
date: 2026-12-12 10:00:00 +0530
---

A worker should not claim a job that another worker already changed to running. Reading a row and later updating it unconditionally leaves a race. Instead, put the expected state in the UPDATE predicate and use RETURNING to learn whether the update actually matched.

## Reproduce the state transition

This example uses Python's sqlite3 module and SQLite 3.35 or later.

```python
import sqlite3

c = sqlite3.connect(":memory:")
c.executescript("""
create table jobs(id integer primary key, state text);
insert into jobs values(1, 'queued'), (2, 'done');
""")
sql = """update jobs set state=?
where id=? and state=? returning id,state"""
with c:
    first = c.execute(sql, ("running", 1, "queued")).fetchall()
    second = c.execute(sql, ("running", 1, "queued")).fetchall()
    assert first == [(1, "running")]
    assert second == []
c.close()
```

The two assertions passed locally using SQLite 3.46.1. The first update returns the changed row; the second returns an empty list because the state no longer matches. Bound parameters keep data separate from SQL syntax.

## What this guarantees

The conditional update checks and changes the row in one statement. SQLite serializes writes; competing workers cannot both successfully change the same queued row to running without another state transition. A worker must still wait for a successful commit before treating the claim as durable. The with block commits on normal exit and rolls back on exceptions under the default Python sqlite3 transaction behavior.

This example uses one connection and does not test concurrent workers. In a real file-backed database, handle lock contention, use short transactions, and define a recovery policy for workers that crash after claiming a job. RETURNING is not a guarantee of exactly-once external side effects.

## Exercises

- Try claiming job 2 and confirm that no row is returned.
- Add a worker identifier to the table and return it alongside the job ID.
- Use two independent connections to a temporary database and test contention and recovery.

Exercises are untested. Reference: [SQLite RETURNING documentation](https://sqlite.org/lang_returning.html) and [SQLite isolation](https://sqlite.org/isolation.html).

[Explore more practical guides]({{ '/' | relative_url }}#guides).
