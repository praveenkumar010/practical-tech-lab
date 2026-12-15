---
title: "SQLite total_changes: Measure attempted inventory updates"
description: "Measure connection-local row changes and understand why rollback does not reset the counter."
category: SQL
layout: default
date: 2026-12-15 14:00:00 +0530
---

An import worker needs to measure how many rows its update affected. SQLite exposes a cumulative connection-local counter, so capture a baseline before the operation.

## Runnable Python and SQLite example

```python
import sqlite3

c = sqlite3.connect(":memory:")
c.execute("create table stock(id integer primary key, qty integer)")
c.executemany("insert into stock values (?,?)", [(1,2),(2,0),(3,4)])
before = c.total_changes
c.execute("update stock set qty=qty+1 where qty>0")
assert c.total_changes - before == 2
c.rollback()
assert c.total_changes - before == 2
c.close()
```

Both assertions passed with SQLite 3.46.1.

## Why the counter stays at two

The baseline excludes the three earlier inserts. The update touches two positive-quantity rows. Rolling back undoes the database changes but does not subtract them from the cumulative counter. In this example the initial inserts also belong to the rolled-back transaction.

The SQL function total_changes() exposes the same connection-level concept. Use a dedicated connection or prevent other operations from interleaving when measuring a batch.

## Limitations

This is not a count of committed records or distinct business entities. Trigger and foreign-key actions can contribute; changes on other connections do not. REPLACE conflict-resolution deletions are not counted. For a durable import audit, record the intended metrics in a transaction and verify that the transaction commits successfully.

Exercise (untested): commit the initial inserts before taking the baseline, repeat the update and rollback, then query the stock table to confirm the original quantities remain.

[SQLite documentation](https://www.sqlite.org/c3ref/total_changes.html) · [Practice SQL]({{ '/playground/' | relative_url }})
