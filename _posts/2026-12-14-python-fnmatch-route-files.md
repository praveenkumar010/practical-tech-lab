---
title: "Python fnmatch: Route incoming files by filename pattern"
description: "Build a predictable filename classifier using shell-style wildcards without moving or deleting files."
category: Python
layout: default
date: 2026-12-14 03:00:00 +0530
---

An import folder may contain CSV reports, diagnostic logs and unrelated notes. Before writing a file-moving script, build a classifier that tells you where each file would go. This dry-run approach makes rules easy to review without risking data loss.

## Match filenames

Python's standard-library fnmatch module supports shell-style patterns. An asterisk matches any sequence of characters, a question mark matches one character, and brackets match a character from a set. These are not regular expressions.

```python
from fnmatch import fnmatchcase

names = ["sales.csv", "SALES.CSV", "debug.log", "notes.txt"]
reports = [
    name for name in names
    if fnmatchcase(name.lower(), "*.csv")
]
assert reports == ["sales.csv", "SALES.CSV"]
print(reports)
```

The output is a list containing sales.csv and SALES.CSV. Calling lower explicitly makes this example independent of the operating system's filename case conventions. Unlike fnmatch, fnmatchcase does not normalize case automatically.

## Turn matching into a routing plan

```python
rules = [("*.csv", "reports"), ("*.log", "diagnostics")]

for name in names:
    destination = next(
        (folder for pattern, folder in rules
         if fnmatchcase(name.lower(), pattern)),
        "review"
    )
    print(name, "->", destination)
```

The first matching rule wins. The two CSV files go to reports, debug.log goes to diagnostics, and notes.txt goes to review. Nothing is written to disk.

If a specific rule such as sales*.csv should override the general CSV rule, place it first. Keep the rule order explicit and test overlapping patterns.

## Limitations

Matching a suffix does not validate file contents. Pass only filenames, not full paths, if directory boundaries matter: fnmatch does not treat path separators specially. Before implementing real moves, validate destination paths, handle collisions and decide whether symbolic links are allowed. Never assume an extension makes a file trustworthy.

## Exercises

1. Add a rule for JSON files and check uppercase extensions.
2. Add a specific sales rule before the generic CSV rule and predict the result.
3. Return a list of unmatched filenames for manual review.

The first example's assertion was executed successfully in Python. The routing extension and exercises were reviewed but not executed separately.

Reference: [Python fnmatch documentation](https://docs.python.org/3/library/fnmatch.html).

Try the [Python playground]({{ '/playground/' | relative_url }}).
