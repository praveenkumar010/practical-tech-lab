---
layout: default
title: "Python CSV DictWriter: Enforce export column names"
description: "Export predictable CSV columns and catch unexpected dictionary keys."
category: Python
date: 2026-12-13 04:00:00 +0530
---

An API export can silently become incompatible with a spreadsheet when a developer renames a dictionary key. Define the output columns explicitly instead of relying on dictionary iteration order.

## Reproduce the export

Run with Python 3.8 or newer. StringIO keeps the demonstration in memory.

```python
import csv
import io

s = io.StringIO()
w = csv.DictWriter(s, fieldnames=["id", "status"])
w.writeheader()
w.writerow({"id": 1, "status": "open"})
assert s.getvalue().splitlines() == ["id,status", "1,open"]

try:
    w.writerow({"id": 2, "state": "closed"})
except ValueError:
    print("Unexpected column rejected")
else:
    raise AssertionError("Expected a schema error")
```

The output has the header id,status followed by 1,open. The second record fails because state is not a declared column. DictWriter defaults to extrasaction="raise"; choosing "ignore" instead would discard unexpected fields.

## Missing fields are different

DictWriter fills absent fields using restval, which defaults to an empty string. If status is mandatory, validate required keys before writing. Also validate types and allowed values: a CSV writer does not enforce business rules.

For real files, open the destination with encoding="utf-8" and newline="" and use a context manager. Validate all records before publishing a final file if partial exports are unacceptable. Spreadsheet applications may interpret untrusted cell values as formulas; apply an export policy appropriate to the target application.

## Exercises

- Add a required email column and reject records without it.
- Compare extrasaction="ignore" with the default using a misspelled key.
- Export to a temporary file and replace the final report only after validation.

The core example was tested locally; the file integration and exercises are untested.

Reference: [Python csv documentation](https://docs.python.org/3/library/csv.html). Return to the [tutorial library]({{ '/' | relative_url }}).
