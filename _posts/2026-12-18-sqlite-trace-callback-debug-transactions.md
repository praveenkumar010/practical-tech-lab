---
title: "SQLite trace callback: Debug unexpected transactions in Python"
description: "Inspect executed SQL in a synthetic job queue, identify implicit transactions and remove tracing safely."
category: SQL
layout: default
date: 2026-12-18 04:00:00 +0530
---

When a Python application updates a database, the SQL you write is not always the only SQL SQLite executes. Transaction management can introduce additional statements. A trace callback helps you investigate this behavior in a disposable development database without changing every query call.

## Reproduce a job status update

Use Python 3.11 or newer. Save this example as trace_jobs.py and run it with Python. It uses the standard library and synthetic data only.

```python
import sqlite3

c = sqlite3.connect(':memory:')
c.execute('CREATE TABLE jobs(id INTEGER PRIMARY KEY, status TEXT)')
c.execute('INSERT INTO jobs VALUES(1, ?)', ('queued',))
c.commit()

seen = []
c.set_trace_callback(seen.append)
try:
    with c:
        c.execute('UPDATE jobs SET status=? WHERE id=?', ('done', 1))
finally:
    c.set_trace_callback(None)

assert any(s.startswith('UPDATE jobs') for s in seen)
assert any(s == 'COMMIT' for s in seen)
n = len(seen)
assert c.execute('SELECT status FROM jobs').fetchone() == ('done',)
assert len(seen) == n
print(seen)
c.close()
```

Observed output with Python 3.13.5 and SQLite 3.46.1:

```text
['BEGIN ', "UPDATE jobs SET status='done' WHERE id=1", 'COMMIT']
```

All four assertions passed in that environment. The update was traced, a commit was observed, the stored value changed, and subsequent SQL was not collected after tracing was disabled.

## Interpret the output

The initial commit isolates setup from the operation being investigated. Under the tested default legacy transaction behavior, the update opens a transaction and the connection context manager commits it on successful exit. The trace shows those statements as well as the update. Different autocommit settings or Python versions can change the transaction sequence; do not treat this exact output as a universal contract.

The callback receives SQL text, not a timing measurement or a result set. The finally block removes it even if the update raises an exception. The example owns its connection; installing a callback on a shared connection can replace an existing callback.

## Protect sensitive information

Notice that the trace contains the bound value even though the original query used placeholders. Parameter binding remains important for SQL injection prevention, but it does not make trace output safe to publish. Do not enable raw SQL tracing on production connections containing passwords, tokens, personal data or confidential business records. Use synthetic fixtures instead. Avoid collecting unbounded traces: the list in this example grows with every statement. Callback exceptions are not normally propagated to the caller, so tracing should never enforce business rules.

## Exercises (not separately tested)

- Add a second update inside the context manager and inspect whether it shares the transaction.
- Raise an exception inside the context manager and inspect the rollback trace and stored status.
- Replace the list with a bounded collections.deque and explain which statements might be lost.

See the [Python trace callback documentation](https://docs.python.org/3/library/sqlite3.html#sqlite3.Connection.set_trace_callback) and [transaction control reference](https://docs.python.org/3/library/sqlite3.html#transaction-control). For controlling query work rather than observing statements, read [SQLite progress handler]({{ '/guides/sqlite-progress-handler-query-budget/' | relative_url }}). Explore more examples in the [TechByte library]({{ '/library/' | relative_url }}).
