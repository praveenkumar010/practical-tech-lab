---
title: "Python ExitStack: Close a dynamic collection of files safely"
description: "Manage a runtime-dependent number of open files with contextlib.ExitStack and verify cleanup."
category: Python
layout: default
date: 2026-12-12 06:50:00 +0530
---

A report generator may need to read the first line of every text file in a folder. A fixed set of nested with statements is awkward when the number of files is unknown. ExitStack lets you register context managers dynamically.

## Run a self-contained example

Save this as demo.py and run it with Python 3. The temporary directory keeps the example separate from your real files.

```python
from contextlib import ExitStack
from tempfile import TemporaryDirectory
from pathlib import Path

with TemporaryDirectory() as d:
    p = Path(d)
    (p/'a.txt').write_text('one\n')
    (p/'b.txt').write_text('two\n')

    with ExitStack() as stack:
        files = [
            stack.enter_context(x.open(encoding='utf-8'))
            for x in sorted(p.glob('*.txt'))
        ]
        assert [f.readline().strip() for f in files] == ['one', 'two']

    assert all(f.closed for f in files)
```

The first assertion checks the report data; the second checks that every file is closed. Both assertions passed in a local Python test. Successful execution is silent.

## What happens during cleanup?

Each enter_context call enters the file context and registers its exit operation. When the stack exits, registered contexts are unwound in reverse order. If opening a later file fails, earlier registered files are still closed as the exception propagates. ExitStack does not automatically suppress ordinary file errors.

The temporary directory is outside the stack so files close before the directory is removed.

## When not to use it

If you only need one line per file, a simple loop with a separate with block per file is usually better: it avoids keeping all descriptors open simultaneously. ExitStack is useful when multiple resources must remain available together, for example when comparing streams. It does not remove operating-system descriptor limits. For thousands of files, process batches or open one at a time.

## Exercises

- Add a third file and update the expected result.
- After opening the first file, attempt to open a missing file; catch FileNotFoundError outside the stack and check that the first file is closed.
- Rewrite the example to open only one file at a time and compare the resource lifetime.

The exercises were not executed. See the [Python contextlib documentation](https://docs.python.org/3/library/contextlib.html#contextlib.ExitStack).

[Explore more practical guides]({{ '/' | relative_url }}#guides).
