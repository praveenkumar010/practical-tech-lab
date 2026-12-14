---
title: "Python zipfile: Detect duplicate archive member names"
description: "Inspect ZIP metadata before processing files with ambiguous names."
category: Python
layout: default
date: 2026-12-15 01:00:00 +0530
---

A ZIP archive can contain two entries with exactly the same name. A data import that assumes each name is unique may therefore process an unexpected entry. Inspect the directory metadata before reading payloads.

## Detect repeated names

```python
import io
import zipfile
from collections import Counter

def duplicate_names(data):
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        counts = Counter(
            i.filename for i in z.infolist() if not i.is_dir()
        )
        return sorted(n for n, c in counts.items() if c > 1)
```

For a local archive, call this function with bytes read from a small trusted file. For large archives, pass a file path directly to ZipFile instead of loading the whole archive into memory.

## Reproduce the problem

```python
import warnings

b = io.BytesIO()
with warnings.catch_warnings():
    warnings.simplefilter("ignore", UserWarning)
    with zipfile.ZipFile(b, "w") as z:
        z.writestr("a.txt", "1")
        z.writestr("a.txt", "2")
        z.writestr("b.txt", "3")

assert duplicate_names(b.getvalue()) == ["a.txt"]
```

The assertion passed in a local Python test. Warning suppression is only for this deliberately malformed fixture. In production, reject ambiguous archives or explicitly choose a ZipInfo entry according to a documented policy.

## Limits and exercises

This checks exact file names only; it does not detect case-insensitive collisions, path traversal, decompression bombs or malformed payloads. Do not extract untrusted archives based solely on this check. Try a unique-name fixture, then extend the check to report occurrence counts and reject case-folded collisions when targeting a case-insensitive filesystem.

See the [Python zipfile reference](https://docs.python.org/3/library/zipfile.html) and explore the [developer toolbox]({{ '/toolbox/' | relative_url }}).
