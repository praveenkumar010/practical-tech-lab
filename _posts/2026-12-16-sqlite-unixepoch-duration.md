---
title: "SQLite unixepoch: Calculate elapsed job time across midnight"
description: "Calculate elapsed seconds while rejecting missing or reversed job timestamps."
category: SQL
layout: default
date: 2026-12-16 06:55:00 +0530
---

Subtracting clock times alone fails when a job crosses midnight. Store complete UTC timestamps and convert them to Unix seconds before subtracting.

## Runnable example

```sql
WITH jobs(id,s,e) AS (
  VALUES
    (1,'2026-12-15 23:50:00','2026-12-16 00:10:00'),
    (2,'2026-12-16 01:00:00',NULL),
    (3,'2026-12-16 02:00:00','2026-12-16 01:00:00')
)
SELECT id,
  CASE WHEN unixepoch(e)>=unixepoch(s)
       THEN unixepoch(e)-unixepoch(s)
  END AS elapsed_seconds
FROM jobs;
```

Expected rows:

| id | elapsed_seconds |
| --- | --- |
| 1 | 1200 |
| 2 | NULL |
| 3 | NULL |

The first job lasts twenty minutes. The second has no end time; the third has reversed timestamps. The CASE expression preserves these as unknown instead of reporting zero or a negative duration.

## Limitations

Use SQLite 3.38 or newer for unixepoch. This example uses UTC timestamps at whole-second precision. Validate timestamp formats at ingestion; SQLite date parsing is not a strict calendar validator. Local wall-clock timestamps around daylight-saving transitions may be ambiguous. For large reports, consider storing validated integer epoch values directly.

All three output rows were verified on SQLite 3.46.1. Exercise (not tested): add a completed job with identical start and end times and verify that zero differs from NULL.

Try the [SQL playground]({{ '/playground/' | relative_url }}). See [SQLite date and time functions](https://www.sqlite.org/lang_datefunc.html).
