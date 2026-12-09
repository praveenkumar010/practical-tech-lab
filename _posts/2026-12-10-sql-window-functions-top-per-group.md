---
layout: default
title: "SQL Window Functions: Find the Top Two Scores per Team"
description: "Use ROW_NUMBER, DENSE_RANK and a common table expression to rank records within groups and handle tied scores in SQLite."
category: SQL
date: 2026-12-10 02:55:00 +0530
---

Imagine you need to select two players from each team based on their scores. A normal LIMIT 2 selects only two rows from the entire result. Window functions let you rank rows separately within each team.

## Create a small dataset

Run this in a fresh SQLite database (SQLite 3.25 or newer supports window functions).

```sql
CREATE TABLE scores (
    id INTEGER PRIMARY KEY,
    team TEXT,
    points INTEGER
);

INSERT INTO scores VALUES
    (1, 'A', 90),
    (2, 'A', 90),
    (3, 'A', 70),
    (4, 'B', 80),
    (5, 'B', 60);
```

## Rank each team independently

```sql
SELECT id, team, points,
       ROW_NUMBER() OVER (
           PARTITION BY team ORDER BY points DESC, id
       ) AS position,
       DENSE_RANK() OVER (
           PARTITION BY team ORDER BY points DESC
       ) AS score_rank
FROM scores
ORDER BY team, position;
```

Expected output:

| id | team | points | position | score_rank |
| --- | --- | --- | --- | --- |
| 1 | A | 90 | 1 | 1 |
| 2 | A | 90 | 2 | 1 |
| 3 | A | 70 | 3 | 2 |
| 4 | B | 80 | 1 | 1 |
| 5 | B | 60 | 2 | 2 |

PARTITION BY starts a new ranking for every team. Unlike GROUP BY, it keeps individual rows. ROW_NUMBER assigns a unique position; the id tie-breaker makes the selection deterministic. DENSE_RANK gives equal scores equal ranks without skipping the next rank. Notice that we deliberately omit id from the DENSE_RANK ordering so equal scores remain tied.

## Select exactly two players per team, when available

```sql
WITH ranked AS (
    SELECT id, team, points,
           ROW_NUMBER() OVER (
               PARTITION BY team ORDER BY points DESC, id
           ) AS position
    FROM scores
)
SELECT id, team, points
FROM ranked
WHERE position <= 2
ORDER BY team, position;
```

The selected IDs are 1, 2, 4 and 5. A team with fewer than two players contributes only its available rows.

The common table expression (CTE) calculates the position before the outer query filters it. In SQLite you cannot put a window function directly in WHERE.

## Choose the correct tie policy

If you want the top two distinct score levels instead of at most two players, use DENSE_RANK ordered only by points and filter its result in the outer query. Team A would then include player 3 as well, because 70 is its second distinct score.

For real data, decide how to handle missing scores before ranking. This example assumes valid non-null scores. Large tables may require indexes and query-plan analysis; no performance benchmark is claimed here.

## Practice exercises

1. Add a third team with just one player and predict the selected IDs.
2. Add another player with 90 points to team A. Compare ROW_NUMBER and DENSE_RANK.
3. Modify the CTE to select the lowest score per team, breaking ties by id.
4. Try RANK instead of DENSE_RANK and explain the gap after a tie.

The ranking and top-two logic were checked against the sample data in SQLite 3.46.1. The exercises and large-dataset performance have not been tested.

## Further reading

- [SQLite window functions documentation](https://www.sqlite.org/windowfunctions.html)
- [SQL GROUP BY and HAVING]({{ '/guides/sql-group-by-having-vs-where/' | relative_url }})
- [SQL LEFT JOIN customer order summary]({{ '/guides/sql-left-join-customer-order-summary/' | relative_url }})
