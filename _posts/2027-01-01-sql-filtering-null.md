---
title: "SQL filtering and NULL values"
description: "Practice sql filtering and null values with examples and exercises."
category: SQL
layout: default
date: 2027-01-01 16:00:00 +0530
level: Beginner
prerequisite: SELECT and basic WHERE
---

## Create sample data
Run this setup in a fresh SQLite database or the [SQL playground]({{ '/playground/' | relative_url }}).
~~~sql
CREATE TABLE orders (id INTEGER PRIMARY KEY, city TEXT, amount INTEGER);
INSERT INTO orders VALUES (1, 'Pune', 500), (2, 'Mysuru', 300),
                          (3, NULL, 700), (4, 'Pune', 200);
~~~
## Combine conditions
~~~sql
SELECT id, amount FROM orders
WHERE city = 'Pune' AND amount >= 300
ORDER BY id;
~~~
Expected row: (1, 500). AND requires both conditions; OR matches when at least one is true. Parentheses make mixed conditions clear.

## Find missing values
~~~sql
SELECT id FROM orders WHERE city IS NULL ORDER BY id;
~~~
Expected row: (3). NULL represents an unknown or missing value. Use IS NULL or IS NOT NULL: comparison using = NULL yields unknown, not true.

## Practice
1. Find orders with a known city and amount below 400.
2. Find orders from Pune or Mysuru, ordered by id.

<details><summary>Show sample answers</summary>

~~~sql
SELECT id FROM orders WHERE city IS NOT NULL AND amount < 400 ORDER BY id;
SELECT id FROM orders WHERE city IN ('Pune', 'Mysuru') ORDER BY id;
~~~
Results: IDs 2 and 4; then IDs 1, 2 and 4.
</details>

Return to the [SQL learning path]({{ '/learn/' | relative_url }}#sql).
