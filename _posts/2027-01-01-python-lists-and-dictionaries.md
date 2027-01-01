---
title: "Python lists and dictionaries: Store and count values"
description: "Learn how to create, change and loop through lists and dictionaries with practical examples."
category: Python
layout: default
date: 2027-01-01 15:00:00 +0530
level: Beginner
prerequisite: Python variables and for loops
---

Lists and dictionaries store multiple values. A **list** keeps items in order; a **dictionary** connects each key to a value. This lesson builds on [decisions and loops]({{ '/guides/python-if-for-first-steps/' | relative_url }}).

## Create and access a list

```python
topics = ["Python", "SQL", "HTML"]
print(topics[0])
print(topics[-1])
print(len(topics))
```

Output:

```text
Python
HTML
3
```

The first index is **0**; `-1` selects the last item. Accessing an index outside the list raises `IndexError`.

## Change and loop through a list

```python
topics = ["Python", "SQL", "HTML"]
topics[1] = "SQLite"
topics.append("CSS")

for topic in topics:
    print(topic)
```

Output:

```text
Python
SQLite
HTML
CSS
```

`append` adds one item at the end. A loop reads the values in order. An empty list, `[]`, has no items, so its loop body does not run.

## Create a dictionary

```python
scores = {"Asha": 80, "Ravi": 70}
print(scores["Asha"])
scores["Ravi"] = 75
scores["Meera"] = 90
print(scores.get("Sam", 0))
```

Output:

```text
80
0
```

Names are keys and scores are values. Assigning a key updates it if it exists or adds it if it does not. `scores["Sam"]` would raise `KeyError`; `get("Sam", 0)` returns the default `0` when the key is missing.

## Combine both: count choices

```python
choices = ["Python", "SQL", "Python", "HTML"]
counts = {}

for choice in choices:
    counts[choice] = counts.get(choice, 0) + 1

for topic, count in counts.items():
    print(topic, count)
```

Output:

```text
Python 2
SQL 1
HTML 1
```

For a new choice, `get` starts at zero; every occurrence increases its count by one. `items()` supplies each key and value to the second loop. With an empty list the result remains an empty dictionary.

## Practice

1. Add another `"SQL"` to the list. Its count should be 2.
2. Change `choices` to `[]`. What does the program print?
3. Create a list of three numbers and print its first and last values.
4. Add a new name and score to `scores`, then use `get` to look up a missing name.

Try the examples in the [Python playground]({{ '/playground/' | relative_url }}). Next, explore [counting values with dictionaries]({{ '/guides/python-dictionary-frequency-map/' | relative_url }}), or return to the [Python learning path]({{ '/learn/' | relative_url }}#python).

Read more in the [official Python tutorial on data structures](https://docs.python.org/3/tutorial/datastructures.html).
