---
title: "SQLite FILTER: Count open tickets and average closed ticket times"
description: "Compute several conditional aggregates in one grouped report."
category: SQL
layout: default
date: 2026-12-15 03:58:00 +0530
---

A support dashboard needs total tickets, open tickets and the average resolution time for closed tickets. Filtering the entire query to closed tickets would remove open tickets from the total. Instead, attach a FILTER clause to each relevant aggregate.

~~~sql
CREATE TABLE tickets(team TEXT, status TEXT, minutes INTEGER);
INSERT INTO tickets VALUES
 ('A','open',10), ('A','closed',20),
 ('A','closed',NULL), ('B','open',5);

SELECT team,
       COUNT(*) AS total,
       COUNT(*) FILTER (WHERE status='open') AS open_count,
       AVG(minutes) FILTER (WHERE status='closed') AS closed_avg
FROM tickets
GROUP BY team
ORDER BY team;
~~~

Expected results:

| team | total | open_count | closed_avg |
| --- | ---: | ---: | ---: |
| A | 3 | 1 | 20.0 |
| B | 1 | 1 | NULL |

The total counts all rows in each team. The filtered count counts only open tickets. The average considers closed tickets with non-NULL minutes; missing durations are not zero. Team B has no closed ticket and therefore no average.

The query was executed against SQLite 3.46.1 and both result rows matched. FILTER requires SQLite 3.30.0 or newer. Teams with no tickets are absent; use a separate teams table and a LEFT JOIN if they must appear, counting a non-null ticket ID rather than COUNT(*) for totals. This report assumes consistent status values and minutes units.

## Exercises

Add a closed ticket with 40 minutes to team A and predict the average. Add a filtered count of closed tickets with missing durations. Compare with conditional aggregation using CASE.

See [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html) and the [SQL playground]({{ '/playground/' | relative_url }}).
