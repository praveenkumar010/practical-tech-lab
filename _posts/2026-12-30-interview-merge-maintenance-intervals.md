---
title: "Merge intervals in Python: Calculate maintenance downtime"
description: "Practice the merge intervals interview pattern with overlapping maintenance windows, boundary tests, and a correct downtime calculation."
category: Python
layout: default
date: 2026-12-30 06:50:00 +0530
---

A monitoring service records maintenance windows as pairs of minutes since midnight. Two teams may schedule overlapping work. Adding every duration independently exaggerates downtime: the same minute can appear in multiple records.

## Define the interval contract

Use half-open intervals: (10, 25) represents minutes from 10 inclusive to 25 exclusive. Its duration is 15 minutes. Reject empty or reversed intervals. Adjacent windows can be merged because they leave no gap.

For the records (30, 50), (10, 25), (20, 35), and (60, 70), the raw duration sum is 60 minutes. The actual covered duration is 50 minutes.

## Sort, then sweep

Sort by start time, keeping the original input intact. Maintain a result list of disjoint windows. For each new interval, compare its start with the end of the last merged window. If it overlaps or touches, extend the end to the larger endpoint; otherwise append a new window.

Save this complete example as downtime.py and run python downtime.py.

```python
def merge_windows(windows):
    ordered = []
    for start, end in windows:
        if start >= end:
            raise ValueError('start must precede end')
        ordered.append((start, end))

    merged = []
    for start, end in sorted(ordered):
        if merged and start <= merged[-1][1]:
            left, right = merged[-1]
            merged[-1] = (left, max(right, end))
        else:
            merged.append((start, end))
    return merged


windows = [(30, 50), (10, 25), (20, 35), (60, 70)]
assert merge_windows(windows) == [(10, 50), (60, 70)]
assert sum(b-a for a,b in merge_windows(windows)) == 50
assert merge_windows([]) == []
assert merge_windows([(1,2),(2,3)]) == [(1,3)]
assert merge_windows([(1,10),(2,3)]) == [(1,10)]
assert merge_windows([(1,2),(1,2)]) == [(1,2)]
assert windows == [(30,50),(10,25),(20,35),(60,70)]
try:
    merge_windows([(3,3)])
except ValueError:
    pass
else:
    raise AssertionError('invalid interval')
print('8 checks passed')
```

## Trace the example

| Incoming window | Merged result |
| --- | --- |
| (10, 25) | (10, 25) |
| (20, 35) | (10, 35) |
| (30, 50) | (10, 50) |
| (60, 70) | (10, 50), (60, 70) |

The last window starts after minute 50, so the gap remains intact. Using max is important: a nested interval must never shrink the already covered range.

## Interview reasoning

After processing each sorted interval, the result covers exactly the same time as all processed intervals, with no overlapping output windows. Because later starts cannot be smaller than the current start, a new window can only extend the last merged window or start a separate one. This invariant proves the sweep is sufficient.

Sorting costs O(n log n) time and the sweep costs O(n). This implementation uses O(n) additional space for the copied input, sorted list and output. If records arrive already sorted, a streaming sweep can avoid the sort.

## Limitations

The example assumes comparable integer minute offsets on one shared timeline. For real timestamps, normalize time zones and use consistent units. For daily reporting, clip windows to the reporting period before merging. If you need the number of simultaneously active jobs rather than total covered time, use an event sweep with start and end events instead.

## Practice exercises

1. Calculate downtime for (5, 12), (8, 15), and (20, 22). Expected: 12 minutes.
2. Change the comparison so touching intervals remain separate. Confirm total duration is unchanged.
3. Clip each interval to a reporting range of [15, 45) before merging the original example. Expected: 30 minutes.
4. Explain why sorting by end time instead of start time breaks this implementation.

## Further reading

- [Python sorting techniques](https://docs.python.org/3/howto/sorting.html)
- [Dependency scheduling with graphlib]({{ site.baseurl }}/guides/python-graphlib-task-dependencies/) for a different interview pattern involving prerequisites.

The example was executed with Python 3.13.5; all eight checks passed.
