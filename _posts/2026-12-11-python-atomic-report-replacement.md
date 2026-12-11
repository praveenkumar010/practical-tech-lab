---
title: "Python os.replace: Publish a report without exposing partial writes"
description: "Stage a text report beside its destination and replace it only after writing succeeds."
category: Python
layout: default
date: 2026-12-11 19:50:00 +0530
---

A scheduled report can be read while another process is writing it. Opening the final path in write mode truncates the old report immediately. Instead, write a staging file in the same directory and replace the destination after the write completes.

## Try it locally

Run this Python 3 example in a temporary directory so it cannot overwrite your real reports.

```python
import os
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory() as folder:
    report = Path(folder) / "report.txt"
    report.write_text("old", encoding="utf-8")
    staging = report.with_suffix(".tmp")
    staging.write_text("new", encoding="utf-8")
    os.replace(staging, report)
    assert report.read_text(encoding="utf-8") == "new"
    assert not staging.exists()
```

The staging file is closed before replacement. If generating the report fails before replacement, the original report is still present. A successful atomic rename on a supporting filesystem switches the directory entry rather than copying bytes into the existing file. Readers that already opened the old file may continue reading it.

## Production considerations

The fixed staging name is safe only in this isolated demonstration. Use tempfile.NamedTemporaryFile with a unique name in the destination directory for concurrent writers, close it before replacing (especially on Windows), and clean up abandoned staging files in a finally block. Multiple writers still need coordination if last-writer-wins is unacceptable.

Atomic visibility is not the same as crash durability. Durable writes may require flushing and fsync of the file and, on supporting systems, the parent directory. Cross-filesystem replacement can fail; permissions, open handles and network filesystem semantics also matter. This is not a database transaction.

## Exercises

- Raise an exception before os.replace and assert that the old report survives.
- Replace the fixed staging name with a unique temporary file.
- Generate a JSON report and validate its contents before publishing it.

The basic replacement and both assertions were tested locally; the production extensions and exercises were not tested.

Reference: [Python os.replace](https://docs.python.org/3/library/os.html#os.replace).

Related: [Explore all guides]({{ '/' | relative_url }}#guides).
