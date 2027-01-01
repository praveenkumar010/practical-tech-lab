---
title: "Python functions: parameters and return values"
description: "Break a Python program into reusable functions and return results."
category: Python
layout: default
date: 2027-01-01 15:00:00 +0530
level: Beginner
prerequisite: Variables, conditions and loops
---

## Define and call a function

A function groups instructions under a name. Parameters are names for values passed into the function.

```python
def greeting(name):
    return f"Hello, {name}!"

message = greeting("Asha")
print(message)
print(greeting("Ravi"))
```

Output:

```text
Hello, Asha!
Hello, Ravi!
```

`def` defines the function; calling `greeting("Asha")` supplies an argument. `return` sends a value back to the caller. Unlike `print`, it does not display the value by itself.

## Return a calculated result

```python
def count_passing(scores, target):
    count = 0
    for score in scores:
        if score >= target:
            count += 1
    return count

print(count_passing([55, 70, 90], 70))
print(count_passing([], 70))
```

Output:

```text
2
0
```

The variable `count` is local to this function call. Each call starts a fresh count. If a function reaches its end without a `return`, Python returns `None`.

## Check your understanding

1. Change the target to 90; predict the result.
2. Write a function that takes two numbers and returns their sum.
3. Explain why placing `return count` inside the loop would stop the function early.

Next, apply your skills in the [quiz project]({{ '/guides/python-first-week-quiz-project/' | relative_url }}).

Return to the [Python learning path]({{ '/learn/' | relative_url }}#python).
