---
title: "Python pairwise: Calculate usage from consecutive meter readings"
description: "Calculate interval consumption and flag meter resets using itertools.pairwise."
category: Python
layout: default
date: 2026-12-15 03:03:00 +0530
---

Cumulative meter readings are not interval consumption. Subtract each previous reading from the next, but flag a decreasing counter rather than reporting negative usage.

Python 3.10 or newer:

```python
from itertools import pairwise

def usage(readings):
    return [b-a if b>=a else None for a,b in pairwise(readings)]

print(usage([100,104,104,2,5]))
# [4, 0, None, 3]

assert usage([100,104,104,2,5]) == [4,0,None,3]
assert usage([]) == usage([1]) == []
```

Each pair overlaps the preceding pair by one reading. Equal readings mean zero consumption; None marks an interval that cannot be interpreted safely. The assertions passed in Python.

Supply readings in chronological order, from one meter and in consistent units. A decrease may indicate rollover, replacement or corrupt data; this example does not reconstruct missing consumption. Missing readings and timestamps require separate validation. Runtime is linear and the returned list uses linear space.

Exercise: accept timestamp-reading pairs, return each interval's ending timestamp alongside its usage, and reject out-of-order timestamps. Try a reset and a missing reading.

Reference: [Python itertools documentation](https://docs.python.org/3/library/itertools.html#itertools.pairwise). Practice in the [Python playground]({{ '/playground/' | relative_url }}).
