---
title: "SQL INSERT, UPDATE and DELETE basics"
description: "Practice sql insert, update and delete basics with examples and exercises."
category: SQL
layout: default
date: 2027-01-01 16:00:00 +0530
level: Beginner
prerequisite: SELECT and WHERE
---

## Create a disposable table
These statements modify data. Use a practice database.
~~~sql
CREATE TABLE tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL, done INTEGER NOT NULL);
INSERT INTO tasks VALUES (1, 'Read', 0), (2, 'Practice', 0);
~~~
## Update a row
~~~sql
UPDATE tasks SET done = 1 WHERE id = 1;
SELECT id, title, done FROM tasks ORDER BY id;
~~~
Expected rows: (1, 'Read', 1), (2, 'Practice', 0). Omitting WHERE updates every row.

## Delete a row
~~~sql
DELETE FROM tasks WHERE id = 2;
SELECT id, title, done FROM tasks ORDER BY id;
~~~
Expected row: (1, 'Read', 1). Omitting WHERE deletes every row. Before modifying important data, inspect matching rows with SELECT, use an appropriate transaction and verify your backup and recovery process.

## Practice
Add (3, 'Review', 0), set its done value to 1, then select all rows.

<details><summary>Show example statements</summary>

~~~sql
INSERT INTO tasks VALUES (3, 'Review', 0);
UPDATE tasks SET done = 1 WHERE id = 3;
SELECT id, done FROM tasks ORDER BY id;
~~~
Expected rows: (1, 1), (3, 1).
</details>

Return to the [SQL learning path]({{ '/learn/' | relative_url }}#sql).
