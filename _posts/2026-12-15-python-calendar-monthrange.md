---
title: "Python calendar.monthrange: Find monthly billing boundaries"
description: "Calculate month lengths and exclusive billing boundaries without hard-coded leap-year rules."
category: Python
layout: default
date: 2026-12-15 14:00:00 +0530
---

Monthly reports often need the first and last day of a month. Hard-coding February as 28 days breaks leap-year reports.

## Runnable example

```python
import calendar
from datetime import date, timedelta

def billing_window(year, month):
    days = calendar.monthrange(year, month)[1]
    start = date(year, month, 1)
    return start, start + timedelta(days=days)

print(billing_window(2024, 2))
print(billing_window(2026, 2))
```

The expected windows are February 1 to March 1 in each year. The end is exclusive: filter dates using start <= day < end. This avoids guessing the last second of a month.

## How it works

monthrange returns the weekday of the first day (Monday is zero) and the number of days. Index 1 selects the latter. Adding that many days to the first day gives the next month's first day, including December rollover.

## Checks

```python
assert calendar.monthrange(2024, 2)[1] == 29
assert calendar.monthrange(2026, 2)[1] == 28
```

Both assertions passed in Python. The complete billing_window example was not executed separately.

## Limitations and practice

This is a Gregorian calendar month, not a fiscal period. Invalid months raise an exception; date arithmetic can overflow at the maximum supported year. For timestamp data, choose a business timezone before constructing boundaries.

Exercise (untested): verify December rollover and calculate a report window for each month of a year.

[Python calendar documentation](https://docs.python.org/3/library/calendar.html) · [Practice in the playground]({{ '/playground/' | relative_url }})
