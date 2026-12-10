---
title: "SQL recursive CTEs: Explore a category hierarchy"
description: "Traverse parent-child rows in SQLite with depth tracking, cycle protection and a bounded recursive query."
category: SQL
layout: default
date: 2026-12-10 22:57:00 +0530
---

A product catalog often stores categories in one table, with each child pointing to its parent. A fixed number of joins cannot conveniently handle arbitrary nesting. A recursive common table expression can traverse the hierarchy.

## Create a reproducible SQLite example

Run these statements in a fresh SQLite database.

```sql
CREATE TABLE category(
    id INTEGER PRIMARY KEY,
    parent_id INTEGER,
    name TEXT
);
INSERT INTO category VALUES
    (1,NULL,'Tools'),
    (2,1,'Python'),
    (3,1,'SQL'),
    (4,2,'Testing'),
    (5,NULL,'Other');
```

## Find descendants of Tools

```sql
WITH RECURSIVE tree(id,name,depth,path) AS (
    SELECT id,name,0,printf('/%d/',id)
    FROM category WHERE id=1
    UNION ALL
    SELECT c.id,c.name,t.depth+1,t.path||c.id||'/'
    FROM category c
    JOIN tree t ON c.parent_id=t.id
    WHERE instr(t.path,printf('/%d/',c.id))=0
      AND t.depth<20
)
SELECT name,depth FROM tree ORDER BY depth,id;
```

Expected rows:

| name | depth |
| --- | ---: |
| Tools | 0 |
| Python | 1 |
| SQL | 1 |
| Testing | 2 |

The anchor selects the starting category. Each recursive step joins children to the current row. Depth increases by one. The path stores visited integer IDs with slash delimiters, so ID 2 does not accidentally match ID 12. The cycle check prevents revisiting an ancestor, and the depth bound limits exploration to 20 edges. The final ORDER BY produces level order, not depth-first order.

## Limitations and performance

The depth cap intentionally omits deeper descendants. A path check prevents looping but does not repair invalid data. This example assumes integer IDs and one parent per row. For production, consider an index on parent_id, foreign keys and validation against cycles. The path grows with depth; large hierarchies need benchmarking. SQLite's printf and instr syntax may need adaptation in other databases.

## Practice

1. Change the anchor to ID 2 and predict the rows.
2. Add a child beneath Testing and verify its depth.
3. Set Tools' parent to Testing to create a cycle in the disposable database; verify that the query terminates.
4. Compare query plans before and after indexing parent_id.

The main query and the cycle case were executed successfully in SQLite. The optional index exercise was not tested.

Reference: [SQLite WITH clause](https://www.sqlite.org/lang_with.html).

Related: [SQL running totals]({{ '/guides/sql-running-total-per-device/' | relative_url }}).
