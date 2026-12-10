---
title: "SQL Conditional Aggregation: Build a Ticket Status Dashboard"
description: "Use CASE, COUNT and SUM to calculate several support ticket metrics per team in a single SQLite query."
category: SQL
layout: default
date: 2026-12-10 11:59:00 +0530
---

A support dashboard needs total, open, closed and unknown ticket counts for each team. Instead of filtering the table separately for every metric, use conditional aggregation. This exercise runs in a fresh SQLite database.

## 1. Create a small dataset

```sql
CREATE TABLE tickets(team TEXT, status TEXT);
INSERT INTO tickets VALUES
    ('API','open'),
    ('API','closed'),
    ('API','closed'),
    ('UI','open'),
    ('UI',NULL);
```

The NULL represents a missing status, not a closed ticket.

## 2. Calculate the dashboard

```sql
SELECT team,
       COUNT(*) AS total,
       COUNT(CASE WHEN status='open' THEN 1 END) AS open_count,
       SUM(CASE WHEN status='closed' THEN 1 ELSE 0 END) AS closed_count,
       SUM(CASE WHEN status IS NULL THEN 1 ELSE 0 END) AS unknown_count
FROM tickets
GROUP BY team
ORDER BY team;
```

| team | total | open_count | closed_count | unknown_count |
| --- | ---: | ---: | ---: | ---: |
| API | 3 | 1 | 2 | 0 |
| UI | 2 | 1 | 0 | 1 |

GROUP BY creates one group per team. Inside each group, COUNT(*) counts every row. The first CASE returns 1 for open tickets and NULL otherwise; COUNT(expression) ignores NULL. The second CASE returns 1 for closed tickets and 0 otherwise, so SUM adds up the matches. The final expression explicitly detects missing statuses.

For the UI team, the closed expression produces 0 and 0, while the unknown expression produces 0 and 1. The resulting totals are zero and one.

## 3. Avoid two common mistakes

- COUNT(CASE WHEN status='open' THEN 1 ELSE 0 END) counts every row, because zero is not NULL. Omit ELSE or use SUM with ELSE 0.
- WHERE status='open' would remove closed and missing-status tickets before aggregation, changing the denominator. Use CASE when you need different conditions for different metrics.

For a refresher on filtering groups, see the [GROUP BY and HAVING guide]({{ '/guides/sql-group-by-having-vs-where/' | relative_url }}).

## 4. Verify a team with no open tickets

```sql
INSERT INTO tickets VALUES ('Ops','closed');
```

Run the dashboard query again. Ops should appear with total 1, open count 0, closed count 1 and unknown count 0. A team with no ticket rows at all will not appear; use a separate teams table and LEFT JOIN if that is required.

## Limitations

The example assumes one row per ticket. Duplicate records inflate counts. Unexpected non-NULL statuses are not covered by the three status metrics, so their sum may differ from total. Production schemas should define valid statuses and stable ticket identifiers. This query summarizes current state, not historical resolution times. A single query is convenient but does not guarantee a particular physical execution plan or performance improvement.

## Practice exercises

1. Add a pending ticket and create a pending_count column.
2. Add a percentage of closed tickets using floating-point division and NULLIF to protect against zero denominators.
3. Add an unexpected status and design a metric that catches it.
4. Create a teams table and include teams with no tickets; count a non-NULL ticket identifier rather than COUNT(*) after the join.

The setup and dashboard query were executed using Python's in-memory SQLite database. Two assertions passed: the original complete result and the additional Ops row. Exercises and other database engines were not tested.

## References

- [SQLite CASE expressions](https://www.sqlite.org/lang_expr.html#the_case_expression)
- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
