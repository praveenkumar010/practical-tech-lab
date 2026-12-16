---
title: "Python heapq.merge: Combine sorted event streams without loading every event"
description: "Merge timestamp-ordered streams lazily and handle equal timestamps predictably."
category: Python
layout: default
date: 2026-12-16 20:00:00 +0530
---

Two services export events in timestamp order. You need a single chronological stream for a report, but concatenating and sorting all records can consume unnecessary memory.

## Merge two streams

Use Python 3.5 or newer (the key argument was added in 3.5). Each tuple contains an integer timestamp and a synthetic event label.

```python
import heapq

a = [(1, 'a'), (4, 'b')]
b = [(2, 'c'), (4, 'd')]
assert list(heapq.merge(a, b, key=lambda x: x[0])) == [
    (1, 'a'), (2, 'c'), (4, 'b'), (4, 'd')
]
assert list(heapq.merge([], a, key=lambda x: x[0])) == a
```

Both assertions passed locally. The merge yields the smallest available timestamp, then advances only the corresponding input. Equal keys retain input stream order, so the event from a appears before the event from b at timestamp 4.

## Use it with large exports

Pass iterators that read and parse one record at a time, and consume the result in a loop rather than converting it to a list. For k nonempty streams and n total records, the merge uses O(k) auxiliary memory and O(n log(k+1)) time, excluding input parsing and output storage. The example uses lists only to make the test reproducible.

Every input must already be sorted by the same key. The merge does not validate ordering or remove duplicates. Convert timestamps to a common time basis before comparing them. For descending inputs, use reverse=True consistently. For a live stream, waiting for the next record can block progress; this is not a distributed event-time watermark algorithm.

## Exercises (not separately tested)

- Add a third stream containing an event at timestamp 4 and predict the tie order.
- Replace a list with a generator and consume only the first two merged events using itertools.islice.
- Introduce an out-of-order event and design an input validator that raises an error rather than silently producing a misleading report.

Read the [heapq.merge reference](https://docs.python.org/3/library/heapq.html#heapq.merge) and try the [TechByte playground]({{ '/playground/' | relative_url }}).
