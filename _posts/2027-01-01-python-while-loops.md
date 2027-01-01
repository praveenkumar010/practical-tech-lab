---
title: "Python while loops and stopping conditions"
description: "Practice python while loops and stopping conditions with examples and exercises."
category: Python
layout: default
date: 2027-01-01 16:00:00 +0530
level: Beginner
prerequisite: Conditions and Boolean operators
---

## Repeat while a condition is true
~~~python
remaining = 3
while remaining > 0:
    print(remaining)
    remaining -= 1
print("Done")
~~~
Output:
~~~text
3
2
1
Done
~~~
Python checks the condition before each iteration. Updating remaining ensures this loop stops. When it starts at zero, the body never runs.

## Stop early
~~~python
number = 0
while number < 10:
    number += 1
    if number == 3:
        break
    print(number)
print("Stopped at", number)
~~~
Output:
~~~text
1
2
Stopped at 3
~~~
break exits the nearest loop. A for loop is often simpler for a known collection; while is useful when continuation depends on a changing condition.

## Practice
1. Start the countdown at 2. What is printed?
2. Change the break value to 2. Which number is printed before stopping?

<details><summary>Show answers</summary><p>1. 2, 1, Done. 2. 1.</p></details>

Return to the [Python learning path]({{ '/learn/' | relative_url }}#python).
