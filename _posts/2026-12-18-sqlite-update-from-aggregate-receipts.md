---
title: "SQLite UPDATE FROM: Apply aggregated warehouse receipts safely"
description: "Update stock from a grouped receipt batch without choosing an arbitrary matching source row."
category: SQL
layout: default
date: 2026-12-18 12:50:00 +0530
---

A warehouse receives several deliveries of the same product in one batch. Updating stock directly from individual receipt rows can silently miss quantities when several rows match one product. SQLite's UPDATE FROM is useful here, provided the source produces at most one row per target.

## Reproduce the problem

Use a disposable database with SQLite 3.33 or newer.

```sql
CREATE TABLE stock(sku TEXT PRIMARY KEY, qty INTEGER NOT NULL);
CREATE TABLE receipts(sku TEXT, qty INTEGER);
INSERT INTO stock VALUES ('A',10),('B',5),('C',2);
INSERT INTO receipts VALUES ('A',3),('A',4),('B',2);
```

Product A should gain seven units, not just three or four. When an UPDATE FROM join produces multiple source rows for a target, SQLite chooses one arbitrarily. Do not rely on insertion order.

## Aggregate before updating

```sql
UPDATE stock
SET qty = stock.qty + r.total
FROM (
    SELECT sku, SUM(qty) AS total
    FROM receipts
    GROUP BY sku
) AS r
WHERE stock.sku = r.sku;

SELECT * FROM stock ORDER BY sku;
```

| sku | qty |
| --- | --- |
| A | 17 |
| B | 7 |
| C | 2 |

Grouping reduces the two A receipts to one source row. The join matches that row to A's stock record. C has no receipt and stays unchanged. The result was checked with an assertion in Python 3.13.5 and SQLite 3.46.1.

## Production considerations

This example assumes valid non-null quantities and known SKUs. Reject unknown products before updating; otherwise unmatched receipts are silently ignored. Validate quantities and enforce appropriate constraints on staging data. Integer sums can overflow.

The statement is not idempotent: running it twice adds the same receipts twice. In a real import, use a unique batch identifier and record its successful application in the same transaction as the stock update. Roll back both operations on failure. Do not use this demonstration as a complete inventory system.

## Exercises (not tested)

- Add another B receipt of five units and predict the new result in a fresh database.
- Add a receipt for an unknown SKU and write a query that reports unmatched receipts before updating.
- Design a processed-batches table with a unique batch ID and test that a second application is rejected.

Reference: [SQLite UPDATE documentation](https://www.sqlite.org/lang_update.html). Explore more examples in the [TechByte library]({{ '/library/' | relative_url }}).
