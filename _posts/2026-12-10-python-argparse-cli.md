---
layout: default
title: "Python argparse: Build a File Finder Command-Line Tool"
description: "Turn a Python script into a reusable CLI with positional arguments, optional filters, validation and automatic help."
category: Python
date: 2026-12-10 14:00:00 +0530
---

A script that requires editing a hardcoded folder every time is difficult to reuse. Python's standard-library argparse module lets users supply inputs from the terminal, with automatic help and useful validation errors.

## Build the tool

Save this as finder.py (Python 3.9 or newer):

```python
import argparse
from pathlib import Path

def main(argv=None):
    parser = argparse.ArgumentParser(
        description="Find files by extension and minimum size"
    )
    parser.add_argument("folder", type=Path)
    parser.add_argument("--suffix", default=".txt")
    parser.add_argument("--min-bytes", type=int, default=0)
    args = parser.parse_args(argv)

    if not args.folder.is_dir():
        parser.error("folder must exist")
    if args.min_bytes < 0:
        parser.error("minimum must be nonnegative")

    return sorted(
        item.name for item in args.folder.iterdir()
        if item.is_file()
        and item.suffix.lower() == args.suffix.lower()
        and item.stat().st_size >= args.min_bytes
    )

if __name__ == "__main__":
    for name in main():
        print(name)
```

Create a folder named demo with a.txt containing abc, b.TXT containing x, and c.csv containing abc. Save without a trailing newline for the exact byte sizes in this example.

```sh
python finder.py demo
python finder.py demo --min-bytes 2
python finder.py demo --suffix .csv
python finder.py --help
```

The first command returns a.txt and b.TXT on separate lines. The second returns a.txt only, and the third returns c.csv.

## Understand the argument design

The folder is positional because the tool needs it to work. The suffix and minimum size are optional because sensible defaults exist. The type parameter converts the folder into a Path and the size into an integer before the filtering logic runs. Invalid integers produce a usage error automatically. The explicit checks reject nonexistent folders and negative sizes.

The main function accepts an optional argument list so tests can call it without changing the process-wide command line. When argv is None, argparse reads the actual terminal arguments.

## Test the logic

```python
from pathlib import Path
from tempfile import TemporaryDirectory
from finder import main

with TemporaryDirectory() as folder:
    root = Path(folder)
    (root / "a.txt").write_text("abc", encoding="utf-8")
    (root / "b.TXT").write_text("x", encoding="utf-8")
    (root / "c.csv").write_text("abc", encoding="utf-8")

    assert main([folder]) == ["a.txt", "b.TXT"]
    assert main([folder, "--min-bytes", "2"]) == ["a.txt"]
    assert main([folder, "--suffix", ".csv"]) == ["c.csv"]
```

Three equivalent functional assertions passed in Python during preparation. Terminal invocation, help output and error paths were not separately tested.

## Limitations

The scan is nonrecursive, follows file symlinks, and can fail if permissions change or files disappear during scanning. The suffix must include its leading dot, and the minimum size is measured in bytes, not characters. Sorting requires storing all matching names in memory. The tool does not modify or delete files.

## Exercises

1. Add a --recursive flag using action="store_true" and Path.rglob; return relative paths to distinguish duplicate names.
2. Accept a suffix without a leading dot by normalizing the input.
3. Add tests for negative sizes and missing folders by catching SystemExit and checking its exit code.
4. Add a --count flag to print the number of matches instead of their names.

## References

- [Python argparse documentation](https://docs.python.org/3/library/argparse.html)
- [Python pathlib documentation](https://docs.python.org/3/library/pathlib.html)
- [Explore more TechByte tutorials]({{ '/' | relative_url }}#guides)
