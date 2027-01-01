---
title: "Python strings and user input"
description: "Work with text, string methods and input in Python."
category: Python
layout: default
date: 2027-01-01 15:00:00 +0530
level: Beginner
prerequisite: Variables and print
---

## Store and combine text

A string stores text. Quotes mark where it begins and ends.

```python
name = "  Asha  "
clean_name = name.strip()
print("Hello, " + clean_name)
print(clean_name.lower())
print(len(clean_name))
```

Output:

```text
Hello, Asha
asha
4
```

`strip()` removes whitespace from both ends; `lower()` returns a lowercase string. Neither changes the original variable unless you assign the result. Python is case-sensitive: write `lower()`, not `Lower()`.

## Read input

In a terminal, run:

```python
name = input("What is your name? ")
print(f"Hello, {name.strip()}!")
```

If the user types ` Asha `, the greeting is `Hello, Asha!`. `input()` returns a string even if someone types digits. For numerical calculations, convert it, for example `int("12")` produces the integer 12. Invalid text such as `int("hello")` raises `ValueError`; you will learn to handle that in the errors lesson. This example needs interactive input; run it locally if the playground does not support input.

## Practice

1. Print a city name in lowercase and its length.
2. Predict the difference between `"2" + "3"` and `2 + 3`, then try both.
3. Ask for a favourite language and print it in a greeting.

Next: [operators and Boolean values]({{ '/guides/python-operators-and-booleans/' | relative_url }}).

Return to the [Python learning path]({{ '/learn/' | relative_url }}#python).
