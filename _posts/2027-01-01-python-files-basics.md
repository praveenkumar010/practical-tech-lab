---
title: "Python files: read and write text"
description: "Learn to open text files, read contents and handle missing files."
category: Python
layout: default
date: 2027-01-01 15:00:00 +0530
level: Beginner
prerequisite: Functions and exceptions
---

## Write and read a file

A file stores data after a program ends. Run this example in a local terminal in a folder where you can create files:

```python
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory() as folder:
    path = Path(folder) / "notes.txt"
    path.write_text("Python\nSQL\n", encoding="utf-8")
    text = path.read_text(encoding="utf-8")
    print(text, end="")
```

Output:

```text
Python
SQL
```

The temporary directory is deleted when the block ends. For a persistent file, use a path in a folder you control instead. `write_text` replaces an existing file's contents, so do not use it on a file you need to keep.

## Read line by line

```python
from io import StringIO

with StringIO("Python\nSQL\n") as file:
    for line in file:
        print(line.strip())
```

Output:

```text
Python
SQL
```

This example uses an in-memory text stream so you can try the loop without a file. With an actual file, use `with open("notes.txt", encoding="utf-8") as file:` and the same loop. The `with` statement closes the file even if an error occurs.

## Missing files

```python
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory() as folder:
    path = Path(folder) / "missing.txt"
    try:
        text = path.read_text(encoding="utf-8")
    except FileNotFoundError:
        print("File not found")
```

Output:

```text
File not found
```

## Practice

1. In a new temporary file, write two different lines and read them back.
2. Count the lines in a text stream using a loop.
3. Explain the difference between replacing a file and appending to it.

Next: [build a CSV expense report]({{ '/guides/python-csv-expense-tracker/' | relative_url }}).

Return to the [Python learning path]({{ '/learn/' | relative_url }}#python).
