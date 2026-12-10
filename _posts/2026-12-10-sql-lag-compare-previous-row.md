---
title: "SQL LAG: Compare Each Reading with the Previous Row"
description: "Use SQLite LAG and PARTITION BY to calculate changes between consecutive sensor readings without a self join."
category: SQL
layout: default
date: 2026-12-10 14:55:00 +0530
---

Imagine a monitoring dashboard that receives readings from several sensors. You want to know how much each reading changed since the previous reading from the **same sensor**. A normal GROUP BY would collapse the rows; a window function preserves them.

## 1. Create a small practice database

Run this in a fresh SQLite database (SQLite 3.25 or later).

```sql
CREATE TABLE readings (
    id INTEGER PRIMARY KEY,
    sensor TEXT NOT NULL,
    value INTEGER NOT NULL
);

INSERT INTO readings VALUES
    (1, 'A', 10),
    (2, 'A', 15),
    (3, 'B', 20),
    (4, 'A', 12),
    (5, 'B', 25);
```

The IDs represent arrival order in this exercise, not actual measurement timestamps.

## 2. Calculate the change

```sql
SELECT id, sensor, value,
       LAG(value) OVER (
           PARTITION BY sensor ORDER BY id
       ) AS previous,
       value - LAG(value) OVER (
           PARTITION BY sensor ORDER BY id
       ) AS change
FROM readings
ORDER BY sensor, id;
```

Expected output:

| id | sensor | value | previous | change |
| --- | --- | --- | --- | --- |
| 1 | A | 10 | NULL | NULL |
| 2 | A | 15 | 10 | 5 |
| 4 | A | 12 | 15 | -3 |
| 3 | B | 20 | NULL | NULL |
| 5 | B | 25 | 20 | 5 |

The setup and query were executed against an in-memory Python SQLite database, and all five result rows matched this table.

## 3. Understand the three moving parts

- LAG(value) reads the value from the preceding row in the window.
- PARTITION BY sensor keeps the history of A separate from B.
- ORDER BY id defines what preceding means. The outer ORDER BY only controls display order.

For sensor A, reading 4 follows reading 2 even though reading 3 exists: reading 3 belongs to B. The first reading of each sensor has no predecessor, so both previous and change are NULL. Do not replace that NULL with zero unless your reporting rules explicitly define a baseline.

## 4. Turn this into a monitoring exercise

Try wrapping the query in a common table expression named changes, then selecting from changes with WHERE change < 0. The expected result is reading 4, whose value fell by 3. Filtering in the outer query preserves the original history used by LAG. This extension is an exercise, not an executed test.

Next, insert a new reading for B with ID 6 and value 22. Predict its change before running the query again.

## 5. Production limitations

Arrival order is not always measurement order. For real timestamped data, order by measurement timestamp and a unique ID to resolve ties. Missing readings can make two consecutive rows represent very different time intervals: this query calculates a difference, not a rate per minute. If you need rates, store timestamps and calculate elapsed time separately. Filtering out older rows before applying LAG can also remove a necessary predecessor.

## Further reading

- [SQLite window function documentation](https://www.sqlite.org/windowfunctions.html)
- [Find the top rows per group with SQL window functions]({{ '/guides/sql-window-functions-top-per-group/' | relative_url }})
- [Build a SQL conditional aggregation dashboard]({{ '/guides/sql-conditional-aggregation/' | relative_url }})
