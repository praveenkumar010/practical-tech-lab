---
layout: default
title: "Python zoneinfo: Distinguish repeated local times during daylight saving"
description: "Convert ambiguous local timestamps to UTC using fold and preserve distinct event times."
category: Python
date: 2026-12-13 07:00:00 +0530
---

A support system receives two events labeled 01:30 on the day clocks move backward. Sorting their local timestamps alone cannot tell which happened first. Python's zoneinfo module (Python 3.9+) lets you represent both occurrences.

## Reproduce the ambiguity

```python
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

z = ZoneInfo("America/New_York")
a = datetime(2025, 11, 2, 1, 30, tzinfo=z, fold=0)
b = a.replace(fold=1)
print(a.astimezone(timezone.utc), b.astimezone(timezone.utc))
assert (b.astimezone(timezone.utc) -
        a.astimezone(timezone.utc)).total_seconds() == 3600
```

Expected output:

```text
2025-11-02 05:30:00+00:00 2025-11-02 06:30:00+00:00
```

The example was executed successfully. The first occurrence uses the earlier offset; the second uses the later offset. The fold flag distinguishes them without changing the displayed wall-clock hour.

## Apply this to event storage

Store UTC instants for ordering and elapsed-time calculations. Keep the original zone identifier if you need to reproduce the local display. When a user enters an ambiguous local time, ask which occurrence they intend rather than silently guessing. Subtracting two datetimes with the same zone object can use wall-clock arithmetic, so convert both to UTC first when measuring elapsed time.

## Limitations

Attaching a zone does not validate nonexistent local times during spring-forward transitions. This example does not implement a general local-time validator. ZoneInfo needs an IANA time-zone database; systems without one may need the free tzdata package. Rules can change over time.

## Exercises (not tested here)

- Print the UTC offsets of both occurrences and explain the difference.
- Convert both UTC instants to Asia/Kolkata and compare their displayed times.
- Design an input form that asks users to choose the earlier or later occurrence when a time is ambiguous.

Reference: [Python zoneinfo documentation](https://docs.python.org/3/library/zoneinfo.html).

[Explore more TechByte tutorials]({{ '/' | relative_url }}).
