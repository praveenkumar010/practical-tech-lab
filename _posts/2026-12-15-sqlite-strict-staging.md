---
title: "SQLite STRICT tables: Validate inventory staging types"
description: "Use strict typing and check constraints to reject malformed inventory quantities."
category: SQL
layout: default
date: 2026-12-15 06:55:00 +0530
---

SQLite normally permits flexible storage types. A staging table can use STRICT mode (SQLite 3.37 or newer) to catch incompatible values before moving data into production.

## Runnable example

```python
import sqlite3

c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE staging (sku TEXT PRIMARY KEY, qty INTEGER NOT NULL CHECK(qty>=0)) STRICT")
c.execute("INSERT INTO staging VALUES (?,?)", ("A", "12"))
assert c.execute("SELECT qty,typeof(qty) FROM staging").fetchone() == (12, "integer")

for x in ["oops", -1]:
    try:
        c.execute("INSERT INTO staging VALUES (?,?)", ("B", x))
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError("Expected rejection")
```

The first insert succeeds because SQLite can losslessly convert the string "12" to an integer. The text "oops" fails the type requirement; -1 fails the CHECK constraint. All three checks passed with SQLite 3.46.1.

## Why use both constraints?

STRICT controls storage types, not business meaning. NOT NULL rejects missing quantities and CHECK rejects negative quantities. Parameter binding keeps input values separate from SQL syntax.

## Limitations and exercises

STRICT does not reject every string supplied to an integer column: lossless coercion is allowed. If the original input must be an integer, validate it before binding. This example uses an in-memory database; production imports need transaction handling and a policy for rejected records. Try NULL, duplicate SKUs and a fractional quantity, then add a rejection log. These extensions are untested.

Practice in the [playground]({{ '/playground/' | relative_url }}). See the [SQLite STRICT table documentation](https://sqlite.org/stricttables.html).
