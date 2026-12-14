---
title: "SQLite timestamp ranges: Report a month without losing its final day"
description: "Use half-open date ranges and an indexed timestamp column to select monthly events reliably."
category: SQL
layout: default
date: 2026-12-14 12:00:00 +0530
---

A monthly activity report should include every event in December but exclude the first event in January. A common mistake is to use an inclusive upper bound of December 31 at midnight, which misses the rest of that day.

## Reproduce the boundary

Run in a fresh SQLite database:

```sql
CREATE TABLE events(ts TEXT);
INSERT INTO events VALUES
 ('2026-12-01 10:00:00'),
 ('2026-12-31 23:59:59'),
 ('2027-01-01 00:00:00');
CREATE INDEX event_ts ON events(ts);
```

## Use an inclusive start and exclusive end

```sql
SELECT count(*) FROM events
WHERE ts >= '2026-12-01'
  AND ts < '2027-01-01';
```

Expected count: 2. The December 31 event is included; the January 1 event is excluded. Adjacent monthly ranges do not overlap, and there is no need to guess the last representable fraction of a second.

## Parameterize the report

In Python, given a sqlite3 connection named db:

```python
count = db.execute(
    "SELECT count(*) FROM events WHERE ts >= ? AND ts < ?",
    ("2026-12-01", "2027-01-01"),
).fetchone()[0]
assert count == 2
```

The setup and parameterized count were executed successfully against an in-memory SQLite database.

## Storage and performance limitations

This example relies on consistently formatted, zero-padded ISO-style timestamps in the same time zone, using a single separator convention. SQLite does not enforce a timestamp type here. Mixed offsets or formats can produce incorrect lexical ordering. For local calendar reports over UTC data, calculate the local month boundaries and convert them to UTC before querying.

Keeping the indexed column unwrapped allows SQLite to consider a range scan. Use EXPLAIN QUERY PLAN to inspect the actual plan; the optimizer may choose differently depending on the dataset. The plan was not benchmarked for this tutorial.

## Exercises

1. Insert an event exactly at the December start and predict the new count.
2. Add a fractional-second event just before January and check whether it is included.
3. Compare the query plan with a predicate that wraps ts in date(). These exercises have not been executed.

Reference: [SQLite date and time functions](https://www.sqlite.org/lang_datefunc.html) and [query planner](https://www.sqlite.org/queryplanner.html).

[Explore more TechByte guides]({{ '/' | relative_url }}#guides).
