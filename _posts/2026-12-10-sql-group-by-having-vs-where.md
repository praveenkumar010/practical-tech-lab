---
title: "SQL GROUP BY and HAVING vs WHERE: Build a Sales Summary"
date: 2026-12-10 00:00:00 +0530
category: SQL
description: "Learn when to use WHERE and HAVING in SQL with a tested SQLite sales report, aggregate functions and practical exercises."
layout: default
---

You need a report of product categories that generated at least 200 units of revenue. Filtering individual sales is not the same as filtering category totals. This small SQLite exercise shows the difference.

## 1. Create a sample table

Run this in a fresh SQLite database. Amounts are whole currency units to keep the example simple.

```sql
CREATE TABLE sales (
    id INTEGER PRIMARY KEY,
    category TEXT,
    amount INTEGER
);

INSERT INTO sales VALUES
    (1, 'Books', 120),
    (2, 'Books', 80),
    (3, 'Tools', 300),
    (4, 'Tools', 50),
    (5, 'Food', 90);
```

## 2. Filter groups using HAVING

```sql
SELECT category, COUNT(*) AS sales_count,
       SUM(amount) AS total
FROM sales
GROUP BY category
HAVING SUM(amount) >= 200
ORDER BY total DESC;
```

Expected result:

| category | sales_count | total |
| --- | ---: | ---: |
| Tools | 2 | 350 |
| Books | 2 | 200 |

GROUP BY combines rows with the same category. SUM calculates the total within each group, and HAVING removes groups whose total is below 200. The Food group is excluded.

## 3. Combine WHERE and HAVING

Suppose the business only wants to count individual sales worth at least 100, then keep categories with a qualifying total of at least 200.

```sql
SELECT category, COUNT(*) AS sales_count,
       SUM(amount) AS total
FROM sales
WHERE amount >= 100
GROUP BY category
HAVING SUM(amount) >= 200
ORDER BY total DESC;
```

Expected result:

| category | sales_count | total |
| --- | ---: | ---: |
| Tools | 1 | 300 |

The Books sale worth 80 is removed before grouping. Books now totals 120, so HAVING excludes it. Tools loses its sale worth 50 but still qualifies with 300.

Think of the query in this conceptual order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY. Database engines may optimize the physical execution differently.

## 4. Common mistakes

- Putting SUM(amount) in WHERE at the same query level: use HAVING for that aggregate condition.
- Filtering small transactions when the requirement is to include all transactions in the total.
- Selecting unrelated, nonaggregated columns without grouping them. SQLite permits some such queries, but their results can be ambiguous and other databases may reject them.

## Limitations

COUNT(*) counts rows, not necessarily unique customers. SUM ignores NULL amounts and returns NULL if a group has no non-NULL amounts. Real financial systems need a deliberate currency representation, such as integer minor units, and a policy for refunds and missing values. Categories with no sales require a separate category table and a suitable join.

## Practice exercises

1. Return categories with at least two sales.
2. Calculate the average sale amount per category.
3. Add a negative refund to Tools and compare the two reports.
4. Extend the report to include categories with zero sales using the [customer order LEFT JOIN guide]({{ '/guides/sql-left-join-customer-order-summary/' | relative_url }}).

Testing: both main report queries were executed against the sample data in Python's in-memory SQLite database, and their result rows matched the tables above. The exercises were not executed.

## References

- [SQLite SELECT documentation](https://www.sqlite.org/lang_select.html)
- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
