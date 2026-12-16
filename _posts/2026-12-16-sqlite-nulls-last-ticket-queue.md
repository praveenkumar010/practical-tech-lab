---
layout: default
title: "SQLite NULLS LAST: Sort tickets with unknown deadlines"
description: "Build a predictable ticket queue that sorts known deadlines first and keeps missing deadlines visible."
category: SQL
date: 2026-12-16 21:45:00 +0530
---

A support dashboard needs to show tickets with the earliest deadlines first. Some tickets have no deadline yet. In SQLite, ascending order normally puts NULL before non-NULL values, which can hide urgent tickets below unscheduled ones.

## Reproduce the queue

Run in a fresh SQLite database:

```sql
CREATE TABLE tickets(id INTEGER PRIMARY KEY, due TEXT);
INSERT INTO tickets VALUES
  (1,NULL),
  (2,'2026-12-20'),
  (3,'2026-12-18'),
  (4,'2026-12-18');

SELECT id FROM tickets
ORDER BY due ASC NULLS LAST, id;
```

Expected IDs, in order: 3, 4, 2, 1.

The explicit NULLS LAST clause moves unknown deadlines to the end without discarding their rows. The unique ID breaks ties so tickets sharing a deadline have a predictable order.

## Compatibility alternative

SQLite introduced NULLS FIRST and NULLS LAST syntax in version 3.30.0. For older versions, try:

```sql
SELECT id FROM tickets
ORDER BY due IS NULL, due, id;
```

The expression due IS NULL evaluates to 0 for known deadlines and 1 for missing deadlines. Both queries returned the expected order in local testing on SQLite 3.46.1; two assertions passed. Older SQLite versions were not tested.

## Limitations

The text dates in this example use a consistent YYYY-MM-DD format, which sorts chronologically. Mixed formats or inconsistent time zones need normalization before sorting. An empty string is not NULL. Decide whether an absent deadline should be deprioritized or flagged for immediate review; sorting is a business policy, not a substitute for an escalation process.

For large queues, inspect EXPLAIN QUERY PLAN and benchmark with realistic data before choosing indexes. The expression-based alternative may have different performance characteristics.

## Exercises (not executed)

- Add a fifth ticket with an earlier deadline and predict its position.
- Sort known deadlines newest first while still keeping unknown deadlines last.
- Add an empty string and explain why it behaves differently from NULL.

Explore more queries in the [Python and SQL playground]({{ '/playground/' | relative_url }}).

Reference: [SQLite SELECT documentation](https://www.sqlite.org/lang_select.html#orderby).
