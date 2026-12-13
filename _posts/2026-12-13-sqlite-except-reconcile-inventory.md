---
title: "SQLite EXCEPT: Reconcile expected and scanned inventory"
description: "Find missing and unexpected item identifiers with two set differences, and understand why duplicates require a separate check."
category: SQL
layout: default
date: 2026-12-13 18:50:00 +0530
---

A warehouse manifest says which items should arrive. A scanner records which items actually arrived. Comparing total row counts is not enough: one missing item and one unexpected item can cancel each other out.

## Build a reproducible example

Run this in a fresh SQLite database or the [SQL playground]({{ '/playground/' | relative_url }}).

```sql
CREATE TABLE expected (item_id TEXT NOT NULL);
CREATE TABLE scanned (item_id TEXT NOT NULL);
INSERT INTO expected VALUES ('A1'), ('B2'), ('C3');
INSERT INTO scanned VALUES ('A1'), ('A1'), ('C3'), ('D4');
```

## Find missing items

```sql
SELECT item_id FROM expected
EXCEPT
SELECT item_id FROM scanned
ORDER BY item_id;
```

Expected result: B2. EXCEPT returns distinct rows from its left query that do not appear in its right query.

## Find unexpected items

Reverse the direction:

```sql
SELECT item_id FROM scanned
EXCEPT
SELECT item_id FROM expected
ORDER BY item_id;
```

Expected result: D4. Both directions matter; a clean missing-items report alone does not establish that the shipment matches.

## Detect repeated scans separately

```sql
SELECT item_id, COUNT(*) AS scans
FROM scanned
GROUP BY item_id
HAVING COUNT(*) > 1
ORDER BY item_id;
```

Expected result: A1, 2. EXCEPT removes duplicates, so it cannot tell whether an item was scanned twice. If identifiers represent product types rather than individually serialized units, compare grouped quantities instead.

## Operational limitations

Use a consistent snapshot of both datasets when scans are still arriving. Normalize identifiers according to the business rules before comparison; do not blindly lowercase case-sensitive serial numbers. Both queries in a compound SELECT must return the same number of columns. SQLite treats NULL values as equal for compound-query duplicate comparison; the NOT NULL constraints here avoid ambiguous missing identifiers.

## Practice

1. Insert B2 into scanned and predict the missing-items result.
2. Remove D4 and confirm the unexpected-items report becomes empty.
3. Add a second C3 scan and extend the duplicate report to show only counts greater than two.

The SQL examples have not been executed in this publishing environment; the outputs above are reasoned expectations.

Reference: [SQLite compound SELECT documentation](https://www.sqlite.org/lang_select.html#compound_select_statements).
