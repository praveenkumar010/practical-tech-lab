---
layout: default
title: "SQLite INTERSECT: Find users who satisfy two access requirements"
description: "Use set intersection to identify users present in two eligibility lists."
category: SQL
date: 2026-12-13 05:00:00 +0530
---

Suppose a report should list users who belong to a team and have completed required training. A user must appear in both lists. INTERSECT expresses this directly and removes duplicate result rows.

## Build a reproducible dataset

Run this in a fresh SQLite database.

```sql
CREATE TABLE team_access(user_id INTEGER NOT NULL);
CREATE TABLE trained(user_id INTEGER NOT NULL);
INSERT INTO team_access VALUES (1),(2),(2),(3);
INSERT INTO trained VALUES (2),(2),(4);

SELECT user_id FROM team_access
INTERSECT
SELECT user_id FROM trained
ORDER BY user_id;
```

Expected output:

| user_id |
| --- |
| 2 |

The example was tested locally with SQLite and returned exactly one row. User 1 lacks training, user 4 lacks team access, and duplicate records for user 2 do not multiply the result.

## When to choose INTERSECT

Use it when you want distinct rows common to two query results. Both SELECT statements must return the same number of columns. If you select both user ID and course ID, the entire pair must match, not merely the user ID. A JOIN is more appropriate when you need extra attributes from each table or intentionally need matching row combinations.

## Limitations

This is an eligibility report, not a complete authorization system. Real systems must also check expiry, revocation, tenant boundaries and current permissions at the time of access. SQLite treats NULL values as equal for compound-query duplicate comparison; the example avoids this with NOT NULL. On large datasets inspect EXPLAIN QUERY PLAN and benchmark rather than assuming intersection is always faster than a join.

## Exercises

- Insert user 3 into trained and predict the new result.
- Replace INTERSECT with EXCEPT to find team members missing training.
- Add a tenant ID to both tables and intersect matching pairs.

These exercises are not tested here.

Reference: [SQLite compound SELECT](https://www.sqlite.org/lang_select.html#compound_select_statements).

[Explore more TechByte tutorials]({{ '/' | relative_url }}).
