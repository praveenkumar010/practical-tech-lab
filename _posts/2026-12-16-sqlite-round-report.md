---
title: "SQLite ROUND: Choose where to round report totals"
description: "Compare rounding aggregate values with aggregating rounded rows, including missing measurements."
category: SQL
layout: default
date: 2026-12-16 05:00:00 +0530
---

A measurement dashboard displays one decimal place. Rounding every reading before adding it can change the total compared with rounding only the final result. This guide demonstrates the difference using SQLite.

## Create a small dataset

Run in a fresh SQLite database.

```sql
CREATE TABLE samples(team TEXT, value REAL);
INSERT INTO samples VALUES ('A',1.24),('A',1.24),('B',NULL);

SELECT team,
       round(avg(value),1) AS displayed_average,
       round(sum(value),1) AS displayed_total,
       sum(round(value,1)) AS rounded_rows_total
FROM samples
GROUP BY team
ORDER BY team;
```

Expected results:

| team | displayed_average | displayed_total | rounded_rows_total |
| --- | --- | --- | --- |
| A | 1.2 | 2.5 | 2.4 |
| B | NULL | NULL | NULL |

Team A has two readings of 1.24. Their sum is approximately 2.48, displayed as 2.5. Rounding each reading first produces 1.2 + 1.2 = 2.4. Team B has no non-NULL measurement, so all three aggregates remain NULL.

## Decide the policy

For a dashboard of raw measurements, keep full available precision until the display boundary. If a business rule explicitly defines rounded line items, aggregate those instead. Document which policy is used; do not silently replace missing measurements with zero.

## Limitations

SQLite REAL uses binary floating point. ROUND returns a floating-point number, not a fixed-width formatted string or an exact decimal accounting value. For money, consider integer minor units with a separately defined rounding policy. This example does not establish behavior for every halfway value or extreme magnitude.

## Practice

- Add a third reading of 1.24 and predict both totals.
- Add a zero reading for team B and compare it with the missing reading.
- Add count(value) to report the number of available measurements.

The main query and both result rows were verified using SQLite 3.46.1; exercises are untested.

Reference: [SQLite core functions](https://www.sqlite.org/lang_corefunc.html#round) and [aggregate functions](https://www.sqlite.org/lang_aggfunc.html).

Try the [SQL playground]({{ '/playground/' | relative_url }}).
