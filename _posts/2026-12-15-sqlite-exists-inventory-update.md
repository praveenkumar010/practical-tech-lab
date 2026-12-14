---
title: "SQLite NOT EXISTS: Deactivate stock without pending orders"
description: "Use a correlated existence check to update inventory without counting matching orders."
category: SQL
layout: default
date: 2026-12-15 03:03:00 +0530
---

An inventory item should become inactive only when it has no pending orders. A correlated NOT EXISTS predicate checks that condition without multiplying inventory rows when several orders match.

Run this example in a fresh SQLite database:

```sql
CREATE TABLE stock(id INTEGER PRIMARY KEY, active INTEGER);
CREATE TABLE orders(item INTEGER, pending INTEGER);
INSERT INTO stock VALUES(1,1),(2,1),(3,1);
INSERT INTO orders VALUES(1,1),(1,1),(2,0);

UPDATE stock SET active=0
WHERE NOT EXISTS (
    SELECT 1 FROM orders
    WHERE orders.item=stock.id AND pending=1
);

SELECT * FROM stock ORDER BY id;
```

Expected rows (verified in an in-memory SQLite database):

| id | active |
|---|---|
| 1 | 1 |
| 2 | 0 |
| 3 | 0 |

Item 1 has two pending orders, so it stays active. Item 2 has only a completed order; item 3 has no orders. Both become inactive. SELECT 1 expresses that only existence matters.

Before updating production data, preview the same predicate with SELECT and use a transaction. This statement does not reactivate items or prevent new orders on inactive stock. Real systems need constraints, transaction coordination and a defined policy for NULL pending values (here they do not count as pending). Consider an index on orders(item,pending) for larger tables.

Exercise: insert a pending order for item 3, reset all active flags to 1, rerun the update and predict the result. Then compare query plans with and without the index.

Reference: [SQLite expression documentation](https://www.sqlite.org/lang_expr.html#the_exists_operator). Try the [SQL playground]({{ '/playground/' | relative_url }}).
