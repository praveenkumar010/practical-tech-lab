---
title: "SQLite zeroblob: Reserve a fixed-size binary payload and write a chunk"
description: "Use zeroblob and Python blobopen to update a fixed-size binary record without rebuilding the entire value."
category: SQL
layout: default
date: 2026-12-16 16:50:00 +0530
---

Suppose a local data logger receives an eight-byte record in pieces. Instead of constructing a new binary value for every piece, reserve a fixed-size BLOB and write at a known offset. This is useful when the final size is known before all bytes arrive.

## Reserve and inspect the record

Run the following complete example with Python 3.11 or later. It uses an in-memory SQLite database, so no existing files are changed.

```python
import sqlite3

c = sqlite3.connect(":memory:")
c.execute("CREATE TABLE payloads(id INTEGER PRIMARY KEY, data BLOB NOT NULL)")
c.execute("INSERT INTO payloads VALUES (?, zeroblob(?))", (1, 8))

assert c.execute(
    "SELECT length(data), hex(data) FROM payloads"
).fetchone() == (8, "0000000000000000")

b = c.blobopen("payloads", "data", 1)
b.seek(2)
b.write(b"ABC")
b.close()

assert c.execute(
    "SELECT hex(data) FROM payloads"
).fetchone() == ("0000414243000000",)
c.commit()
c.close()
```

Both assertions were executed successfully against SQLite 3.46.1. The first confirms that the reserved value contains eight zero bytes. The second confirms that ASCII A, B and C occupy offsets 2, 3 and 4; the other bytes remain unchanged.

## Why this works

- zeroblob(8) creates a BLOB of eight zero bytes, not eight text characters.
- The third argument to blobopen is the rowid. Here the INTEGER PRIMARY KEY aliases that rowid.
- seek uses zero-based byte offsets. The write replaces existing bytes; it does not insert or append.
- Parameter binding keeps values separate from SQL syntax.

## Production limitations

The incremental BLOB API cannot resize a value and does not work on WITHOUT ROWID tables. An out-of-bounds write fails. Use a context manager for the BLOB handle in production so it closes even if a write raises an exception. Commit only after the complete record has been validated, and roll back on failure. A zero byte may be valid data, so track completeness separately rather than treating zeros as missing. Validate size limits before reserving storage; this is not a way to bypass database size limits.

## Exercises (not executed)

1. Reserve twelve bytes and write two non-overlapping chunks. Predict the hexadecimal result before running the query.
2. Try writing three bytes at offset seven in the original eight-byte record. Catch the exception and roll back.
3. Add a separate received-byte count and decide how to detect overlapping chunks without double-counting.

Try the SQL-only expressions in the [TechByte playground]({{ '/playground/' | relative_url }}); use local Python for blobopen.

References: [SQLite core functions](https://www.sqlite.org/lang_corefunc.html#zeroblob), [Python sqlite3 Blob objects](https://docs.python.org/3/library/sqlite3.html#blob-objects).
