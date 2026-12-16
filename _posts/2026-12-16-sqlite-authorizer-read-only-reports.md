---
title: "SQLite authorizer: Restrict a report connection to simple reads"
description: "Use Python sqlite3 authorizer callbacks to deny unexpected SQL operations in a reporting example."
category: SQL
layout: default
date: 2026-12-16 20:00:00 +0530
---

A reporting feature should not accidentally delete records. SQLite provides an authorizer callback that can reject operations when statements are prepared. This example demonstrates a deliberately narrow policy, not a complete sandbox for hostile SQL.

## Create a restricted connection

Run with Python 3 and its built-in sqlite3 module. Set up the synthetic database before installing the policy.

```python
import sqlite3

c = sqlite3.connect(':memory:')
c.execute('create table tickets(id integer)')
c.execute('insert into tickets values (1)')
c.set_authorizer(
    lambda action, *args: sqlite3.SQLITE_OK
    if action in (sqlite3.SQLITE_SELECT, sqlite3.SQLITE_READ)
    else sqlite3.SQLITE_DENY
)
assert c.execute('select id from tickets').fetchall() == [(1,)]

try:
    c.execute('delete from tickets')
    raise AssertionError('allowed')
except sqlite3.DatabaseError:
    pass

assert c.execute('select id from tickets').fetchall() == [(1,)]
```

The three checks passed locally with SQLite 3.46.1: the read succeeded, the delete raised a database error, and the original row remained. Close the connection when finished.

## Understand the policy

The callback receives an operation code and additional context including object names, database name and the innermost trigger or view name where applicable. Returning SQLITE_DENY rejects the statement. The example allows SELECT and READ actions and denies everything else, including many useful operations such as SQL function calls. A SELECT containing COUNT may therefore fail under this policy.

For real reporting, use a separate read-only database connection where possible, parameterized queries, explicit table and column permissions, and resource limits. This callback alone does not protect against expensive reads, sensitive data disclosure, or unrestricted Python code that can remove the callback. Do not expose arbitrary SQL to untrusted users on the strength of this example.

## Exercises (not separately tested)

- Try an UPDATE and confirm that the database rejects it.
- Try SELECT COUNT(*) and observe the effect of the narrow allowlist.
- Create a second synthetic table and extend the policy to deny reads of that table by inspecting the callback's first object-name argument.

See the [Python authorizer reference](https://docs.python.org/3/library/sqlite3.html#sqlite3.Connection.set_authorizer) and [SQLite authorization documentation](https://www.sqlite.org/c3ref/set_authorizer.html). Practice ordinary SQL in the [TechByte playground]({{ '/playground/' | relative_url }}); the Python callback example requires a Python sqlite3 environment.
