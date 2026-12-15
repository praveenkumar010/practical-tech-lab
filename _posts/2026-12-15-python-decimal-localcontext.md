---
title: "Python decimal.localcontext: Isolate precision in ratio calculations"
description: "Calculate ratios at different decimal precisions without changing the caller's context."
category: Python
layout: default
date: 2026-12-15 23:00:00 +0530
---

A reporting function may need eight significant digits for a preview and twenty for a detailed calculation. Changing the shared decimal context directly can surprise code that runs afterward. Use a temporary context instead.

## Runnable example

```python
from decimal import Decimal, localcontext, getcontext

original = getcontext().prec

with localcontext() as ctx:
    ctx.prec = 8
    a = Decimal(1) / Decimal(7)

with localcontext() as ctx:
    ctx.prec = 20
    b = Decimal(1) / Decimal(7)

assert str(a) == "0.14285714"
assert str(b) == "0.14285714285714285714"
assert getcontext().prec == original
```

The first result has eight significant digits; the second has twenty. The context manager copies the active context and restores it when the block exits, including when an exception escapes. The calculated Decimal objects retain their values after the block ends.

## Apply this to a report

Choose precision based on the accuracy needed by the calculation, not the number of decimal places displayed. For fixed decimal places, use quantize with an explicit rounding policy. Unlike a currency rounding tutorial, this example focuses on isolating arithmetic settings between callers.

## Limitations and exercises

The example inherits the active rounding mode and traps; the assertions assume Python's default rounding mode. Precision does not make repeating fractions exact. Subsequent arithmetic outside the block uses the restored context.

All three assertions passed in a fresh Python process. Untested exercises: extract a ratio function accepting a precision argument; validate positive precision and nonzero denominator; deliberately raise an exception inside the block and verify restoration afterward.

[Python decimal reference](https://docs.python.org/3/library/decimal.html#decimal.localcontext) · [Practice Python]({{ '/playground/' | relative_url }})
