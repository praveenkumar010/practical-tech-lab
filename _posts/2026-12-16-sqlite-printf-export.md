---
title: "SQLite printf: Format stable export identifiers"
description: "Generate readable zero-padded export identifiers while retaining numeric keys."
category: SQL
layout: default
date: 2026-12-16 03:00:00 +0530
---

An inventory export needs identifiers such as SKU-00007. Keep the database key numeric and format it only at the export boundary, rather than storing two versions of the same identifier.

## Runnable example

```sql
CREATE TABLE items(id INTEGER PRIMARY KEY);
INSERT INTO items VALUES (7),(123456),(0);
SELECT printf('SKU-%05d',id) AS export_id
FROM items
ORDER BY id;
```

Expected output:

| export_id |
| --- |
| SKU-00000 |
| SKU-00007 |
| SKU-123456 |

The complete example was executed on SQLite 3.46.1 and the three returned rows matched this output.

## Understand the format

The percent sign introduces a conversion; 0 requests zero padding, 5 sets the minimum field width and d formats a signed decimal integer. The prefix is literal text. A six-digit number is not truncated. Ordering by the original numeric key avoids surprising lexical ordering once identifiers exceed the chosen width.

## Limitations

This is presentation formatting, not validation or anonymization. Negative IDs can contain a minus sign; reject them at ingestion if your identifier specification forbids them. SQLite numeric formatting can treat NULL as zero, so explicitly handle missing values when formatting nullable columns. Do not use formatted identifiers as a replacement for primary keys or foreign keys.

## Exercise

Add IDs 42 and 99999. Predict the output and then compare numeric ordering with ordering by export_id. Add a nullable external reference and use CASE to preserve missing values. Exercises not executed.

[SQLite printf reference](https://sqlite.org/printf.html) · [Practice in the playground]({{ '/playground/' | relative_url }})
