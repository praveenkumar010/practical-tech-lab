---
title: "SQL CASE WHEN: Build a regional order dashboard"
description: "Use conditional aggregation to count paid orders, sum revenue and expose missing statuses without losing regions."
category: SQL
layout: default
date: 2026-12-31 07:00:00 +0530
---

A sales dashboard needs one row per region, showing total orders, paid orders, paid revenue and records with missing statuses. Filtering the entire query to paid orders would hide regions that have only pending orders. Instead, put the condition inside each aggregate.

## Create a reproducible dataset

Run this in a fresh SQLite database. Amounts are integer currency units for this exercise.

```sql
CREATE TABLE orders(region TEXT,status TEXT,amount INTEGER);
INSERT INTO orders VALUES
 ('North','paid',120),
 ('North','pending',80),
 ('North',NULL,40),
 ('South','pending',50);
```

## Build the dashboard

```sql
SELECT region, COUNT(*) AS total_orders,
 SUM(CASE WHEN status='paid' THEN 1 ELSE 0 END) AS paid_orders,
 SUM(CASE WHEN status='paid' THEN amount ELSE 0 END) AS paid_revenue,
 SUM(CASE WHEN status IS NULL THEN 1 ELSE 0 END) AS missing_status
FROM orders
GROUP BY region
ORDER BY region;
```

| Region | Total | Paid | Paid revenue | Missing status |
| --- | ---: | ---: | ---: | ---: |
| North | 3 | 1 | 120 | 1 |
| South | 1 | 0 | 0 | 0 |

GROUP BY defines the reporting grain. CASE produces a value for each input row before SUM combines those values. North contributes 120 + 0 + 0 to paid revenue. South remains visible because no WHERE clause removes its pending order. A missing status is not a paid status; count it separately so that data quality problems remain visible.

## Avoid the COUNT trap

```sql
SELECT COUNT(CASE WHEN status='paid' THEN 1 END) AS correct,
 COUNT(CASE WHEN status='paid' THEN 1 ELSE 0 END) AS incorrect
FROM orders;
```

The result is 1 and 4. COUNT(expression) counts non-NULL values, including zero. Without ELSE, unmatched rows return NULL and are excluded. SUM of a zero-or-one expression is another useful counting pattern.

## Verify the result

The two dashboard rows and the COUNT comparison were checked using SQLite 3.46.1 in an in-memory database. All three assertions passed. Compare your output with the table above before adapting the query.

## Limitations

A region with no orders at all is absent; start from a region dimension and LEFT JOIN orders if those regions must appear, counting a non-null order identifier rather than COUNT(*). Missing paid amounts need an explicit data-quality policy rather than silently assuming zero. In production, store money in integer minor units or an appropriate exact decimal type. A one-to-many join can multiply orders before aggregation, so establish the intended grain first. This example does not claim a performance advantage over other query forms; inspect execution plans on representative data.

## Practice exercises

1. Add a pending-order count. Expected counts: North 1, South 1.
2. Insert a paid South order worth 70. Predict South's new total and revenue before running the dashboard.
3. Add a cancelled status and decide whether it belongs in the denominator of a paid-order rate.
4. Design a separate region table with an East region and no orders. Adapt the query to show East with zero orders without counting the synthetic LEFT JOIN row.

## Further reading

- [SQLite CASE expressions](https://www.sqlite.org/lang_expr.html#the_case_expression)
- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [Practice SQL in TechByte's playground]({{ '/playground.html' | relative_url }})
