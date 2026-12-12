---
title: "Python bisect: Look up discount tiers efficiently"
description: "Use binary search to find the applicable discount rate at exact spending thresholds."
category: Python
layout: default
date: 2026-12-12 14:55:00 +0530
---

A shop offers 0% below 100 units of spending, 5% from 100, and 10% from 500. The rate applies to the entire purchase, not just the portion above a threshold. A long chain of conditions is unnecessary when thresholds are sorted.

## Build the lookup

Use Python 3 with no third-party packages. Amounts here are nonnegative integers in a consistent currency unit.

```python
from bisect import bisect_right

thresholds = [0, 100, 500]
rates = [0, 5, 10]

def rate(total):
    if total < 0:
        raise ValueError("negative total")
    return rates[bisect_right(thresholds, total) - 1]

assert [rate(x) for x in [0, 99, 100, 499, 500, 900]] == [
    0, 0, 5, 5, 10, 10
]
```

The core example passed locally. At 100, bisect_right returns index 2, because it inserts after an equal threshold. Subtracting one selects index 1, which contains the 5% rate. At 499 it still selects index 1; at 500 it selects index 2.

## Why binary search?

A linear scan examines up to every threshold. Binary search needs O(log n) comparisons on a sorted list. The lookup uses constant auxiliary space. For three tiers, readability matters more than speed; the technique becomes useful with many stable thresholds and repeated queries.

Keep the lists aligned, ensure thresholds are strictly increasing and start at zero. Validate configuration once before accepting requests. Inserting into a Python list is still O(n), so this is not necessarily ideal for frequently changing tiers. Do not mutate the lists during concurrent lookups. For actual currency calculations, use integer minor units or Decimal with an explicit rounding policy.

## Exercises

- Add a 15% tier at 1000 and test 999, 1000 and 1001.
- Add a configuration validator that rejects duplicate thresholds and mismatched list lengths.
- Compare the lookup with a linear scan over 10,000 thresholds using timeit.

Exercises are untested. Reference: [Python bisect documentation](https://docs.python.org/3/library/bisect.html).

[Explore more practical guides]({{ '/' | relative_url }}#guides).
