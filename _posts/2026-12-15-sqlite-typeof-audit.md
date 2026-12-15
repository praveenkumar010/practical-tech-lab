---
title: "SQLite typeof(): Audit mixed storage classes before migration"
description: "Find text, real, null and blob values hiding in a legacy quantity column."
category: SQL
layout: default
date: 2026-12-15 23:00:00 +0530
---

Before migrating a legacy database to a stricter schema, inspect what is actually stored. A quantity that looks like 12 may be an integer or text. SQLite's typeof function reports the storage class of a value, rather than the declared column type.

## Reproduce the problem

Run in a fresh SQLite database:

```sql
CREATE TABLE staging(id INTEGER PRIMARY KEY, raw);
INSERT INTO staging VALUES
    (1,12),(2,'12'),(3,12.5),(4,NULL),(5,X'3132');

SELECT id, typeof(raw)
FROM staging
WHERE typeof(raw) != 'integer'
ORDER BY id;
```

Expected rows:

| id | storage class |
| --- | --- |
| 2 | text |
| 3 | real |
| 4 | null |
| 5 | blob |

The raw column has no declared type, so it has BLOB affinity and these values retain their storage classes. The query deliberately flags NULL as well as noninteger values because typeof(NULL) returns the text 'null'.

## Use the audit before changing data

Review flagged rows and decide whether each class should be converted, rejected or treated as missing. Do not blindly cast text to integer: SQLite can turn malformed numeric text into zero or truncate fractional values. Unlike STRICT tables, this approach audits existing data without changing the schema or rejecting inserts.

## Limitations and exercise

Column affinity may already have converted input values before the audit, so typeof cannot recover the original input representation. An integer can still violate business rules, such as a negative quantity. The query scans the sample table; consider the cost on large databases.

The complete sample and exact four-row result were tested with SQLite 3.46.1. Untested exercise: group by typeof(raw) to count each class, then add a separate check for negative integers.

[SQLite storage classes](https://www.sqlite.org/datatype3.html) · [SQLite typeof reference](https://www.sqlite.org/lang_corefunc.html#typeof) · [Practice SQL]({{ '/playground/' | relative_url }})
