---
title: "Python tokenize: Extract real comments without matching hashes inside strings"
description: "Build a small source review helper that finds Python comments and their line numbers without confusing strings with comments."
category: Python
layout: default
date: 2026-12-17 14:00:00 +0530
---

Suppose you are reviewing a repository for TODO notes. Searching for every hash character also finds strings containing colors, URL fragments or sample text. Python's tokenizer can distinguish those strings from actual comments without executing the source.

## Build the comment extractor

Save this example as review.py and run it with Python 3.

```python
import io
import tokenize

def comments(source):
    return [
        (t.start[0], t.string)
        for t in tokenize.generate_tokens(io.StringIO(source).readline)
        if t.type == tokenize.COMMENT
    ]

source = '''# heading
message = "# not a comment"
print(message) # trailing
'''

assert comments(source) == [(1, '# heading'), (3, '# trailing')]
assert comments('x = "#"\n') == []
assert comments('x = 1 # note\n') == [(1, '# note')]
print(comments(source))
```

Expected output:

```text
[(1, '# heading'), (3, '# trailing')]
```

All three assertions passed on Python 3.13.5. The source is treated as data: the embedded print statement is never executed.

## How it works

The tokenizer consumes a callable that returns one line at a time. StringIO supplies that callable for text already in memory. Each token includes its type, original text and start and end positions. The COMMENT type identifies actual comments; the first element of the start position is the one-based line number.

For a real Python file, use tokenize.open to read its declared source encoding, then pass the resulting text to comments. To find TODO notes, filter the returned comment strings rather than the original source. This also lets a review tool report the exact file and line number.

## Limitations and safe use

A docstring is a string, not a comment. This helper intentionally ignores docstrings. The tokenizer is designed for syntactically valid Python; malformed input can raise TokenError or other exceptions, and successful tokenization does not prove that code is valid. Report failed files separately instead of treating them as having no comments. For large repositories, limit file sizes and scan only the intended source directories. Do not automatically delete comments: encoding declarations, shebangs and tooling directives may matter.

## Exercises

- Filter the results for TODO and FIXME markers, ignoring case.
- Add the zero-based column from t.start[1] to each result.
- Read a small local Python file with tokenize.open and print its comment locations.

These extensions are untested. See the [Python tokenize documentation](https://docs.python.org/3/library/tokenize.html) and practice more examples in the [TechByte Python playground]({{ '/playground/' | relative_url }}).
