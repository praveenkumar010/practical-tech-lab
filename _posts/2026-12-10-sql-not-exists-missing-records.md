---
layout: default
title: "SQL NOT EXISTS: Find Courses With No Enrollments"
description: "Use a correlated subquery to find missing records and avoid the NULL trap in NOT IN."
category: SQL
date: 2026-12-10 14:00:00 +0530
---

Finding records that have no matching entry is a common reporting task. For example, a training platform may need to identify courses nobody has enrolled in.

## 1. Create a reproducible SQLite dataset

Run these statements in a fresh SQLite database:

```sql
CREATE TABLE courses (
    id INTEGER PRIMARY KEY,
    name TEXT
);
CREATE TABLE enrollments (
    course_id INTEGER
);
INSERT INTO courses VALUES
    (1, 'Python'), (2, 'SQL'), (3, 'Git');
INSERT INTO enrollments VALUES (1), (1), (NULL);
```

The duplicate enrollment represents two registrations. The NULL is deliberately included to demonstrate a data-quality issue; a production schema should enforce appropriate constraints.

## 2. Find courses without a matching enrollment

```sql
SELECT c.id, c.name
FROM courses c
WHERE NOT EXISTS (
    SELECT 1
    FROM enrollments e
    WHERE e.course_id = c.id
)
ORDER BY c.id;
```

Expected result:

| id | name |
| --- | --- |
| 2 | SQL |
| 3 | Git |

For each course, the inner query asks whether at least one matching enrollment exists. NOT EXISTS keeps the course only when there is no match. SELECT 1 is conventional because the existence of a row matters, not its selected values. Duplicate matches do not duplicate the output.

## 3. Understand the NULL trap

Compare this query:

```sql
SELECT id
FROM courses
WHERE id NOT IN (
    SELECT course_id FROM enrollments
);
```

It returns no rows for this dataset. SQL uses three-valued logic: comparing a nonmatching ID with NULL produces UNKNOWN rather than TRUE. WHERE retains only TRUE conditions.

Filtering NULL values from the subquery fixes this particular NOT IN example, but NOT EXISTS expresses the missing-match requirement directly.

## 4. Consider performance and data quality

For a larger database, consider an index:

```sql
CREATE INDEX idx_enrollment_course
ON enrollments(course_id);
```

Use EXPLAIN QUERY PLAN in SQLite to inspect the chosen plan. An index is not a guarantee of faster execution: table size, data distribution and write overhead matter. In production, consider a NOT NULL foreign key and enable foreign key enforcement in SQLite.

## Exercises

1. Insert an enrollment for SQL and predict the remaining result.
2. Remove all enrollments and verify that every course is returned.
3. Rewrite the query with LEFT JOIN and IS NULL, using a non-null matching key.
4. Add a status column and find courses without any active enrollment.

Verification: three SQLite checks passed for the original NOT EXISTS result, the NOT IN NULL behavior and an empty enrollment table. Index performance and the other exercises were not tested.

## Further reading

- [SQLite expression documentation](https://www.sqlite.org/lang_expr.html)
- [SQLite query planning](https://www.sqlite.org/queryplanner.html)
- [Explore more TechByte guides]({{ '/' | relative_url }}#guides)
