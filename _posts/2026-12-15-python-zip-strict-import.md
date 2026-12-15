---
title: "Python zip strict: Detect mismatched inventory columns"
description: "Reject unequal SKU and quantity lists before importing inventory."
category: Python
layout: default
date: 2026-12-15 06:55:00 +0530
---

An inventory export sometimes arrives as two separate lists. Ordinary zip silently stops at the shorter list, which can hide missing quantities. Python 3.10 added strict mode to detect this mistake.

## Reproduce the problem

`list(zip(["A", "B"], [2]))` returns only `[("A", 2)]`. SKU B disappears.

## Validate before writing

```python
assert list(zip(["A", "B"], [2, 3], strict=True)) == [("A", 2), ("B", 3)]

try:
    list(zip(["A", "B"], [2], strict=True))
except ValueError:
    print("Column lengths differ")
else:
    raise AssertionError("Expected mismatch")
```

Expected output: `Column lengths differ`. Both checks passed in local Python testing.

The strict iterator raises when it discovers unequal lengths, not necessarily when it is created. Materialize the pairs before performing writes so a late mismatch cannot leave a partially imported batch. For large streams, use a database transaction instead of holding all pairs in memory.

## Limitations and exercises

Equal lengths do not prove correct ordering, unique SKUs or valid quantities. Validate those independently. Try reversing the mismatch, testing two empty lists and rejecting negative quantities. These extensions are untested.

Practice in the [playground]({{ '/playground/' | relative_url }}). Read the [Python zip documentation](https://docs.python.org/3/library/functions.html#zip).
