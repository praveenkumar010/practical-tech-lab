---
title: "SQLite GROUP_CONCAT: Summarize distinct ticket tags"
description: "Deduplicate ticket tags before aggregating them into readable support summaries."
category: SQL
layout: default
date: 2026-12-15 17:00:00 +0530
---

A support dashboard needs one row per ticket with its tags displayed together. Repeated imports can create duplicate tags, so deduplicate the ticket-tag pairs before aggregation.

## Runnable SQL

```sql
CREATE TABLE tags(ticket INTEGER, tag TEXT);
INSERT INTO tags VALUES (1,'urgent'),(1,'api'),(1,'api'),(2,NULL);

SELECT ticket, group_concat(tag, ' | ') AS summary
FROM (SELECT DISTINCT ticket, tag FROM tags)
GROUP BY ticket
ORDER BY ticket;
```

Tested with SQLite 3.46.1. Ticket 1 returned urgent | api and ticket 2 returned NULL. The test verified these results in the sample environment, but the order of tags inside the string is not guaranteed by this query.

## Why deduplicate first?

The inner query removes repeated ticket-tag pairs. The outer query groups by ticket and joins non-NULL tags with the chosen separator. SQLite does not accept DISTINCT with a second separator argument directly in group_concat, so the subquery keeps the operation clear.

The final ORDER BY sorts ticket rows, not the tags inside each summary. For deterministic tag ordering on SQLite 3.44 or later, use the aggregate ORDER BY syntax: group_concat(tag, ' | ' ORDER BY tag). This variation was not independently tested here.

## Limitations and exercise

A ticket with no rows in tags will not appear; start from a tickets table with a LEFT JOIN if those tickets must be included. Do not use the concatenated string as a lossless data format because a tag might itself contain the separator. Large groups can hit SQLite string length limits.

Untested exercise: add a third ticket with no tags and adapt the query to return all tickets, showing an empty display string for missing summaries.

[SQLite aggregate documentation](https://www.sqlite.org/lang_aggfunc.html) · [Practice SQL]({{ '/playground/' | relative_url }})
