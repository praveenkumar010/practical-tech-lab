---
layout: default
title: "SQLite instr and substr: Split imported identifiers safely"
description: "Separate prefix and payload at the first colon while flagging malformed identifiers."
category: SQL
date: 2026-12-16 00:00:00 +0530
---

An imported identifier such as EU:42 contains a region and a payload. Splitting blindly can turn malformed identifiers into misleading values. Locate the delimiter first, then validate its position.

```sql
CREATE TABLE imports(code TEXT);
INSERT INTO imports VALUES
  ('EU:42'), ('US:7:extra'), ('bad'),
  (':9'), ('EU:'), (NULL);

WITH located AS (
  SELECT code, instr(code, ':') AS pos FROM imports
)
SELECT code,
  CASE WHEN pos > 1 AND pos < length(code)
       THEN substr(code, 1, pos - 1) END AS region,
  CASE WHEN pos > 1 AND pos < length(code)
       THEN substr(code, pos + 1) END AS payload
FROM located;
```

Expected rows (order is not guaranteed):

| code | region | payload |
| --- | --- | --- |
| EU:42 | EU | 42 |
| US:7:extra | US | 7:extra |
| bad | NULL | NULL |
| :9 | NULL | NULL |
| EU: | NULL | NULL |
| NULL | NULL | NULL |

SQLite uses one-based character positions. The instr function returns zero when no match exists and NULL for a NULL input. The CASE expressions accept only a delimiter with content on both sides. The second substring deliberately preserves subsequent colons. All six sample rows were checked locally with SQLite 3.46.1.

### Limitations

This is a first-delimiter split, not a CSV parser or a validator for numeric payloads. Whitespace-only regions are accepted. If a single colon is mandatory, add a check for additional colons. For stable report ordering, use an explicit primary key and ORDER BY.

### Exercise

Extend the query with a status column that distinguishes missing input from malformed input. Add a test for a whitespace-only region. These extensions are untested.

See the [SQLite core functions reference](https://www.sqlite.org/lang_corefunc.html) and practice in the [SQL playground]({{ '/playground/' | relative_url }}).
