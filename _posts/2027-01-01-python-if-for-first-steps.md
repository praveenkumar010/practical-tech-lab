---
title: "Python if statements and for loops: Your first decision and repetition"
description: "Learn comparisons, if and else, for loops, indentation, and counters with a small tested Python program."
category: Python
layout: default
date: 2027-01-01 15:00:00 +0530
level: Beginner
prerequisite: Python variables, numbers and print
---

A program can make a decision and repeat an action. This lesson builds on [Python variables]({{ '/guides/python-variables-first-program/' | relative_url }}). You will check practice scores against a target and count how many meet it.

## Make a decision with if and else

A comparison produces `True` or `False`. For example, `70 >= 70` is true, while `69 >= 70` is false. An `if` statement runs its indented block when the condition is true; `else` handles the other case.

```python
score = 70
if score >= 70:
    print("Target met")
else:
    print("Keep practicing")
```

The colon starts a block, and the spaces before each `print` show which block it belongs to. Use consistent indentation: four spaces is a common convention. The operator `==` compares two values; the single `=` assigns a value.

## Repeat and count

Run this complete program in Python 3 or the [TechByte playground]({{ '/playground/' | relative_url }}). It uses a list to keep three scores in order:

```python
scores = [42, 70, 85]
target = 70
met_count = 0

for score in scores:
    if score >= target:
        print(score, "meets the target")
        met_count = met_count + 1
    else:
        print(score, "needs more practice")

print("Total meeting target:", met_count)
```

Expected output:

```text
42 needs more practice
70 meets the target
85 meets the target
Total meeting target: 2
```

For each value in `scores`, Python assigns the next value to `score` and runs the loop body. When the condition is true, the counter increases by one. Notice that `70` qualifies because `>=` includes equality. The final `print` has no indentation, so it runs **once after** the loop.

## Trace the counter

| Score | Meets target? | Counter afterward |
| --- | --- | --- |
| 42 | No | 0 |
| 70 | Yes | 1 |
| 85 | Yes | 2 |

If the list is empty, the loop body does not run, and the final count is zero. This example assumes all scores and the target are numbers; it does not validate input.

## Practice

1. Change the target to `85`. The final count should be `1`.
2. Add `100` to the original list. With a target of `70`, the final count should be `3`.
3. Replace the list with `[]`. Predict the final line before running it.
4. Change `>=` to `>` and explain why a score of exactly `70` no longer meets the target.

**Common mistakes:** forgetting a colon, indenting the final `print` inside the loop, or writing `=` instead of `==` for an equality comparison. Python names and keywords are case-sensitive.

Next, follow the [seven-session quiz project]({{ '/guides/python-first-week-quiz-project/' | relative_url }}), or return to the [Python learning path]({{ '/learn/' | relative_url }}#python). The quiz also introduces input, functions and lists in more detail.

Read the official Python tutorial for [if statements and for statements](https://docs.python.org/3/tutorial/controlflow.html).

**Verification:** The complete scores program and the practice boundary cases were run with Python 3.12.16.
