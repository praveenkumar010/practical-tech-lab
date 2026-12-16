---
title: "SQLite likelihood: Explain selectivity hints without changing query results"
description: "Test a SQLite planner hint on a job queue and learn why measured query plans matter more than guessed probabilities."
category: SQL
layout: default
date: 2026-12-17 02:00:00 +0530
---

A job queue may contain millions of completed jobs and only a few open ones. The optimizer needs to estimate how many rows match each predicate before choosing a plan. SQLite's likelihood(X,Y) lets you supply an estimate: Y is a floating-point constant between zero and one. It returns X unchanged; it is not a filter by itself.

## Runnable example

```python
import sqlite3

c = sqlite3.connect(':memory:')
c.executescript("""
CREATE TABLE jobs(id INTEGER PRIMARY KEY, status TEXT);
INSERT INTO jobs VALUES (1,'open'),(2,'closed'),(3,'open');
""")
a = c.execute("SELECT id FROM jobs WHERE status='open' ORDER BY id").fetchall()
b = c.execute("SELECT id FROM jobs WHERE likelihood(status='open',0.01) ORDER BY id").fetchall()
assert a == b == [(1,), (3,)]
assert c.execute("SELECT likelihood(NULL,0.01), likelihood(7,0.01)").fetchone() == (None,7)
```

Both assertions passed on SQLite 3.46.1. The hint does not change which rows qualify, even though the illustrative estimate is deliberately inaccurate for this tiny dataset. NULL remains NULL. SQLite optimizes the hint away at runtime.

## Decide whether a hint is justified

First measure the real fraction of matching rows. For an empty table, the following diagnostic returns NULL rather than a misleading zero. Then inspect EXPLAIN QUERY PLAN for the original and hinted query, with representative data and indexes. These diagnostic queries are untested extensions:

```sql
SELECT AVG(CASE WHEN status='open' THEN 1.0 ELSE 0.0 END) FROM jobs;
EXPLAIN QUERY PLAN SELECT id FROM jobs WHERE status='open';
EXPLAIN QUERY PLAN SELECT id FROM jobs WHERE likelihood(status='open',0.01);
```

A plan may remain identical, especially without competing indexes. A changed plan is not proof of improved latency. Benchmark representative workloads, including changes in data distribution. Prefer appropriate indexes and current planner statistics (ANALYZE or PRAGMA optimize as appropriate) before introducing manual estimates. Do not use a hint to enforce a business rule or assume it guarantees index use.

## Exercise (untested)

Generate 10,000 synthetic jobs with 100 open jobs. Add an index on status, compare plans before and after collecting statistics, and repeat with a much larger fraction of open jobs. Record whether the hint changes the plan and whether timing improves. Remove the hint if it does not provide a reproducible benefit.

[SQLite core function reference](https://www.sqlite.org/lang_corefunc.html#likelihood) · [SQLite query planner](https://www.sqlite.org/queryplanner.html) · [Practice SQL]({{ '/playground/' | relative_url }})
