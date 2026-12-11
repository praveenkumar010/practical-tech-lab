---
title: "SQLite composite indexes: Inspect a job queue query plan"
description: "Use a composite index and EXPLAIN QUERY PLAN to inspect a filtered, ordered job lookup."
category: SQL
layout: default
date: 2026-12-11 19:50:00 +0530
---

A worker needs the oldest two ready jobs. Filtering by state and sorting by creation time can become expensive as the table grows. A composite index can support both operations.

## Build a reproducible example

Run the following in Python 3 using its bundled SQLite module.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE jobs(
    id INTEGER PRIMARY KEY,
    state TEXT,
    created INTEGER
);
CREATE INDEX jobs_state_created
ON jobs(state, created, id);
INSERT INTO jobs VALUES
    (1, 'ready', 20),
    (2, 'done', 10),
    (3, 'ready', 10),
    (4, 'ready', 10);
""")
query = """SELECT id FROM jobs
WHERE state=? ORDER BY created,id LIMIT 2"""
assert db.execute(query, ("ready",)).fetchall() == [(3,), (4,)]
print(db.execute("EXPLAIN QUERY PLAN " + query,
                 ("ready",)).fetchall())
db.close()
```

The expected job IDs are 3 and 4. The ID breaks ties between equal creation times. The local test reported a search using the covering index jobs_state_created with state equality. Exact plan text can vary by SQLite version.

## Why column order matters

The index groups rows by state first, then creation time, then ID. Once SQLite finds the ready range, it can traverse entries in the requested order. A covering index contains the values required by this query, so the engine need not fetch additional table columns for the result.

A query across all states ordered only by creation time has different requirements. Do not assume this index optimizes every query. The planner can choose another strategy based on statistics and costs.

## Measure before adding indexes

Indexes consume storage and must be maintained on writes. Compare plans and timings with representative data, not just four rows. In SQLite, INTEGER PRIMARY KEY aliases the rowid in ordinary rowid tables, so the explicit ID in this example may be redundant; compare an index on just state and created.

This query only selects jobs; it does not claim them. Concurrent workers need a separate transactional claiming strategy to prevent duplicate processing.

## Exercises

- Drop the index and inspect the query plan again.
- Insert thousands of synthetic jobs and compare timings.
- Add a payload column to the SELECT and inspect whether the plan remains covering.

The query result and indexed plan were tested locally; exercises were not tested.

Reference: [SQLite query planner](https://www.sqlite.org/queryplanner.html).

Related: [SQLite UPSERT tutorial]({{ '/guides/sqlite-upsert-stock-increments/' | relative_url }}).
