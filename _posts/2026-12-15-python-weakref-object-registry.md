---
title: "Python weakref: Track live jobs without keeping them alive"
description: "Build a non-owning registry using WeakValueDictionary and understand object lifetime."
category: Python
layout: default
date: 2026-12-15 11:00:00 +0530
---

A monitoring panel may need to look up jobs that are already owned by a worker. A normal dictionary holds strong references, so forgetting to remove a job can keep it alive. A weak-value dictionary instead tracks objects without owning them.

## Runnable example

```python
import weakref
import gc

class Job:
    pass

registry = weakref.WeakValueDictionary()
job = Job()
registry["a"] = job
assert registry["a"] is job

del job
gc.collect()
assert "a" not in registry
```

Both assertions passed in a local Python test. The first verifies identity, not merely equality. The second verifies that the registry entry disappears when the object is collected.

## How to use this pattern

Keep a strong reference in the worker while the job is active. For a lookup, use `job = registry.get("a")` and handle None; the local variable keeps a returned object alive while you use it. Avoid checking membership and then doing a separate lookup when other threads may change the registry.

## Limitations

This is not persistent storage or a reliable job queue. Collection timing can vary across Python implementations, and many built-in objects cannot be weakly referenced. A weak registry does not make shared mutable job state thread-safe. Do not use garbage collection as a substitute for explicit resource cleanup.

## Practice

Try registering two jobs, deleting only one strong reference and checking which keys remain. Compare the behavior with a normal dictionary. These extensions have not been tested.

Reference: [Python weakref documentation](https://docs.python.org/3/library/weakref.html).

[Practice in the TechByte playground]({{ '/playground/' | relative_url }}).
