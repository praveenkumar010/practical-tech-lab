---
title: "SQL EXISTS: Prevent duplicate revenue totals after a JOIN"
description: "Reproduce inflated revenue caused by one-to-many joins, see why SUM(DISTINCT) fails, and fix the report using a correlated EXISTS query in SQLite."
category: SQL
layout: default
date: 2026-12-29 07:00:00 +0530
---

A sales dashboard should count each qualifying order once. Joining orders to a table of labels can silently multiply revenue when an order has several matching labels. The SQL is valid, but the business result is wrong.

## 1. Reproduce the problem

Run the following in a fresh SQLite database (or the SQLite command-line shell with an in-memory database). Amounts are integer cents to avoid floating-point rounding in this small example.

```sql
CREATE TABLE orders(id INTEGER PRIMARY KEY, cents INTEGER NOT NULL);
CREATE TABLE tags(order_id INTEGER, tag TEXT);
INSERT INTO orders VALUES(1,1000),(2,1000),(3,500);
INSERT INTO tags VALUES(1,'promo'),(1,'promo'),(2,'promo'),(3,'other');
```

Orders 1 and 2 qualify for the promotion. Their combined value is 2000 cents. The repeated label on order 1 models a duplicate imported association.

```sql
SELECT SUM(o.cents)
FROM orders o JOIN tags t ON t.order_id=o.id
WHERE t.tag='promo';
```

Result: **3000**. The join produces two rows for order 1 and one for order 2. Aggregation happens over those joined rows, not over unique orders.

## 2. Why DISTINCT on the amount is not the fix

```sql
SELECT SUM(DISTINCT o.cents)
FROM orders o JOIN tags t ON t.order_id=o.id
WHERE t.tag='promo';
```

Result: **1000**. Both qualifying orders have the same price. Distinct amounts are not distinct order identities.

## 3. Use EXISTS for a membership test

```sql
SELECT SUM(o.cents)
FROM orders o
WHERE EXISTS (
    SELECT 1 FROM tags t
    WHERE t.order_id=o.id AND t.tag='promo'
);
```

Result: **2000**. The outer query reads orders at their original grain (one row per order). The subquery asks whether a matching label exists, without adding label rows to the output. The selected constant is conventional; the existence of a matching row is what matters.

## 4. Consider an index

```sql
CREATE INDEX tags_order_tag ON tags(order_id,tag);
```

This index can help the database locate matching tags for each order. Inspect the actual query plan with EXPLAIN QUERY PLAN before assuming an index improves performance. Indexes also require storage and maintenance during writes.

## 5. Choose the right grain

Use EXISTS when the related table is only a filter. If the report needs quantities or payments from the related table, aggregate those records to the intended grain before joining. A unique constraint on (order_id, tag) can prevent duplicate associations if the business rules permit it, but does not eliminate every possible one-to-many join.

The example measures qualifying order value, not settled payments, taxes or refunds. SUM returns NULL when no rows qualify; use COALESCE only when the reporting definition calls for zero. Large integer sums can overflow SQLite's integer range.

## Practice

1. Add another promo tag for order 2. Predict which totals change.
2. Add a new qualifying order worth 1000 cents. Explain why SUM(DISTINCT) still fails.
3. Change the filter to a nonexistent tag and decide whether NULL or zero is appropriate.
4. Extend the report to include the count of qualifying orders.

## Verification and references

The setup, all three totals and the corrected total after adding the index were executed with SQLite 3.46.1. Observed results: 3000, 1000 and 2000 cents. The exercises are left for the reader.

- [SQLite expression reference: EXISTS](https://www.sqlite.org/lang_expr.html#the_exists_operator)
- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
