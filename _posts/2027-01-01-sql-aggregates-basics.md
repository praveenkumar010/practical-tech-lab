---
title: "SQL aggregate functions and GROUP BY"
description: "Practice sql aggregate functions and group by with examples and exercises."
category: SQL
layout: default
date: 2027-01-01 16:00:00 +0530
level: Beginner
prerequisite: SELECT, WHERE and NULL
---

## Create sample data
~~~sql
CREATE TABLE sales (id INTEGER PRIMARY KEY, category TEXT, amount INTEGER);
INSERT INTO sales VALUES (1, 'Books', 100), (2, 'Books', 200),
                         (3, 'Pens', 50), (4, 'Pens', NULL);
~~~
## Summarize the table
~~~sql
SELECT COUNT(*), COUNT(amount), SUM(amount), AVG(amount) FROM sales;
~~~
Expected result: (4, 3, 350, about 116.67). COUNT(*) counts rows; COUNT(amount), SUM and AVG ignore NULL values.

## Summarize each group
~~~sql
SELECT category, COUNT(*) AS rows, SUM(amount) AS total
FROM sales GROUP BY category ORDER BY category;
~~~
Expected rows: ('Books', 2, 300), ('Pens', 2, 50). WHERE filters rows before grouping; HAVING filters groups after aggregation.

## Practice
Find categories whose sum is at least 100.

<details><summary>Show a solution</summary>

~~~sql
SELECT category, SUM(amount) AS total
FROM sales GROUP BY category HAVING SUM(amount) >= 100 ORDER BY category;
~~~
Expected row: ('Books', 300).
</details>

Return to the [SQL learning path]({{ '/learn/' | relative_url }}#sql).
