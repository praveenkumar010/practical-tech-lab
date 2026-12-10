---
layout: default
title: "SQL Running Totals: Track Cumulative Readings per Device"
description: "Use SUM OVER, PARTITION BY and an explicit ROWS frame to calculate independent running totals in SQLite."
category: SQL
date: 2026-12-10 18:00:00 +0530
---

A running total answers how much has accumulated up to each event without collapsing individual rows. Imagine devices reporting incremental units consumed, rather than cumulative meter readings. We can track each device independently.

## Create a small dataset

Run in SQLite 3.25 or newer using a fresh database:

```sql
CREATE TABLE events (
    id INTEGER PRIMARY KEY,
    device TEXT,
    reading INTEGER
);
INSERT INTO events VALUES
    (1, 'a', 10), (2, 'b', 20),
    (3, 'a', 15), (4, 'b', 30),
    (5, 'a', 12);
```

## Calculate the running total

```sql
SELECT id, device, reading,
       SUM(reading) OVER (
           PARTITION BY device
           ORDER BY id
           ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS running_total
FROM events
ORDER BY id;
```

Expected output:

| id | device | reading | running_total |
|---:|:---|---:|---:|
| 1 | a | 10 | 10 |
| 2 | b | 20 | 20 |
| 3 | a | 15 | 25 |
| 4 | b | 30 | 50 |
| 5 | a | 12 | 37 |

The setup and query were executed using Python's SQLite module, and all five result rows matched the expected output.

## Why each clause matters

- SUM with OVER preserves individual events, unlike a grouped aggregate.
- PARTITION BY device resets the accumulation for each device.
- ORDER BY id inside OVER defines the accumulation order.
- The ROWS frame includes every preceding row in that partition and the current row.
- The final ORDER BY controls display order independently.

For device a, event 3 adds 15 to its previous total of 10. Device b's 20 is not included.

## Avoid common mistakes

An implicit frame may include tied ordering values together. Use an explicit ROWS frame and a deterministic ordering key. In production, if events have timestamps, consider ordering by timestamp and a unique event ID rather than assuming IDs represent chronological order.

Filtering rows with WHERE before the window calculation changes the accumulated history. If you need a report showing only recent events but totals covering all events, calculate the window in a subquery first and filter the outer query.

SUM ignores NULL readings; a frame containing only NULL values returns NULL. Decide whether missing readings should be treated as zero or flagged as missing. Do not sum cumulative meter snapshots: calculate increments first, accounting for resets.

## Practice exercises

These extensions are not separately tested:

1. Remove PARTITION BY and predict the five global totals before running the query.
2. Insert event 6 for device b with reading 5. Verify that its total becomes 55.
3. Use a subquery to display only events with id greater than 3 while preserving their full-history totals.
4. Replace the frame with ROWS BETWEEN 1 PRECEDING AND CURRENT ROW to calculate a two-event rolling sum.

## Further reading

- [SQLite window function documentation](https://www.sqlite.org/windowfunctions.html)
- [Compare consecutive readings using SQL LAG]({{ '/guides/sql-lag-compare-previous-row/' | relative_url }})
