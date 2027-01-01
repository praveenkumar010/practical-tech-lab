---
title: "Python errors and exceptions for beginners"
description: "Understand exceptions and handle invalid input with try and except."
category: Python
layout: default
date: 2027-01-01 15:00:00 +0530
level: Beginner
prerequisite: Strings, conditions and functions
---

## Understand an exception

Python raises an exception when an operation cannot complete. For example, `int("hello")` raises `ValueError`. A traceback shows where the error happened; read the final line and inspect the relevant code.

## Handle a specific error

```python
def parse_count(text):
    try:
        count = int(text)
    except ValueError:
        return "Please enter a whole number"
    return f"Count: {count}"

print(parse_count("12"))
print(parse_count("twelve"))
```

Output:

```text
Count: 12
Please enter a whole number
```

Only the conversion is inside the `try` block. When it raises `ValueError`, Python runs the matching `except` block. The second `return` runs only after a successful conversion. This example accepts negative numbers; add a separate check if they are not allowed.

## Raise an error when a value is unsuitable

```python
def average(values):
    if not values:
        raise ValueError("Provide at least one number")
    return sum(values) / len(values)

print(average([2, 4, 6]))
try:
    average([])
except ValueError as error:
    print(error)
```

Output:

```text
4.0
Provide at least one number
```

Avoid a bare `except:`: it can hide problems you did not intend to handle. Decide where the caller can respond usefully to each error.

## Practice

1. Pass `"0"` and `"-2"` to `parse_count`. What happens?
2. Add a condition that rejects negative numbers.
3. Explain what happens if the empty-list check is removed from `average`.

Next: [reading and writing files]({{ '/guides/python-files-basics/' | relative_url }}).

Return to the [Python learning path]({{ '/learn/' | relative_url }}#python).
