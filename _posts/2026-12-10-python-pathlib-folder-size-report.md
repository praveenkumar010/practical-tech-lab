---
layout: default
title: "Python pathlib: Build a Folder Size Report by File Extension"
description: "Use pathlib and dictionaries to summarize file sizes recursively, sort the results and understand the limitations of filesystem reports."
category: Python
date: 2026-12-10 01:50:00 +0530
---

A folder full of downloads or project files can be difficult to inspect manually. In this guide, build a small read-only report that groups files by extension and totals their sizes in bytes. No third-party packages are required.

## 1. Create a sample folder

Create a folder called `sample` with these files. The byte counts are illustrative; your editor may add newline characters.

| File | Example size |
|---|---:|
| a.txt | 3 bytes |
| b.TXT | 5 bytes |
| sub/data.csv | 9 bytes |
| README | 1 byte |

The expected totals are 9 bytes for CSV, 8 for TXT and 1 for files without an extension.

## 2. Write the report function

```python
from pathlib import Path

def summarize(root):
    totals = {}
    for p in sorted(Path(root).rglob("*")):
        if p.is_symlink() or not p.is_file():
            continue
        suffix = p.suffix.lower() or "(none)"
        totals[suffix] = totals.get(suffix, 0) + p.stat().st_size
    return sorted(totals.items(),
                  key=lambda item: (-item[1], item[0]))
```

The function visits descendants of the supplied directory. It skips symbolic links and non-files, normalizes extensions to lowercase and adds each file's logical size to a dictionary. The final sort puts larger totals first and uses the extension as a tie-breaker.

## 3. Display the results

Save the function in `folder_report.py` and append this code:

```python
if __name__ == "__main__":
    root = Path(input("Folder path: ").strip()).expanduser()
    if not root.is_dir():
        print("Please enter an existing directory.")
    else:
        try:
            for extension, size in summarize(root):
                print(f"{extension:12} {size:>10} bytes")
        except OSError as exc:
            print(f"Could not finish the report: {exc}")
```

Run `python folder_report.py` and enter the path to your sample directory. For the exact sample sizes above, the rows should be:

```text
.csv                  9 bytes
.txt                  8 bytes
(none)                1 byte
```

## 4. Test the function without touching personal files

Create a separate test script beside the report script:

```python
from pathlib import Path
from tempfile import TemporaryDirectory
from folder_report import summarize

with TemporaryDirectory() as directory:
    root = Path(directory)
    (root / "a.txt").write_bytes(b"abc")
    (root / "b.TXT").write_bytes(b"12345")
    (root / "sub").mkdir()
    (root / "sub" / "data.csv").write_bytes(b"123456789")
    (root / "README").write_bytes(b"x")
    assert summarize(root) == [
        (".csv", 9), (".txt", 8), ("(none)", 1)
    ]
    assert summarize(root / "sub") == [(".csv", 9)]

with TemporaryDirectory() as directory:
    assert summarize(directory) == []

print("Tests passed")
```

The core function and these assertions were executed successfully in a temporary directory during preparation. The interactive input wrapper and symbolic-link behavior were not tested.

## 5. Understand the limitations

- File size is logical size, not necessarily allocated disk space. Hard-linked files may be counted more than once.
- A name such as `archive.tar.gz` is grouped under `.gz`, because suffix returns only the final extension.
- Permissions, concurrent file changes and Python-version differences in directory traversal can affect results. Some inaccessible paths may be skipped by pathlib itself.
- Sorting all paths consumes memory. For large trees, iterate directly over `Path(root).rglob("*")` instead; the final totals are sorted independently.
- The report does not delete or modify scanned files. Avoid scanning directories you are not authorized to access.

## Practice exercises

1. Track file counts alongside byte totals using a second dictionary.
2. Add a minimum-size filter and test files exactly at the threshold.
3. Export the totals to CSV with the standard library's csv module.
4. Add a test for two extensions with equal totals.

These exercises are intentionally left for you to implement and test.

## Further reading

- [Python pathlib documentation](https://docs.python.org/3/library/pathlib.html)
- [Python tempfile documentation](https://docs.python.org/3/library/tempfile.html)
- [Explore more TechByte guides]({{ '/' | relative_url }}#guides)
