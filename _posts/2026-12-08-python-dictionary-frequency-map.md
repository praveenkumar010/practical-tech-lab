---
title: "Count repeated values in Python with a dictionary"
date: 2026-12-08 20:00:00 +0530
category: Python
description: "Learn frequency maps, duplicate counts and the difference between a set and a dictionary."
layout: default
---

When you need to count repeated values in a list, a frequency map avoids comparing every possible pair.

## Build a frequency map

```python
def frequencies(items):
    counts = {}
    for item in items:
        counts[item] = counts.get(item, 0) + 1
    return counts

print(frequencies(["a", "b", "a", "c", "a"]))
# {'a': 3, 'b': 1, 'c': 1}
```

The get method returns zero for an item that has not appeared yet. Otherwise it returns the existing count. Incrementing the result records one more occurrence.

## Find duplicate values

```python
def duplicates(items):
    return {x: n for x, n in frequencies(items).items() if n > 1}

assert duplicates([]) == {}
assert duplicates([1, 2, 3]) == {}
assert duplicates([1, 1, 2, 2, 2]) == {1: 2, 2: 3}
```

If you only need to know whether a duplicate exists, a set is sufficient. If you need the number of occurrences, use a dictionary or collections.Counter.

Expected running time is O(n), with O(u) additional space for u distinct hashable values. The dictionary cannot directly count unhashable values such as lists.

## Practice

Change the function to return the first repeated item in input order, or None when there is no repetition. Try empty input and repeated values at opposite ends of the list.

Reference: [Python collections documentation](https://docs.python.org/3/library/collections.html#collections.Counter).

This AI-assisted example includes assertions for you to run in your Python environment.
