---
title: "SQLite sessionization: Group device events by inactivity gaps"
description: "Use LAG and a running sum to assign sessions to timestamped events."
category: SQL
layout: default
date: 2026-12-15 01:00:00 +0530
---

When a device sends events intermittently, a fixed time bucket may split one activity session across two buckets. Instead, start a new session when the gap from the preceding event exceeds a threshold.

## Reproducible example

```sql
CREATE TABLE events(
    id INTEGER PRIMARY KEY,
    device TEXT NOT NULL,
    ts INTEGER NOT NULL
);
INSERT INTO events VALUES
    (1,'a',10),(2,'a',15),(3,'a',40),(4,'b',20);
```

Here timestamps are integer seconds and a gap greater than ten seconds starts a new session.

```sql
WITH gaps AS (
    SELECT *, ts - LAG(ts) OVER (
        PARTITION BY device ORDER BY ts,id
    ) AS gap
    FROM events
), flags AS (
    SELECT *, CASE WHEN gap IS NULL OR gap > 10
                   THEN 1 ELSE 0 END AS starts
    FROM gaps
)
SELECT id, SUM(starts) OVER (
    PARTITION BY device ORDER BY ts,id
    ROWS UNBOUNDED PRECEDING
) AS session_no
FROM flags
ORDER BY id;
```

| id | session_no |
|---|---|
| 1 | 1 |
| 2 | 1 |
| 3 | 2 |
| 4 | 1 |

The query returned these four rows in a local SQLite test. LAG computes the preceding timestamp independently per device. The first row starts a session, as does any gap above the threshold. The cumulative sum counts session starts. The unique id breaks timestamp ties deterministically.

## Limits and exercises

Session numbers are local to each device, not globally unique. A gap of exactly ten seconds stays in the same session. Late-arriving events can change historical assignments; recompute affected sessions rather than treating these numbers as permanent IDs. The query requires SQLite 3.25 or later.

Try adding an event at timestamp 25 for device a, then predict the new session assignments. Extend the query to return device and timestamp, and aggregate by device and session number to obtain duration and event count.

See [SQLite window functions](https://www.sqlite.org/windowfunctions.html) and practice in the [SQL playground]({{ '/playground/' | relative_url }}).
