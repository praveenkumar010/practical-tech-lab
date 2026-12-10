---
layout: default
title: "Python Logging: Track CSV Import Errors Without Print Statements"
description: "Build a small CSV importer with useful log levels, row numbers and a summary using Python's standard logging module."
category: Python
date: 2026-12-10 12:00:00 +0530
---

When a CSV import skips a record, a simple print statement can tell you what happened. Logging adds severity levels and lets you control which messages appear without rewriting your program.

## Build a small importer

Save this sample as `sales.csv`:

```csv
product,quantity
Pen,3
Book,invalid
Pencil,2
```

Save the following as `import_sales.py`. It requires Python 3 and no third-party packages.

```python
import csv
import logging

logger = logging.getLogger("importer")

def import_sales(path):
    total = 0
    skipped = 0
    with open(path, newline="", encoding="utf-8") as file:
        reader = csv.DictReader(file)
        for row in reader:
            try:
                quantity = int(row["quantity"])
                if quantity < 0:
                    raise ValueError("negative quantity")
            except (ValueError, TypeError, KeyError):
                skipped += 1
                logger.warning("Skipped row %d", reader.line_num)
                continue
            total += quantity
            logger.debug("Accepted quantity %d", quantity)
    logger.info("Total units=%d; skipped=%d", total, skipped)
    return total, skipped

if __name__ == "__main__":
    logging.basicConfig(
        level=logging.INFO,
        format="%(levelname)s %(message)s",
    )
    try:
        import_sales("sales.csv")
    except OSError:
        logger.exception("Could not read input file")
        raise SystemExit(1)
```

Run `python import_sales.py`. Expected output:

```text
WARNING Skipped row 3
INFO Total units=5; skipped=1
```

## Why these levels?

- DEBUG: detailed information useful while investigating a problem.
- INFO: normal progress and summary information.
- WARNING: a recoverable problem, such as an invalid record.
- ERROR: an operation failed. Inside an exception handler, logger.exception also includes the traceback.

Change INFO to DEBUG in basicConfig to see accepted quantities. Passing values separately to logging methods allows message interpolation to be deferred until needed.

## Keep logs useful and safe

Avoid logging entire customer records, passwords, tokens or other private values. Row numbers and aggregate counts are often enough. The example treats malformed quantities as recoverable, but a missing input file as fatal. It does not validate the CSV header upfront, handle every malformed CSV structure or implement log rotation. Tracebacks may expose local file paths, so review logs before sharing them.

## Practice

1. Add a counter for accepted records and include it in the summary.
2. Reject a missing quantity header before processing any records.
3. Add a test using unittest and assertLogs to verify that an invalid quantity produces a warning.
4. Try a rotating file handler for a long-running application.

Verification: the logging format, INFO threshold and WARNING output were tested in Python. The complete CSV script and exercises have not been executed.

## Further reading

- [Python logging HOWTO](https://docs.python.org/3/howto/logging.html)
- [Python CSV documentation](https://docs.python.org/3/library/csv.html)
- [More TechByte guides]({{ '/' | relative_url }}#guides)
