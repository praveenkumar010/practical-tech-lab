---
title: "Python tempfile: Create a disposable report workspace"
description: "Use a context-managed temporary directory for intermediate report files and verify cleanup."
category: Python
layout: default
date: 2026-12-15 04:55:00 +0530
---

A report generator may need intermediate files without leaving clutter in the working directory. Use a dedicated temporary directory rather than a predictable shared filename.

## Run the example

```python
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as d:
    p = Path(d) / 'report.txt'
    p.write_text('ready', encoding='utf-8')
    assert p.read_text() == 'ready'

assert not p.exists()
```

The context manager creates a unique directory, and the path object lets you work with ordinary files inside it. Leaving the block removes the directory and its contents. The final assertion confirms cleanup. Both assertions passed in a local Python run.

## When to use it

Use this pattern for intermediate exports, test fixtures and conversion jobs. Copy any final deliverable to its intended destination before leaving the block. Close all file handles before cleanup, particularly on Windows. Cleanup is not guaranteed after a forced process termination, and temporary storage is not secure erasure. Never assume temporary files are encrypted.

## Exercises

- Write two intermediate reports and check both disappear.
- Raise an exception inside the block and verify cleanup in an outer exception handler.
- Copy a final report to a separate destination before cleanup.

Exercises are not tested. See the [Python tempfile documentation](https://docs.python.org/3/library/tempfile.html).

[Explore the TechByte playground]({{ '/playground/' | relative_url }}).
