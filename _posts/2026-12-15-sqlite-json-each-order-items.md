---
title: "SQLite json_each: Count products inside order arrays"
description: "Expand JSON arrays into rows and count individual product occurrences."
category: SQL
layout: default
date: 2026-12-15 06:15:00 +0530
---

An imported order feed sometimes stores its items as a JSON array. Before normalizing the feed into relational tables, you may need a quick product-frequency audit. SQLite's json_each table-valued function expands immediate array elements into rows.

## Create a disposable sample database

```sql
CREATE TABLE orders(
    id INTEGER PRIMARY KEY,
    items TEXT NOT NULL CHECK(json_valid(items))
);
INSERT INTO orders VALUES
    (1, '["pen","pen","book"]'),
    (2, '[]'),
    (3, '["book"]');
```

## Count occurrences

```sql
SELECT j.value, COUNT(*)
FROM orders AS o
JOIN json_each(o.items) AS j
WHERE j.type = 'text'
GROUP BY j.value
ORDER BY j.value;
```

| value | COUNT(*) |
| --- | ---: |
| book | 2 |
| pen | 2 |

Each array element becomes a row. The empty array contributes no rows. Repeated products within one order are counted separately. To count orders containing each product instead, replace COUNT(*) with COUNT(DISTINCT o.id).

The setup and occurrence query were executed against SQLite 3.46.1, and the returned rows matched the table above.

## Limitations

The sample assumes arrays of product-name strings. json_valid checks JSON syntax, not that shape; objects and scalar values are also valid JSON. Validate array shape and element types at ingestion in production. The text filter excludes non-string elements but does not validate the enclosing array. json_each expands only the immediate children, not arbitrary nested arrays. JSON functions are built into SQLite by default since 3.38.0, but some builds omit them. For frequent reporting, normalized order-item tables may be easier to index and constrain.

## Exercises

Add another order containing two books, compare occurrence counts with distinct order counts, and try a numeric element to see why the type filter matters. These extensions are not tested here.

Try the [SQL playground]({{ '/playground/' | relative_url }}) if its SQLite runtime supports JSON functions. Reference: [SQLite JSON functions](https://www.sqlite.org/json1.html#jeach).
