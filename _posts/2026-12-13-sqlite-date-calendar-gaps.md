---
layout: default
title: "SQLite date calendar: Fill missing days in a sales report"
description: "Generate a date series and retain days without orders using a left join."
category: SQL
date: 2026-12-13 04:00:00 +0530
---

A daily sales chart should show quiet days rather than skip them. Grouping orders alone cannot produce a row for a date with no orders. Build a calendar first, then join the transactions.

## Create a small dataset

Run in a fresh SQLite database.

```sql
CREATE TABLE orders(day TEXT, amount INTEGER);
INSERT INTO orders VALUES
  ('2026-12-01',10),('2026-12-03',20);

WITH RECURSIVE days(day) AS (
  SELECT '2026-12-01'
  UNION ALL
  SELECT date(day,'+1 day')
  FROM days WHERE day < '2026-12-03'
)
SELECT days.day, COALESCE(SUM(orders.amount),0)
FROM days
LEFT JOIN orders ON orders.day=days.day
GROUP BY days.day
ORDER BY days.day;
```

Expected result:

| Day | Total |
|---|---:|
| 2026-12-01 | 10 |
| 2026-12-02 | 0 |
| 2026-12-03 | 20 |

The recursive query starts at December 1 and advances one day until December 3. LEFT JOIN preserves every calendar row. SUM returns NULL when no amounts exist, and COALESCE converts that to zero for this report.

## Production considerations

Use validated ISO dates and bound parameters rather than interpolating user input. Reject reversed date ranges and cap the number of days. If timestamps are stored instead of dates, define the reporting timezone before grouping. A zero here means no recorded sales, not proof that ingestion succeeded. If amounts can be NULL, track missing amounts separately. Indexing orders(day) may help larger datasets; inspect the query plan rather than assuming a speedup.

## Exercises

- Add a second order on December 3 and predict the new total.
- Include a count of orders using COUNT(orders.day), not COUNT(*).
- Extend the report to seven days and compare against a chart built without the calendar.

The core query was tested in SQLite; production adaptations and exercises are untested.

References: [SQLite WITH](https://www.sqlite.org/lang_with.html) and [date functions](https://www.sqlite.org/lang_datefunc.html). Return to the [tutorial library]({{ '/' | relative_url }}).
