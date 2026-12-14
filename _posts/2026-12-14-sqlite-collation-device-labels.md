---
title: "SQLite NOCASE: Keep ASCII device labels unique regardless of case"
description: "Use column collation to make device lookups and uniqueness checks agree, and understand Unicode limitations."
category: SQL
layout: default
date: 2026-12-14 17:59:00 +0530
---

An equipment registry should not accidentally register Pump-A and PUMP-A as different devices if its identifiers are defined to be case-insensitive ASCII labels. SQLite can enforce that rule in the schema instead of relying on every caller to remember to lowercase input.

## Create a registry

Run in a fresh SQLite database:

```sql
CREATE TABLE devices (
    id INTEGER PRIMARY KEY,
    label TEXT COLLATE NOCASE NOT NULL UNIQUE
);
INSERT INTO devices VALUES (1, 'Pump-A'), (2, 'Valve-B');
```

The column's default collation affects text comparison and the unique constraint. NOT NULL separately rejects missing labels.

## Look up a label

```sql
SELECT id FROM devices WHERE label = 'pump-a';
```

Expected result: 1. The original capitalization remains stored.

```sql
INSERT OR IGNORE INTO devices VALUES (3, 'PUMP-A');
SELECT count(*) FROM devices;
```

Expected count: 2. The duplicate is ignored. In production, prefer a normal INSERT and handle its constraint error, or use a targeted conflict clause; OR IGNORE can suppress other constraint violations too.

## Know the Unicode boundary

```sql
SELECT 'É' = 'é' COLLATE NOCASE;
```

Expected result: 0. SQLite's built-in NOCASE folds ASCII letters only. It is not a general multilingual case-insensitive comparison. For international identifiers, define a consistent normalization policy and store a separate unique canonical key, or use a suitable Unicode-aware collation consistently across connections. Changing a policy on an existing database requires checking collisions before migration.

The lookup, duplicate count and accented-character comparison were tested in an in-memory SQLite database using the same collation and uniqueness rule. No performance benchmark was performed.

## Exercises

1. Try inserting the duplicate without OR IGNORE and observe the constraint error.
2. Compare the lookup using an explicit COLLATE BINARY override.
3. Inspect EXPLAIN QUERY PLAN for the original lookup and identify whether the unique index is used.

Exercises are not independently tested.

Reference: [SQLite collating sequences](https://www.sqlite.org/datatype3.html#collation).

[Explore more TechByte guides]({{ '/' | relative_url }}#guides).
