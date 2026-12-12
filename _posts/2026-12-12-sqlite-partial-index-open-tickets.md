---
title: "SQLite partial indexes: Find open support tickets efficiently"
description: "Build a filtered index and inspect the query plan for an open-ticket queue."
category: SQL
layout: default
date: 2026-12-12 18:55:00 +0530
---

A support queue often reads open tickets much more frequently than closed tickets. A partial index stores entries only for rows satisfying a predicate. Unlike an ordinary index on every ticket, it can remain small when most tickets are closed.

## Build a reproducible example

Run the following in a fresh SQLite database, or in the [SQL playground]({{ '/playground/' | relative_url }}).

```sql
CREATE TABLE tickets(
    id INTEGER PRIMARY KEY,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
);
INSERT INTO tickets VALUES
    (1,'open','2026-12-01'),
    (2,'closed','2026-12-02'),
    (3,'open','2026-12-03');

CREATE INDEX open_tickets ON tickets(created_at)
WHERE status='open';

SELECT id FROM tickets
WHERE status='open'
ORDER BY created_at;

EXPLAIN QUERY PLAN
SELECT id FROM tickets
WHERE status='open'
ORDER BY created_at;
```

The query returns IDs 1 and 3 in that order. In a local SQLite test the plan reported `SCAN tickets USING COVERING INDEX open_tickets`. The word SCAN here means traversing the selected index, not necessarily scanning every row in the table. The index contains only open tickets and is ordered by creation date.

## Understand the trade-off

SQLite can use a partial index when it can establish that the query predicate implies the index predicate. Keep the query condition aligned with the index definition; do not assume that every logically equivalent expression will be recognized by the planner. A query for closed tickets cannot use this index to retrieve all its matching rows.

When a ticket changes status, SQLite maintains the index automatically. There is still write and storage overhead. The tiny sample demonstrates behavior, not a measured speed improvement. Query plans can vary by version, statistics and data distribution. ISO-formatted dates sort chronologically here; inconsistent text date formats may not.

## Exercise

Update ticket 1 to closed and rerun the query. Predict which ID remains. Then compare the query plan before and after dropping the index in your disposable database. Populate a larger synthetic dataset with mostly closed tickets and measure repeated queries before deciding whether the index is worthwhile.

Reference: [SQLite partial indexes](https://www.sqlite.org/partialindex.html).
