---
title: "Python Fraction: Validate exact allocation shares"
description: "Validate allocation ratios without floating-point rounding errors."
category: Python
layout: default
date: 2026-12-16 03:00:00 +0530
---

A configuration splits a monthly processing budget among three workers. If each gets one third, the shares should add up to exactly one. Binary floating point is not an ideal representation for this validation.

## Run an exact check

Python's standard library Fraction stores a reduced rational number. Construct it from integers or decimal strings rather than from floats.

```python
from fractions import Fraction

shares = [Fraction(1, 3)] * 3
assert sum(shares) == 1
assert Fraction("0.1") + Fraction("0.2") == Fraction(3, 10)
assert Fraction(1, 3) * 120 == 40
```

All three assertions were executed successfully. The last expression allocates 40 units of a 120-unit budget. Fraction automatically reduces equivalent ratios, so 2/6 and 1/3 compare equal.

## Apply the pattern

Parse user-provided ratios as strings, reject negative shares and require the total to equal one before allocating anything. A zero denominator raises ZeroDivisionError; malformed strings raise ValueError. Handle these at the input boundary.

## Limitations

Exact ratios do not guarantee whole-unit allocations: one third of 100 is still fractional. For integer budgets, define a remainder distribution policy. Large numerators and denominators also cost more memory and computation than ordinary floats. Fraction is not a substitute for an explicit currency rounding policy.

## Exercise

Try shares of 1/2, 1/3 and 1/6 against a budget of 120. Then change the budget to 100 and design a deterministic remainder policy. Exercise not executed.

[Python Fraction reference](https://docs.python.org/3/library/fractions.html) · [Practice in the playground]({{ '/playground/' | relative_url }})
