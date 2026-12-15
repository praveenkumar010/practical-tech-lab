---
title: "SQLite GLOB: Validate fixed-format device codes"
description: "Find case-sensitive device codes using SQLite wildcard character classes."
category: SQL
layout: default
date: 2026-12-15 11:00:00 +0530
---

Suppose imported device identifiers must contain the uppercase prefix DEV- followed by exactly three ASCII digits. SQLite GLOB provides a compact way to find matching records without a regular-expression extension.

## Runnable example

```sql
CREATE TABLE devices(code TEXT);
INSERT INTO devices VALUES
 ('DEV-123'), ('DEV-12'), ('dev-123'),
 ('DEV-ABC'), ('DEV-999'), ('DEV-1234');

SELECT code
FROM devices
WHERE code GLOB 'DEV-[0-9][0-9][0-9]'
ORDER BY code;
```

Expected rows:

```text
DEV-123
DEV-999
```

The query result was verified using SQLite 3.46.1 with the same fixture and a bound pattern parameter.

## Understand the pattern

Each bracket expression matches exactly one ASCII digit. GLOB is case-sensitive, so lowercase prefixes do not match. Unlike a regular expression, an asterisk matches any sequence of characters rather than repeating the preceding expression. A question mark matches one character.

To audit invalid rows, use `WHERE code IS NULL OR code NOT GLOB 'DEV-[0-9][0-9][0-9]'`. NULL needs its own condition because SQL comparisons with NULL produce unknown. This audit variation is not tested here.

## Limitations and exercises

GLOB is not a full regex engine and does not enforce uniqueness or confirm that a device exists. Bind user-supplied patterns as parameters in application code; decide separately whether users should be allowed to supply wildcard characters. Try adding a NULL, a duplicate code and a code with a trailing space, then compare the matching and audit queries. These extensions are untested.

Reference: [SQLite expression documentation](https://sqlite.org/lang_expr.html).

[Practice in the TechByte playground]({{ '/playground/' | relative_url }}).
