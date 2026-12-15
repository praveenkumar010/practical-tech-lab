---
title: "Python itemgetter: Sort tickets by team and priority"
description: "Use a tuple sort key to order structured records without changing the input."
category: Python
layout: default
date: 2026-12-15 17:00:00 +0530
---

A support dashboard needs tickets grouped by team, then ordered by priority number (1 means most urgent). Instead of sorting twice, use a single composite key.

## Runnable example

```python
from operator import itemgetter

rows = [('B', 2, 'z'), ('A', 3, 'y'), ('A', 1, 'x')]
ordered = sorted(rows, key=itemgetter(0, 1))
assert ordered == [('A', 1, 'x'), ('A', 3, 'y'), ('B', 2, 'z')]
assert rows[0] == ('B', 2, 'z')
```

Both assertions passed. The first field is compared first; the second breaks ties. The third field is not part of the key. Python sorting is stable, so equal keys retain their original order. The original list remains unchanged because sorted creates a new list.

## When to use it

For tuple records, itemgetter(0, 1) is equivalent to a key function returning the first two fields. For dictionaries, use field names instead of positions. Prefer a named function when you need validation or more complicated business rules.

Sorting takes O(n log n) time in the worst case and the new list requires O(n) space. Missing dictionary keys or short tuples raise errors; mixed incomparable values can also fail. Validate records before sorting. The reverse option reverses the entire key ordering, not just one field.

## Exercise

Untested extension: add two tickets with identical team and priority, then verify that their original order is preserved. Next, implement a key that sorts team ascending and numeric priority descending.

[Python operator documentation](https://docs.python.org/3/library/operator.html#operator.itemgetter) · [Practice Python]({{ '/playground/' | relative_url }})
