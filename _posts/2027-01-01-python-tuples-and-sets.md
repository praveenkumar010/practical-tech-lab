---
title: "Python tuples and sets"
description: "Practice python tuples and sets with examples and exercises."
category: Python
layout: default
date: 2027-01-01 16:00:00 +0530
level: Beginner
prerequisite: Lists and for loops
---

## Tuples keep ordered values
~~~python
point = (4, 7)
x, y = point
print(point[0])
print(x + y)
print(len(point))
~~~
Output:
~~~text
4
11
2
~~~
Tuples are ordered and immutable: you cannot assign to point[0]. They may still contain mutable objects. A one-item tuple needs a comma: (4,).

## Sets keep unique hashable values
~~~python
skills = {"Python", "SQL", "Python"}
print(len(skills))
print("Python" in skills)
skills.add("HTML")
print(len(skills))
~~~
Output:
~~~text
2
True
3
~~~
Set display order is not guaranteed. Add an existing value and the size does not change. Use set() for an empty set; {} creates an empty dictionary.

## Practice
1. What is len((3,))?
2. After adding 2 twice to an empty set, how many elements does it contain?

<details><summary>Show answers</summary><p>Both answers are 1.</p></details>

Return to the [Python learning path]({{ '/learn/' | relative_url }}#python).
