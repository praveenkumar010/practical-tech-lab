---
title: "Python heapq: Find the top K error messages"
description: "Rank recurring error messages with Counter and heapq, handle ties consistently, and avoid sorting every distinct message when K is small."
category: Python
layout: default
date: 2026-12-10 18:55:00 +0530
---

A support dashboard may receive thousands of distinct error messages but have room for only five. Counting is the first step; selecting the most frequent entries without sorting the entire dictionary is the second.

## Build a small ranking function

Use Python 3 and its standard library. Assume each input string is already a normalized event label, such as ERROR:TIMEOUT, rather than a raw log line containing a timestamp.

```python
import heapq
from collections import Counter

def top_errors(events, k):
    if k <= 0:
        return []
    counts = Counter(e for e in events if e.startswith("ERROR:"))
    return heapq.nsmallest(
        k, counts.items(),
        key=lambda pair: (-pair[1], pair[0])
    )

events = ["ERROR:B", "ERROR:A", "ERROR:B", "INFO:X"]
print(top_errors(events, 2))
# [('ERROR:B', 2), ('ERROR:A', 1)]
```

The ranking key is a tuple: negative frequency first, message second. A count of 2 becomes -2, which sorts before -1. When counts match, alphabetical order breaks the tie. Using nsmallest with this key therefore returns the highest counts first.

## Why not sort everything?

For u distinct error labels, sorting all entries takes O(u log u) time. When 0 < k < u and k is small, heap selection takes O(u log(k+1)) time and O(k) extra selection space. Counting n events takes expected O(n) time and O(u) memory, assuming bounded label lengths and ordinary hash behavior. The overall memory requirement is still O(u); this is not a constant-memory streaming frequency algorithm.

For large k, a full sort may be simpler and faster. Python's heapq implementation can also choose sorting in some cases. Benchmark with your actual data before optimizing.

## Test the edge cases

```python
assert top_errors(
    ["ERROR:B", "ERROR:A", "ERROR:B", "INFO:X"], 2
) == [("ERROR:B", 2), ("ERROR:A", 1)]
assert top_errors(["ERROR:B", "ERROR:A"], 1) == [("ERROR:A", 1)]
assert top_errors([], 3) == []
assert top_errors(["ERROR:A"], 0) == []
```

All four assertions passed in a local Python execution during preparation.

## Limitations and exercises

Raw logs may contain unique request IDs, timestamps or personal data. Normalize them into approved error categories before counting, and do not publish sensitive log contents. The function expects strings and an integer k; it does not validate arbitrary input types.

Try these extensions (not separately tested):

- Request ten entries from a dataset with only two error categories; predict the output.
- Compare the result with sorted(counts.items(), key=lambda pair: (-pair[1], pair[0]))[:k] for positive k.
- Generate synthetic events with varying numbers of distinct labels and use timeit to compare heap selection with sorting.
- Accept a generator of normalized events rather than loading a whole file into a list.

## Further reading

- [Python heapq documentation](https://docs.python.org/3/library/heapq.html#heapq.nsmallest)
- [Python Counter documentation](https://docs.python.org/3/library/collections.html#collections.Counter)
- [Build a frequency map with a dictionary]({{ '/guides/python-dictionary-frequency-map/' | relative_url }})
