---
title: "SQLite generated columns: Keep parcel billing units in sync"
description: "Calculate derived parcel billing units automatically and understand virtual generated column limits."
category: SQL
layout: default
date: 2026-12-14 22:19:00 +0530
---

A parcel service charges by each started 500-gram unit. Storing both weight and a manually calculated unit count invites inconsistencies when the weight changes. A generated column lets SQLite derive the value from the source weight.

## Create a fresh database

Requires SQLite 3.31.0 or newer. Use nonnegative integer weights; the example uses integer arithmetic rather than floating-point rounding.

```sql
CREATE TABLE parcels (
    id INTEGER PRIMARY KEY,
    grams INTEGER NOT NULL CHECK(grams >= 0),
    units INTEGER GENERATED ALWAYS AS ((grams + 499) / 500) VIRTUAL
);
INSERT INTO parcels(id, grams) VALUES (1,500),(2,501),(3,0);
SELECT id, grams, units FROM parcels ORDER BY id;
```

Expected rows:

| id | grams | units |
| --- | --- | --- |
| 1 | 500 | 1 |
| 2 | 501 | 2 |
| 3 | 0 | 0 |

For nonnegative integers, adding 499 before integer division rounds up to the next 500-gram unit. Zero stays zero. The example assumes ordinary parcel weights, not integers near SQLite's maximum integer value.

## Update the source, not the derived value

```sql
UPDATE parcels SET grams = 1001 WHERE id = 1;
SELECT units FROM parcels WHERE id = 1;
```

Expected result: 3. No separate update to units is necessary. Applications should omit generated columns from INSERT and UPDATE assignments.

## Virtual versus stored

A VIRTUAL generated column is calculated when read; a STORED column is calculated when written and occupies database space. Both can participate in indexes. Generated expressions must obey SQLite's restrictions, including deterministic scalar functions and no subqueries. A STORED generated column cannot be added with ALTER TABLE ADD COLUMN.

SQLite's ordinary INTEGER affinity does not strictly enforce integer-only inputs. For production, validate input types and sensible upper bounds, or consider a STRICT table on SQLite 3.37 or newer. Real billing policies may also impose minimum charges or dimensional weights; this example models neither.

The initial unit values and update result were tested in an in-memory SQLite database. No index performance benchmark was performed.

## Exercises

1. Insert weights 499, 999 and 1000 and predict the units.
2. Try a negative weight and inspect the constraint error.
3. Add an index on units and inspect EXPLAIN QUERY PLAN for a filter on units.

Reference: [SQLite generated columns](https://www.sqlite.org/gencol.html).

[Explore more TechByte guides]({{ '/' | relative_url }}#guides).
