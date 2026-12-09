---
title: "SQL LEFT JOIN vs INNER JOIN: Find Customers Without Orders"
date: 2026-12-09 20:58:00 +0530
category: SQL
description: "Practice SQL joins in SQLite with a customer order report, zero-order customers, COUNT, COALESCE and a common filtering mistake."
layout: default
---

A customer report should include people who have never placed an order. An INNER JOIN silently excludes those customers. A LEFT JOIN keeps them, but counting and filtering require some care.

This exercise uses SQLite and needs no external dataset. Run the statements in a fresh SQLite database (or an in-memory database using Python's sqlite3 module).

## 1. Create a small dataset

```sql
CREATE TABLE customers (
    id INTEGER PRIMARY KEY,
    name TEXT
);
CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    customer_id INTEGER,
    amount INTEGER
);
INSERT INTO customers VALUES (1, 'Asha'), (2, 'Ravi'), (3, 'Meera');
INSERT INTO orders VALUES (101, 1, 200), (102, 1, 350), (103, 2, 100);
```

Amounts are whole currency units for simplicity. Asha has two orders, Ravi has one, and Meera has none.

## 2. See what INNER JOIN returns

```sql
SELECT c.name, o.id
FROM customers c
INNER JOIN orders o ON c.id = o.customer_id
ORDER BY c.id, o.id;
```

| name | order id |
| --- | ---: |
| Asha | 101 |
| Asha | 102 |
| Ravi | 103 |

The join produces one row per matching pair. Meera has no matching order, so she is absent. This is useful for listing actual purchases but not for a complete customer report.

## 3. Build a report using LEFT JOIN

```sql
SELECT c.name,
       COUNT(o.id) AS order_count,
       COALESCE(SUM(o.amount), 0) AS total_spent
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
GROUP BY c.id, c.name
ORDER BY c.id;
```

| name | order_count | total_spent |
| --- | ---: | ---: |
| Asha | 2 | 550 |
| Ravi | 1 | 100 |
| Meera | 0 | 0 |

The left table is customers. Every customer survives the join, and unmatched order columns become NULL. GROUP BY collects rows belonging to each customer. Grouping by ID as well as name avoids merging two different people who share a name.

COUNT(o.id) counts only non-NULL order IDs. COUNT(*) would count the unmatched placeholder row for Meera and incorrectly report one order. SUM returns NULL when there are no non-NULL amounts; COALESCE converts that result to zero for this report.

## 4. Filter without losing customers

Suppose the report should count only orders worth at least 200. Put the order condition in ON:

```sql
SELECT c.name, COUNT(o.id) AS qualifying_orders
FROM customers c
LEFT JOIN orders o
    ON c.id = o.customer_id AND o.amount >= 200
GROUP BY c.id, c.name
ORDER BY c.id;
```

The result is Asha: 2, Ravi: 0, Meera: 0.

Putting the same condition in WHERE instead removes rows where the amount is NULL or below 200. That would leave only Asha. The distinction matters when the requirement is to retain every customer, even those without qualifying orders.

## 5. Practice exercises

- Add a customer with no orders and predict the new report row.
- Add a second customer named Asha with a different ID. Check that the report keeps them separate.
- Find customers without orders by selecting customer IDs and names using LEFT JOIN and WHERE o.id IS NULL.
- Change the threshold to 350 and predict the qualifying counts before running the query.

## Limitations and verification

The sample table setup and three main queries were executed using Python's SQLite library; the displayed results matched. The exercise variations were not executed. This teaching schema omits foreign keys, currency fractions and production constraints. For larger databases, consider indexing orders.customer_id and inspect the query plan before making performance claims. Joining additional one-to-many tables can multiply rows and inflate totals; aggregate each child table separately when appropriate.

## Further reading

- [SQLite SELECT and join processing](https://www.sqlite.org/lang_select.html)
- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite core functions, including COALESCE](https://www.sqlite.org/lang_corefunc.html)
- [Build a Python SQLite task database]({{ '/guides/python-sqlite-task-database/' | relative_url }})
