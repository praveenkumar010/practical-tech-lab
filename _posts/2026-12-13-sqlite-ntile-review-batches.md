---
title: "SQLite NTILE: Split ranked tickets into review batches"
description: "Use a window function to divide prioritized support tickets into nearly equal review batches with deterministic ordering."
category: SQL
layout: default
date: 2026-12-13 19:55:00 +0530
---

A support lead wants three review batches, with the highest-priority tickets in the first batch. Fixed priority thresholds can produce very uneven batch sizes. NTILE divides ordered rows into groups whose sizes differ by at most one.

## Create sample data

Run in a fresh SQLite database (3.25.0 or newer).

```sql
CREATE TABLE tickets (
    id INTEGER PRIMARY KEY,
    priority INTEGER NOT NULL
);
INSERT INTO tickets VALUES
    (1,90),(2,90),(3,80),(4,70),
    (5,60),(6,50),(7,40);
```

## Assign batches

```sql
SELECT id, priority,
       NTILE(3) OVER (ORDER BY priority DESC, id) AS batch
FROM tickets
ORDER BY batch, id;
```

Expected output:

| id | priority | batch |
|---:|---:|---:|
| 1 | 90 | 1 |
| 2 | 90 | 1 |
| 3 | 80 | 1 |
| 4 | 70 | 2 |
| 5 | 60 | 2 |
| 6 | 50 | 3 |
| 7 | 40 | 3 |

Seven rows divided into three groups produce sizes 3, 2 and 2. SQLite places larger groups first. The unique id breaks priority ties, making the assignment deterministic for this dataset. The outer ORDER BY controls display order separately.

## Adapt the pattern

If tickets belong to different teams, add PARTITION BY team inside OVER before ORDER BY to calculate batches independently for each team. This requires a team column in your real schema.

NTILE assigns rows, not distinct priority values. Equal priorities can land in different batches. It also balances ticket counts, not estimated effort. When fewer rows exist than requested batches, some batch numbers will not appear.

Batch assignments can change when new tickets arrive. For a stable work allocation, persist the results from a defined snapshot rather than recalculating on every page refresh.

## Exercises

1. Change NTILE(3) to NTILE(2) and predict the group sizes.
2. Insert another ticket with priority 90 and inspect the tie ordering.
3. Add an estimated_minutes column and explain why equal row counts may not mean equal workloads.

The sample setup and query were executed against SQLite 3.46.1 and all seven expected rows matched. The adaptation and exercises are not separately tested.

Reference: [SQLite window functions](https://www.sqlite.org/windowfunctions.html).

Try the [SQL playground]({{ '/playground/' | relative_url }}).
