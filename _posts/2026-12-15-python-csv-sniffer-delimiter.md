---
title: "Python CSV Sniffer: Detect delimiters before importing stock"
description: "Detect comma, semicolon or tab separated inventory files and validate their headers."
category: Python
layout: default
date: 2026-12-15 12:00:00 +0530
---

A supplier sends stock exports with different delimiters. Instead of assuming commas, inspect a sample and restrict the possible delimiters.

## Runnable example (Python 3)

```python
import csv
import io

sample = "sku;qty\nA1;2\nB2;3\n"
dialect = csv.Sniffer().sniff(sample, delimiters=",;\t")
reader = csv.DictReader(io.StringIO(sample), dialect=dialect)
if reader.fieldnames != ["sku", "qty"]:
    raise ValueError("Unexpected columns")
rows = list(reader)
assert dialect.delimiter == ";"
assert rows == [{"sku": "A1", "qty": "2"},
                {"sku": "B2", "qty": "3"}]
print(rows)
```

The delimiter and parsed rows were tested successfully. Quantities remain strings: convert and validate them before updating inventory.

## Using a real file

Read a bounded sample, rewind the file with seek(0), and pass the detected dialect to DictReader. Open text CSV files with newline="" and an explicitly agreed encoding. Catch csv.Error from detection and ask for a known delimiter rather than silently guessing. This file-handling variation is untested here.

Sniffer is heuristic, not a guarantee. Short or inconsistent samples can mislead it. Header checks alone do not validate row widths, missing values, duplicate SKUs or quantities. Reject malformed rows before committing any database changes.

## Practice

Try a tab-separated fixture, then a quoted product name containing a semicolon. Add validation for nonnegative integer quantities and reject rows with missing or extra fields. These exercises are untested.

Reference: [Python CSV documentation](https://docs.python.org/3/library/csv.html).

[Practice in the TechByte playground]({{ '/playground/' | relative_url }}).
