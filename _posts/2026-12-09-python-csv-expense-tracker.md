---
title: "Python CSV Expense Tracker: Calculate Spending by Category"
date: 2026-12-09 18:55:00 +0530
category: Python
description: "Read a CSV expense file with Python, total spending by category using Decimal, and handle invalid rows."
layout: default
---

A useful first portfolio project is a command-line expense report. You can turn a spreadsheet export into category totals without installing pandas or a database.

## 1. Create a sample CSV

Save this as `expenses.csv` in a new folder:

```csv
category,amount
Food,12.50
Travel,20.00
Food,7.50
```

Amounts are in one currency throughout this example.

## 2. Read and summarize the file

Save the following as `report.py` alongside the CSV. Run `python report.py` from that folder.

```python
import csv
from decimal import Decimal, InvalidOperation

def summarize(rows):
    totals = {}
    for line, row in enumerate(rows, start=2):
        category = (row.get("category") or "").strip()
        try:
            amount = Decimal(row.get("amount") or "")
            if not category or not amount.is_finite() or amount < 0:
                raise ValueError("invalid category or amount")
        except (InvalidOperation, ValueError):
            raise ValueError(f"Invalid expense at record {line}") from None

        totals[category] = totals.get(category, Decimal("0")) + amount
    return totals

with open("expenses.csv", encoding="utf-8", newline="") as file:
    reader = csv.DictReader(file)
    if not {"category", "amount"}.issubset(reader.fieldnames or []):
        raise ValueError("Expected category and amount columns")
    totals = summarize(reader)

for category, amount in sorted(totals.items()):
    print(f"{category}: {amount:.2f}")
```

Expected output:

```text
Food: 20.00
Travel: 20.00
```

The basic CSV aggregation and expected totals were tested in Python. The complete file-handling and validation script has not been run end to end.

## 3. Understand the moving parts

- DictReader uses the first CSV record as column names and yields dictionaries for subsequent records.
- Decimal converts the original text directly into a decimal number, avoiding binary floating-point representation artifacts for ordinary monetary amounts.
- The dictionary keeps one running total per category. This is the same accumulation idea as a [frequency map]({{ '/guides/python-dictionary-frequency-map/' | relative_url }}), except that we add an amount instead of one.
- Sorting the totals produces a predictable alphabetical report.

The file is processed one record at a time. For n records and k categories, the aggregation uses expected O(n) dictionary operations and O(k) storage, followed by O(k log k) sorting, ignoring the cost of arbitrary-length text and decimal arithmetic.

## 4. Test invalid input

Replace one amount with `oops`, `NaN`, or `-10`. The program should reject that record rather than silently include it. A header-only file produces no category totals. A missing file raises FileNotFoundError.

The record counter is not a physical line number when quoted CSV fields span multiple lines. This program assumes one currency, treats differently capitalized categories as distinct, rejects refunds, and does not enforce two decimal places on input. Decimal arithmetic is also subject to its configured precision. It is an educational report, not an accounting system.

## 5. Portfolio exercises

1. Add a grand total and a transaction count.
2. Accept the CSV path as a command-line argument with argparse.
3. Add unit tests for repeated categories, empty input and malformed amounts.
4. Export the summary to another CSV. Never commit real financial records to a public repository.
5. When you need persistent editable records, try the [SQLite task database tutorial]({{ '/guides/python-sqlite-task-database/' | relative_url }}).

## References

- [Python csv module](https://docs.python.org/3/library/csv.html)
- [Python decimal module](https://docs.python.org/3/library/decimal.html)
