---
title: "Python operators and Boolean values"
description: "Practice python operators and boolean values with examples and exercises."
category: Python
layout: default
date: 2027-01-01 16:00:00 +0530
level: Beginner
prerequisite: Variables and numbers
---

## Arithmetic and comparisons
~~~python
print(17 // 5)
print(17 % 5)
print(17 / 5)
print(8 >= 8)
print(8 != 8)
~~~
Output:
~~~text
3
2
3.4
True
False
~~~
Floor division rounds down: -7 // 3 is -3. The remainder operator is %. True division uses /.

## Combine conditions
~~~python
age = 20
has_ticket = True
print(age >= 18 and has_ticket)
print(age < 18 or not has_ticket)
~~~
Output:
~~~text
True
False
~~~
The operators and, or and not combine or reverse Boolean conditions. Use == to compare values; = assigns a value.

## Practice
1. Split 19 items into groups of 4. How many full groups and items remain?
2. Change has_ticket to False. Predict the output.

<details><summary>Show answers</summary><p>Four groups and three items remain. The outputs become False and True.</p></details>

Return to the [Python learning path]({{ '/learn/' | relative_url }}#python).
