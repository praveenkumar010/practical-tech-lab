---
layout: default
title: "SQLite NULL-safe aggregates: Distinguish missing sensor data from zero"
description: "Understand COUNT, SUM and AVG when sensor readings are missing."
category: SQL
date: 2026-12-12 22:00:00 +0530
---

A sensor reporting zero is not the same as a sensor reporting nothing. SQL NULL represents missing or unknown data. Replacing every NULL with zero can distort a dashboard.

## Reproduce the problem

Run this in a fresh SQLite database:

```sql
CREATE TABLE readings(device TEXT, value INTEGER);
INSERT INTO readings VALUES
  ('a',10), ('a',NULL), ('b',NULL), ('c',0);

SELECT device, COUNT(*) AS samples,
       COUNT(value) AS measured,
       SUM(value) AS total,
       AVG(value) AS mean
FROM readings
GROUP BY device
ORDER BY device;
```

Expected results:

| device | samples | measured | total | mean |
|---|---:|---:|---:|---:|
| a | 2 | 1 | 10 | 10.0 |
| b | 1 | 0 | NULL | NULL |
| c | 1 | 1 | 0 | 0.0 |

The example was executed using Python's SQLite library and returned these rows.

## Interpret the dashboard

COUNT(*) counts rows, while COUNT(value) counts non-NULL measurements. SUM and AVG ignore NULL values and return NULL when no non-NULL input exists. Device b has no measurement; device c has a real zero. Device a has one missing measurement, not two measured values averaging five.

For a display that requires a numeric total, use COALESCE(SUM(value), 0), but retain the measured count so missing data remains visible. Avoid AVG(COALESCE(value, 0)) unless missing measurements genuinely represent zero under your business rules.

## Limitations and exercises

A device with no rows will not appear in this grouped query. To include it, start from a device registry and LEFT JOIN readings; count a non-null reading ID instead of COUNT(*) to avoid counting the placeholder row. This extension is illustrative, not tested here.

Add a second non-null reading for device a and predict its mean. Then add another NULL for b and compare the counts. Finally, design a dashboard warning for devices with fewer measured values than samples.

Reference: [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html).
