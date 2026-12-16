---
title: "Python math.isclose: Compare sensor readings with explicit tolerances"
description: "Use relative and absolute tolerances to compare approximate measurements, including values near zero."
category: Python
layout: default
date: 2026-12-16 09:04:00 +0530
---

A sensor calibration check should not rely on exact equality between floating-point calculations. Python's math.isclose compares the absolute difference against the larger of a relative tolerance and an absolute tolerance.

## Runnable example

```python
import math

assert math.isclose(0.1 + 0.2, 0.3)
assert not math.isclose(0.0000002, 0, abs_tol=1e-8)
assert math.isclose(0.000000002, 0, abs_tol=1e-8)
print("All checks passed")
```

The first check accepts a tiny floating-point representation difference. The second rejects a reading outside the chosen absolute tolerance. The third accepts a reading within that tolerance. The default relative tolerance is 1e-9; near zero, choose an absolute tolerance in the same units as your measurement.

## Limitations

Choose tolerances from instrument accuracy and business requirements, not arbitrary defaults. NaN never compares close; infinities compare close only to themselves. Approximate equality is not transitive, so do not use it as a grouping equivalence. For exact currency calculations use decimal arithmetic instead.

All three assertions were executed successfully. Exercise (not tested): compare readings of 100 and 100.4 with rel_tol=0.005, then with rel_tol=0.001. Explain the difference.

Try the [Python playground]({{ '/playground/' | relative_url }}). Reference: [Python math.isclose](https://docs.python.org/3/library/math.html#math.isclose).
