---
title: "Python Counter.subtract: Reconcile signed stock differences"
description: "Keep shortages and surpluses visible when comparing inventory counts."
category: Python
layout: default
date: 2026-12-16 06:55:00 +0530
---

A stock reconciliation needs both positive and negative differences. Subtracting two Counter objects with the minus operator discards zero and negative counts. Use the mutating subtract method when shortages matter.

## Runnable example

```python
from collections import Counter

actual = Counter({"A": 5, "B": 2})
expected = {"A": 3, "B": 4, "C": 1}
delta = actual.copy()
delta.subtract(expected)

assert dict(delta) == {"A": 2, "B": -2, "C": -1}
assert dict(+delta) == {"A": 2}
assert dict(-delta) == {"B": 2, "C": 1}
print(dict(delta))
```

A has two extra units; B and C are short by two and one respectively. Unary plus retains positive counts; unary minus converts negative counts into positive shortage quantities. Copying first protects the original inventory snapshot.

## Limitations

This assumes integer counts and consistent product identifiers. Validate input counts and normalize identifiers before reconciliation. Missing keys are treated as zero, which is inappropriate if missing means unknown. Zero entries may remain in the signed counter.

The three assertions were executed successfully. Exercise (not tested): add a product with matching counts and produce a report containing only nonzero differences.

Practice in the [Python playground]({{ '/playground/' | relative_url }}). See the [official Counter documentation](https://docs.python.org/3/library/collections.html#collections.Counter).
