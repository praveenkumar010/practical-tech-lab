---
title: "SQLite COALESCE: Display a useful fallback owner for support tickets"
description: "Choose the first available owner, normalize blank labels and keep missing values visible in a support report."
category: SQL
layout: default
date: 2026-12-14 09:59:00 +0530
---

A ticket dashboard may have a preferred owner, a fallback team, or neither. Instead of writing application-side conditions for every row, use COALESCE to select the first non-NULL value.

## Create a reproducible dataset

Run this in a fresh SQLite database:

```sql
CREATE TABLE tickets(id INTEGER, preferred TEXT, fallback TEXT);
INSERT INTO tickets VALUES
  (1, 'Sam', 'Team'),
  (2, NULL, 'Team'),
  (3, '', NULL),
  (4, NULL, NULL);
```

## Build the display column

```sql
SELECT id,
       COALESCE(NULLIF(TRIM(preferred), ''),
                NULLIF(TRIM(fallback), ''),
                'Unassigned') AS display_owner
FROM tickets
ORDER BY id;
```

| id | display_owner |
| --- | --- |
| 1 | Sam |
| 2 | Team |
| 3 | Unassigned |
| 4 | Unassigned |

TRIM removes surrounding spaces, NULLIF converts an empty string to NULL, and COALESCE chooses the first non-NULL argument. Row 1 keeps its preferred owner even though a fallback exists. Row 2 uses the fallback team.

## Keep presentation separate from stored data

This query does not update the table. A missing owner remains missing in storage, so downstream reports can distinguish missing assignments from real names. Do not use the display label as an identifier or as evidence that someone actually owns a ticket.

SQLite's default TRIM removes ordinary spaces, not every kind of Unicode whitespace. If your import contains tabs or unusual whitespace, define and test an explicit normalization policy.

## Exercises

1. Insert a row with a space-only preferred owner and a nonempty fallback.
2. Reverse the two owner expressions and explain how the precedence changes.
3. Add a separate status column that distinguishes a preferred assignment from a fallback and an unassigned ticket.

The setup and SELECT were executed using Python's SQLite library; all four expected rows matched. Exercises were not executed.

Reference: [SQLite core functions](https://www.sqlite.org/lang_corefunc.html).

Try the [SQL playground]({{ '/playground/' | relative_url }}).
