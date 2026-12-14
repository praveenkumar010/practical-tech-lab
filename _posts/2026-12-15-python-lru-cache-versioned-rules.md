---
title: "Python lru_cache: Cache versioned shipping rules"
description: "Use a bounded cache and inspect hits, misses and eviction."
category: Python
layout: default
date: 2026-12-15 03:58:00 +0530
---

Repeated calculations with identical inputs can be cached. Include the rule version in the key so a pricing change does not reuse an older result. This simplified example uses integer fees, not a real shipping tariff.

~~~python
from functools import lru_cache

@lru_cache(maxsize=2)
def fee(version, weight):
    return weight * (2 if version == 1 else 3)

assert [fee(1, 5), fee(1, 5), fee(2, 5)] == [10, 10, 15]
assert fee.cache_info().hits == 1
fee(2, 6)
assert fee.cache_info().currsize == 2
fee(1, 5)
assert fee.cache_info().misses == 4
fee.cache_clear()
assert fee.cache_info().currsize == 0
~~~

The second identical call is a hit. The new version is a miss even with the same weight. Adding a third distinct key evicts the least recently used entry; asking for version 1 again therefore causes another miss. Clearing the cache also resets its statistics.

All assertions above passed in Python. The tiny arithmetic is deliberately cheap; caching it is not a performance recommendation. Real rules should validate versions and weights, use immutable versioned inputs, and avoid caching side effects. A cache is local to a process, retains references, and does not automatically expire by time. Concurrent misses may compute the same value more than once.

## Exercises

Change maxsize to 3 and predict the misses before running. Add explicit validation for unknown versions. Compare cache statistics for repeated and unique inputs.

See the [Python documentation](https://docs.python.org/3/library/functools.html#functools.lru_cache) and try the example in the [playground]({{ '/playground/' | relative_url }}).
