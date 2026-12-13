---
layout: default
title: "SQLite NULLIF: Calculate campaign conversion ratios without hiding missing denominators"
description: "Compute weighted click-through rates and distinguish zero activity from undefined ratios."
category: SQL
date: 2026-12-13 07:00:00 +0530
---

A dashboard combines daily campaign totals. Averaging daily percentages gives small and large days equal weight, which can misrepresent the overall click-through rate. Instead, divide total clicks by total impressions.

## Build a small dataset

Run this in a fresh SQLite database:

```sql
CREATE TABLE campaigns(name TEXT, clicks INTEGER, impressions INTEGER);
INSERT INTO campaigns VALUES
  ('A',2,10),('A',3,90),('B',0,0),('C',0,20);

SELECT name,
       ROUND(100.0*SUM(clicks)/NULLIF(SUM(impressions),0),2)
FROM campaigns
GROUP BY name
ORDER BY name;
```

Expected results (tested using SQLite):

| Campaign | Click-through rate (%) |
| --- | ---: |
| A | 5.0 |
| B | NULL |
| C | 0.0 |

Campaign A has five clicks across 100 impressions. Averaging its daily rates of 20% and approximately 3.33% would instead produce approximately 11.67%. Campaign B has no impressions, so its rate is undefined; campaign C has impressions but no clicks, so its rate is genuinely zero.

## Why the expression works

SUM aggregates counts before division. Multiplying by 100.0 forces real-number arithmetic in SQLite. NULLIF converts a zero denominator to NULL, making the intended treatment explicit. SQLite already returns NULL for division by zero; the guard documents the intent and is useful in other SQL dialects that raise an error.

## Limitations

The example assumes complete, nonnegative counts and comparable campaign records. In production validate counts, distinguish missing records from measured zeros, and avoid summing duplicated imports. Rounding is for display; retain underlying counts for later aggregation. Do not automatically replace undefined rates with zero.

## Exercises (not tested here)

- Add a campaign with 1 click and 3 impressions and predict the rounded result.
- Add a second row to campaign C with 5 clicks and 10 impressions.
- Add a date column and compute weekly rates using totals rather than daily averages.

References: [SQLite core functions](https://www.sqlite.org/lang_corefunc.html#nullif) and [aggregate functions](https://www.sqlite.org/lang_aggfunc.html).

[Explore more TechByte tutorials]({{ '/' | relative_url }}).
