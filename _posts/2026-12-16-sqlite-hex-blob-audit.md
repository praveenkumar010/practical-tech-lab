---
title: "SQLite hex: Inspect binary payloads without confusing text and bytes"
description: "Audit binary payloads with hex, length and typeof while preserving missing values."
category: SQL
layout: default
date: 2026-12-16 09:04:00 +0530
---

Binary device payloads can contain zero bytes or bytes that are not valid text. SQLite's hex function renders bytes as readable hexadecimal, but a hexadecimal string alone does not prove the original value was a BLOB.

## Runnable example

```sql
SELECT hex(x'00FF') AS payload_hex,
       length(x'00FF') AS byte_count,
       typeof(x'00FF') AS storage_class,
       hex('AB') AS text_hex,
       hex(NULL) AS missing_hex;
```

Expected result:

| payload_hex | byte_count | storage_class | text_hex | missing_hex |
| --- | --- | --- | --- | --- |
| 00FF | 2 | blob | 4142 | empty string |

The BLOB contains two bytes. The text AB is encoded as bytes before hexadecimal conversion. NULL becomes an empty string in this function, so use CASE WHEN payload IS NULL THEN NULL ELSE hex(payload) END when missing and empty payloads must remain distinguishable.

## Limitations

For BLOBs length counts bytes; for text it counts Unicode code points before the first NUL. Hex doubles the byte representation length and is neither encryption nor a checksum. Avoid displaying sensitive payloads in logs. Numeric arguments are converted to text before hexadecimal encoding, not to their machine binary representation.

The result row was verified on SQLite 3.46.1. Exercise (not tested): create a table with NULL, x'' and x'00' payloads; compare typeof, length and the NULL-preserving CASE expression.

Try the [SQL playground]({{ '/playground/' | relative_url }}). Reference: [SQLite core functions](https://www.sqlite.org/lang_corefunc.html).
