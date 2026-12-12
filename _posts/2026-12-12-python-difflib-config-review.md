---
title: "Python difflib: Review configuration changes before deployment"
description: "Compare two configuration snapshots with a unified diff and understand what textual comparisons cannot validate."
category: Python
layout: default
date: 2026-12-12 11:58:00 +0530
---

A deployment review often starts with a simple question: which settings changed? Python's standard library can produce a familiar patch-style report without running Git or modifying either configuration.

## Compare two snapshots

Save this as review.py and run it with Python 3.

```python
from difflib import unified_diff

a = ['timeout=10\n', 'retries=2\n']
b = ['timeout=30\n', 'retries=2\n']
d = ''.join(unified_diff(a, b, fromfile='old', tofile='new'))
assert '-timeout=10\n+timeout=30\n' in d
print(d)
```

The core example was tested locally. It prints:

```diff
--- old
+++ new
@@ -1,2 +1,2 @@
-timeout=10
+timeout=30
 retries=2
```

The minus line belongs to the old snapshot, the plus line to the new one. The unchanged retries setting provides context. The hunk header identifies the line ranges in both snapshots.

## Adapt this to a local review tool

For trusted, small text files, read each snapshot using pathlib.Path.read_text with encoding="utf-8", then call splitlines(keepends=True). Keeping line endings prevents adjacent output lines from being joined. An empty diff means the supplied line sequences match. This file-reading adaptation is untested.

Do not print real credentials or upload sensitive configuration diffs to public logs. A textual difference does not establish whether a configuration is valid, whether a timeout is measured in seconds, or whether the new settings are safe. Parse and validate the configuration separately. Large files can require substantial memory and computation; this example is not a streaming diff.

## Exercises

- Add a new setting and predict which lines receive a plus prefix.
- Compare identical snapshots and assert that the diff is empty.
- Build a local command that accepts two file paths and returns a nonzero exit status when they differ.

The exercises are untested.

Reference: [Python difflib documentation](https://docs.python.org/3/library/difflib.html#difflib.unified_diff).

[Explore more practical guides]({{ '/' | relative_url }}#guides).
