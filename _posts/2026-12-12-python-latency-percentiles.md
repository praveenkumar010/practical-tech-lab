---
title: "Python statistics.quantiles: Measure API latency percentiles"
description: "Calculate median and p95 latency with a reproducible sample and understand interpolation."
category: Python
layout: default
date: 2026-12-12 18:55:00 +0530
---

A service can feel slow even when its average response time looks acceptable. Percentiles help describe the tail of a latency distribution. A p95 is an estimate of the value below which roughly 95% of observations fall, not a guarantee about future requests.

## Calculate a small latency report

Use Python 3.8 or later. The sample represents ten synthetic request durations in milliseconds, not measured production traffic.

```python
from statistics import median, quantiles

latencies = [100, 110, 120, 130, 140,
             150, 160, 170, 180, 900]

p95 = quantiles(latencies, n=100, method="inclusive")[94]
print(median(latencies), p95)
assert median(latencies) == 145
assert p95 == 576
```

Output: `145.0 576.0`. The core calculation was tested with Python.

The inclusive method places the smallest and largest observations at the endpoints of the distribution. For ten sorted values, the p95 position is 0.95 × 9 = 8.55 using zero-based indexing. Interpolating between 180 and 900 gives 576. The returned list contains 99 cut points, so index 94 selects p95.

## Interpret the result

The median is 145 ms, but the slowest request took 900 ms. The interpolated p95 is not necessarily an observed request. Other percentile conventions, including nearest rank, can give different answers. Use the same convention when comparing reports.

Require at least two observations for compatibility with older Python versions. Reject negative or non-finite durations before calculating statistics. Ten requests are too few for reliable tail monitoring; use larger representative samples and report the sample count. Do not average p95 values across servers to obtain a global p95.

## Exercise

Replace 900 with 200 and predict the new p95 before running the script. Then add a thousand synthetic observations and compare the median, p95 and maximum. Try the [Python playground]({{ '/playground/' | relative_url }}) for the calculation.

Reference: [Python statistics documentation](https://docs.python.org/3/library/statistics.html#statistics.quantiles).
