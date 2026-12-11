---
title: "SQLite UPSERT: Apply inventory increments safely"
description: "Use a unique key and ON CONFLICT to insert or increment inventory rows."
category: SQL
layout: default
date: 2026-12-11 09:00:00 +0530
---

A warehouse receives stock updates for both existing and new products. Instead of selecting a row and then deciding whether to insert or update it, SQLite can perform the decision in one statement.

## Set up a disposable database

Use SQLite 3.24 or later.

```sql
CREATE TABLE stock(
    sku TEXT PRIMARY KEY,
    qty INTEGER NOT NULL CHECK(qty >= 0)
);
INSERT INTO stock VALUES ('A', 3);
```

## Apply incoming quantities

```sql
INSERT INTO stock VALUES ('A', 2)
ON CONFLICT(sku) DO UPDATE
SET qty = stock.qty + excluded.qty;

INSERT INTO stock VALUES ('B', 4)
ON CONFLICT(sku) DO UPDATE
SET qty = stock.qty + excluded.qty;

SELECT * FROM stock ORDER BY sku;
```

Expected output:

| sku | qty |
| --- | ---: |
| A | 5 |
| B | 4 |

The primary key defines the conflict target. For A, the existing quantity is 3 and excluded.qty is the attempted insert value, 2. For B, there is no conflict and the row is inserted.

## Use parameters from Python

```python
query = """INSERT INTO stock VALUES (?,?)
ON CONFLICT(sku) DO UPDATE
SET qty = stock.qty + excluded.qty"""
# conn is an open sqlite3 connection with the schema above.
with conn:
    conn.execute(query, ("A", 2))
```

Placeholders keep data separate from SQL syntax. Run the Python snippet instead of the first SQL increment if you want the same final quantity. The parameterized query was executed against an in-memory database and the expected two rows were verified.

## Limitations

This is an increment, not an idempotent event: replaying the same delivery adds stock again. For reliable imports, store unique delivery IDs and apply each delivery in a transaction only once. Validate incoming quantities before executing; the CHECK constraint protects the final quantity but is not a complete business rule. SQLite can still report locking errors under concurrent writes.

## Exercises

- Change the update to replace the quantity instead of adding it.
- Try an increment that would make the final quantity negative.
- Design a delivery table with a unique event ID and test replay protection.

The main parameterized statements were tested; the optional exercises and transaction wrapper were not separately tested.

Reference: [SQLite UPSERT](https://www.sqlite.org/lang_upsert.html).

Related: [Recursive CTEs]({{ '/guides/sql-recursive-cte-category-tree/' | relative_url }}).
