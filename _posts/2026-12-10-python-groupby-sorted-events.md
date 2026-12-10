---
title: "Python groupby: Summarize consecutive service states"
description: "Use itertools.groupby to compress consecutive monitoring events without confusing runs with global counts."
category: Python
layout: default
date: 2026-12-10 22:57:00 +0530
---

A health monitor emits a state for each check. Instead of storing a dashboard row for every check, summarize consecutive identical states. A service that goes up, down, then up again must retain both up periods.

## Count consecutive runs

Python 3 includes itertools in the standard library.

```python
from itertools import groupby

def runs(events):
    return [(key, sum(1 for _ in group))
            for key, group in groupby(events)]

print(runs(["up", "up", "down", "up"]))
# [('up', 2), ('down', 1), ('up', 1)]
```

The group iterator yields items until the key changes. Counting consumes that iterator before moving to the next group. Unlike Counter, groupby does not merge separated occurrences. Do not sort chronological monitoring events: sorting would destroy the outage sequence.

## Cost and limitations

For n states and r runs, this takes O(n) time and O(r) output space. The grouping iterator itself does not need to store all input. The returned list can still grow to n entries when every state changes. Counts are observations, not elapsed seconds; irregular sampling requires timestamps. Missing checks should be represented explicitly rather than silently treated as healthy.

For large inputs, replace the list comprehension with a generator expression if the consumer can process one run at a time. That variation was not separately tested.

## Practice

1. Verify an empty stream returns an empty list.
2. Add an unknown state between two up states and check that the runs remain separate.
3. Extend the function to return only down runs, without merging them.
4. Design a timestamp-based duration report and decide how to handle the final observation.

The core function was tested with mixed, empty and single-state input.

Reference: [Python itertools documentation](https://docs.python.org/3/library/itertools.html#itertools.groupby).

Related: [Python frequency maps]({{ '/guides/python-dictionary-frequency-map/' | relative_url }}).
