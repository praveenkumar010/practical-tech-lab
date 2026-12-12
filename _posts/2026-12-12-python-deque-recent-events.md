---
title: "Python deque: Keep the last N events without growing memory"
description: "Build a bounded recent-event buffer using collections.deque and understand eviction, snapshots and memory limits."
category: Python
layout: default
date: 2026-12-12 09:00:00 +0530
---

A diagnostic tool often needs only the last few events before a failure. Appending every event to a list makes memory usage grow with the number of events. A bounded deque keeps a fixed number of entries instead.

## Build a recent-event buffer

Run this Python 3 example without installing packages.

```python
from collections import deque

q = deque(maxlen=3)
for x in ['a', 'b', 'c', 'd']:
    q.append(x)
assert list(q) == ['b', 'c', 'd']
print(list(q))
```

The assertion passed locally. The output is a list containing b, c and d in arrival order. Appending d automatically removes a, the oldest entry. No manual length check or deletion is needed.

## Why not a list?

Removing the first item of a Python list shifts the remaining entries. A deque supports approximately constant-time append and pop operations at either end. Converting it to a list creates a snapshot and takes time and memory proportional to the number of retained entries.

For a diagnostic buffer, append on the right and read a snapshot when reporting an error. Do not use a bounded deque for a work queue if dropping unprocessed jobs is unacceptable.

## Practical limitations

The limit counts objects, not bytes. Three huge strings can still consume substantial memory. A snapshot is shallow, so mutable objects inside it can still change. Store small immutable summaries and avoid retaining passwords, tokens or personal information in diagnostic events.

Individual deque appends and pops are thread-safe, but a sequence of operations is not automatically atomic. Use appropriate synchronization if several threads must share a consistent snapshot. For durable audit records, use persistent storage rather than an in-memory buffer.

## Exercises

- Set maxlen to 2 and predict the output before running.
- Append an event on the left using appendleft and observe which entry disappears.
- Adapt the example to retain the last five sanitized error codes from a stream.

These exercises have not been tested. Reference: [Python deque documentation](https://docs.python.org/3/library/collections.html#collections.deque).

[Explore more practical guides]({{ '/' | relative_url }}#guides).
