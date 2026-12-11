---
title: "Python Decimal: Round invoice amounts without float surprises"
description: "Convert decimal text into integer cents using an explicit rounding policy."
category: Python
layout: default
date: 2026-12-11 09:00:00 +0530
---

A billing import receives prices as text. Converting them to binary floats before rounding can produce unexpected results. This guide converts nonnegative decimal amounts to integer cents using an explicit rounding policy.

## Convert amounts

Save as money.py and run with Python 3.

```python
from decimal import Decimal, ROUND_HALF_UP

def cents(s):
    d = Decimal(s)
    if not d.is_finite() or d < 0:
        raise ValueError("invalid amount")
    return int(d.quantize(Decimal("0.01"),
                          rounding=ROUND_HALF_UP) * 100)

assert [cents(x) for x in ["1.005", "2.675", "0"]] == [101, 268, 0]
```

Decimal constructed from a string preserves the decimal digits. Quantize rounds to two decimal places; ROUND_HALF_UP resolves halfway cases away from zero. Multiplying by 100 then gives an integer suitable for storing cents. Do not construct Decimal from a float that has already lost precision.

## Decide where rounding happens

Two line items priced at 1.005 each become 101 cents each if rounded separately. Their exact combined price is 2.010, which becomes 201 cents if rounded only at the end. Neither policy is universally correct: follow the invoice rules for your jurisdiction and application.

## Limitations

The function assumes a currency with two fractional digits and rejects negative amounts. Refunds need a separate policy. Invalid text and extremely large values can raise decimal.InvalidOperation; catch it at the import boundary and report the row rather than silently substituting zero. The default decimal context has finite precision. This is not a tax calculation engine.

## Exercises

- Add validation for a maximum invoice amount.
- Compare per-line rounding with rounding the final total.
- Add tests for NaN, negative values and malformed strings.

The three conversion assertions were executed successfully; exercises were not tested.

Reference: [Python decimal documentation](https://docs.python.org/3/library/decimal.html).

Related: [SQL hierarchy tutorial]({{ '/guides/sql-recursive-cte-category-tree/' | relative_url }}).
