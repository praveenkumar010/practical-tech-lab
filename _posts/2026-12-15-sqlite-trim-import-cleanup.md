---
title: "SQLite trim: Normalize imported labels before grouping"
description: "Clean spaces and tabs, preserve missing values and audit duplicate imported labels."
category: SQL
layout: default
date: 2026-12-15 12:00:00 +0530
---

An inventory import contains labels with accidental leading or trailing whitespace. Grouping the raw values splits identical labels into separate buckets.

## Runnable example

```sql
CREATE TABLE staging(label TEXT);
INSERT INTO staging VALUES
 (' A1 '), ('A1'), ('   '), (NULL),
 (char(9)||'B2'||char(9));

SELECT NULLIF(trim(label, ' ' || char(9)), '') AS cleaned,
       count(*) AS row_count
FROM staging
GROUP BY cleaned
ORDER BY cleaned;
```

Expected result:

| cleaned | row_count |
| --- | ---: |
| NULL | 2 |
| A1 | 2 |
| B2 | 1 |

The exact query and result were tested with SQLite 3.46.1.

## Why it works

The second argument to trim specifies a set of characters to remove from both ends, not a literal substring. Here it contains a space and a tab. NULLIF converts an empty cleaned string to SQL NULL. COUNT(*) counts every row, including rows with missing labels.

This is a read-only audit: no original values are overwritten. Inspect collisions before using cleaned labels as unique keys. Keep raw values for traceability.

## Limitations and practice

This expression does not remove internal spaces, newlines or every Unicode whitespace character. It does not normalize case. Only apply cleanup rules that match your identifier specification.

Try adding a label with an internal tab, a newline at the end, and a nonbreaking space. Predict the result, then extend the character set if appropriate. Add a HAVING count(*) > 1 clause to find collisions. These exercises are untested.

Reference: [SQLite core functions](https://sqlite.org/lang_corefunc.html).

[Practice in the TechByte playground]({{ '/playground/' | relative_url }}).
