---
title: "Python variables and data types: Your first practical program"
description: "Learn variables, strings, numbers, reassignment and simple calculations with a tested Python example."
category: Python
layout: default
date: 2026-12-31 15:00:00 +0530
level: Beginner
prerequisite: No programming experience
---

A variable is a name that refers to a value. This lesson uses a small stationery order to introduce text, numbers and calculations. You need Python 3 or the [TechByte playground]({{ '/playground/' | relative_url }}).

## Your first program

Save the code as `order.py` and run `python order.py` in a terminal. On systems where that command points to another version, try `python3 order.py`. You can also paste it into the Python playground and run it there.

```python
item = "Notebook"
price = 45
quantity = 3

subtotal = price * quantity

print("Item:", item)
print("Quantity:", quantity)
print("Subtotal:", subtotal)

quantity = 4
subtotal = price * quantity
print("Updated subtotal:", subtotal)
```

Output:

```text
Item: Notebook
Quantity: 3
Subtotal: 135
Updated subtotal: 180
```

Here `item` refers to the text `"Notebook"`; `price` and `quantity` refer to whole numbers. The `*` operator multiplies the two numbers. `print()` displays its arguments, separated by spaces by default.

## Read an assignment

In `quantity = 3`, the equals sign assigns the value on its right to the name on its left. Later, `quantity = 4` makes the same name refer to a different value.

**Changing `quantity` does not automatically recalculate `subtotal`.** The second `subtotal = price * quantity` evaluates the expression again. Without it, `subtotal` would still be 135.

Names are case-sensitive: `price` and `Price` are different names. Use meaningful names and do not put spaces in them; `unit_price` is valid. Python also reserves words such as `if` and `for`, which cannot be variable names.

## Values have types

| Example | Type | Use |
| --- | --- | --- |
| `"Notebook"` | `str` | Text |
| `45` | `int` | Whole number |
| `2.5` | `float` | Approximate decimal number |
| `True` | `bool` | True or false |

Quotes matter: `"3"` is text and `3` is an integer. With text, `"3" * 2` produces `"33"`; with numbers, `3 * 2` produces `6`. Python raises a `TypeError` if you try to add a string to an integer directly.

For text containing a valid whole number, `int("4")` produces the integer `4`. An invalid value such as `int("four")` raises `ValueError`. Do not assume user input is valid.

## Try it yourself

1. Change the price to 20 and the initial quantity to 5. What subtotal do you expect?
2. Add a variable `delivery = 15` and print `subtotal + delivery`. With the original code and updated quantity of 4, the result is 195.
3. Remove the second calculation of `subtotal` and predict the output before running the program. Restore the calculation afterward.

## Common mistakes and limits

- `Print(...)` fails because Python uses the lowercase name `print`.
- Leaving quotes off `Notebook` makes Python look for a variable with that name.
- The example uses whole currency units to keep arithmetic simple. Real money applications need a deliberate rounding policy and an appropriate representation, such as integer minor units or `decimal.Decimal`; binary floating-point values can introduce rounding surprises.
- These snippets do not accept user input yet. The next project introduces `input()` and comparisons.

Continue with [the seven-session Python quiz project]({{ '/guides/python-first-week-quiz-project/' | relative_url }}) or return to the [Python learning path]({{ '/learn/' | relative_url }}#python).

## Official references

- [Python tutorial: An informal introduction](https://docs.python.org/3/tutorial/introduction.html)
- [Python built-in functions: print and int](https://docs.python.org/3/library/functions.html)
