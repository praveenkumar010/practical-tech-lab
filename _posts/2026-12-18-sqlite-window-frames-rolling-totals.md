---
title: "SQLite window frames: Calculate rolling totals without collapsing rows"
description: "Build a three-transaction rolling sales total and distinguish row-based frames from peer-based cumulative totals."
category: SQL
layout: default
date: 2026-12-18 10:00:00 +0530
---

A sales dashboard may need a total for the latest three transactions alongside each individual transaction. GROUP BY would collapse records; a window aggregate keeps each record visible.

## Create a reproducible dataset

Use a fresh SQLite database with SQLite 3.25 or newer. Amounts are integer cents to avoid floating-point rounding in this small example.

```sql
CREATE TABLE sales(id INTEGER PRIMARY KEY, day TEXT, cents INTEGER);
INSERT INTO sales VALUES
    (1,'2026-12-01',100),
    (2,'2026-12-01',200),
    (3,'2026-12-03',400),
    (4,'2026-12-04',800);
```

## Calculate the latest three transactions

```sql
SELECT id, SUM(cents) OVER (
    ORDER BY day, id
    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
) AS rolling_cents
FROM sales
ORDER BY day, id;
```

| id | rolling_cents |
| --- | --- |
| 1 | 100 |
| 2 | 300 |
| 3 | 700 |
| 4 | 1400 |

The frame contains the current record and up to two earlier records. At record 4, record 1 drops out: 200 + 400 + 800 = 1400. The unique id breaks ties between transactions on the same date. The outer ORDER BY controls display order independently of the window ordering.

## Avoid an implicit frame surprise

```sql
SELECT SUM(cents) OVER (ORDER BY day)
FROM sales
ORDER BY day, id;
```

This returns 300, 300, 700 and 1500. SQLite's default ordered aggregate frame includes all peers of the current row, so both transactions on December 1 receive the same cumulative total. It is not a three-transaction moving total.

Both result sets were checked with assertions using Python 3.13.5 and SQLite 3.46.1.

## Choose the business definition first

Three transactions are not three calendar days. The missing December 2 does not create an empty row. For a daily report, aggregate to one row per date and decide whether missing dates represent zero sales or missing data before applying a frame. For multiple stores, use PARTITION BY store_id after adding a store column so the totals reset independently.

If a report displays only recent transactions, calculate the window in a subquery before filtering its output; otherwise earlier transactions may be removed before the window is evaluated. This extension has not been tested here. The example assumes non-null valid dates and amounts; large integer sums can overflow SQLite's integer range. No performance benchmark is claimed.

## Exercises (not separately tested)

- Change the frame to one preceding row and predict the four totals before executing.
- Insert a fifth transaction on December 4 and explain why id is needed as a tie-breaker.
- Add a store column and compare totals with and without partitioning.

Read the [SQLite window function reference](https://www.sqlite.org/windowfunctions.html) for frame boundaries and peer semantics. For more practical examples, visit the [TechByte library]({{ '/library/' | relative_url }}).
