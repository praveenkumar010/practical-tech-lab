---
title: "Python get_close_matches: Suggest corrections for mistyped ticket labels"
description: "Build a small human-reviewed label suggestion tool using the Python standard library."
category: Python
layout: default
date: 2026-12-16 18:50:00 +0530
---

A support-ticket import may contain a label such as billng instead of billing. Rather than silently rewriting the record, offer a suggestion for a reviewer.

## Build a suggestion function

Run this with Python 3. No external packages are needed.

```python
from difflib import get_close_matches

choices = ['billing', 'shipping', 'returns']
assert get_close_matches('billng', choices, n=2, cutoff=.75) == ['billing']
assert get_close_matches('xyz', choices, n=2, cutoff=.75) == []
```

Both assertions passed in local testing. The first returns a candidate list containing billing; the second returns an empty list.

The n argument caps the number of suggestions, not the number of comparisons. The cutoff is a similarity threshold between zero and one, not a probability that a correction is right.

## Integrate into an import review

Keep the original label and store suggested labels separately. Check exact membership first, and only suggest corrections for unknown labels. If several candidates appear, let a reviewer select one or reject all of them. Never use a fuzzy suggestion to assign access permissions or silently change financial records.

This approach compares character sequences, not meaning. It can miss synonyms and produce misleading matches for short strings. Normalize case and surrounding whitespace consistently if your label policy permits it. Large vocabularies may require a more efficient search strategy.

## Exercises

- Add a second similar label and inspect how the candidate list changes.
- Try cutoff values of 0.5 and 0.9 on the same typo.
- Record accepted and rejected suggestions in a review log and measure acceptance on a labelled sample.

These exercises and the import integration are untested.

Reference: [Python difflib documentation](https://docs.python.org/3/library/difflib.html#difflib.get_close_matches).

[Practice Python]({{ '/playground/' | relative_url }}) or [browse the guides]({{ '/' | relative_url }}#guides).
