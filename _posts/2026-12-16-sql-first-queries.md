---
title: "Your first SQL queries: SELECT, WHERE and ORDER BY"
description: "Learn SQL from scratch using a tiny SQLite table, basic filtering, sorting and a practice exercise."
category: SQL
layout: default
date: 2026-12-16 00:00:00 +0530
level: Beginner
prerequisite: No prior SQL experience
---
SQL is a language for asking questions about structured data. This first lesson uses a table of books. You can run these statements in the [SQL playground]({{ '/playground/' | relative_url }}) or a fresh SQLite database.

## 1. Create a table and add data

```sql
CREATE TABLE books (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    price INTEGER NOT NULL
);
INSERT INTO books VALUES
    (1, 'Python Basics', 250),
    (2, 'SQL Starter', 180),
    (3, 'Web APIs', 320);
```

A table contains rows and columns. Each row here represents one book.

## 2. Choose columns with SELECT

```sql
SELECT title, price FROM books ORDER BY id;
```

This displays the title and price of all three books.

## 3. Filter and sort

```sql
SELECT title, price
FROM books
WHERE price >= 200
ORDER BY price DESC;
```

Expected rows:

| title | price |
|---|---:|
| Web APIs | 320 |
| Python Basics | 250 |

WHERE filters rows. ORDER BY sorts the result. DESC means descending order.

## 4. Practice independently

Write a query that returns books priced below 300, ordered from cheapest to most expensive.

<details><summary>Reveal an example solution</summary>

```sql
SELECT title, price
FROM books
WHERE price < 300
ORDER BY price ASC;
```

Expected rows: SQL Starter (180), then Python Basics (250).

</details>

## Next step

Continue with [filtering and NULL values]({{ '/guides/sql-filtering-null/' | relative_url }}), or return to the [SQL learning path]({{ '/learn/' | relative_url }}#sql). 
