---
title: "Python Unicode normalization: Match equivalent search labels"
description: "Build consistent search keys for accented labels and case differences without changing the original display text."
category: Python
layout: default
date: 2026-12-14 12:00:00 +0530
---

A product catalog can contain visually identical labels with different Unicode representations. For example, an accented letter may be stored as one character or as a letter followed by a combining mark. Comparing raw strings can miss a match.

## Build a search key

Use the standard library, with no external dependencies:

```python
import unicodedata as u

def key(s):
    return u.normalize("NFC", s).casefold()

assert key("Cafe\u0301") == key("CAFÉ")
assert key("Straße") == key("STRASSE")
assert key("cafe") != key("café")
```

NFC combines canonically equivalent sequences where possible. Casefold is designed for caseless matching and can expand characters, such as the German sharp s. The final assertion demonstrates that this approach does not remove accents.

## Apply it to a catalog

Keep the original label for display and compute a separate key for matching. For a small catalog, compare the query key against each label key. For a larger catalog, build a dictionary from keys to lists of record IDs: multiple labels can map to the same key, so a single ID per key could silently discard records.

Do not replace primary keys, passwords or security identifiers with these search keys. Casefolding is not locale-specific, and normalization does not resolve visually confusable characters. For full Unicode canonical caseless matching, follow the Unicode specification rather than treating this simplified key as a universal algorithm.

## Exercises

1. Add two equivalent spellings of an accented label and return both original records.
2. Compare the behavior of lower() and casefold() on Straße.
3. Decide whether your catalog should ignore surrounding whitespace and document the policy.

The three core assertions were executed successfully in Python. The catalog extension and exercises are proposed work, not tested implementations.

Reference: [Python unicodedata documentation](https://docs.python.org/3/library/unicodedata.html) and [str.casefold](https://docs.python.org/3/library/stdtypes.html#str.casefold).

[Explore more TechByte guides]({{ '/' | relative_url }}#guides).
