---
title: "Python textwrap: Build compact support ticket previews"
description: "Create predictable plain-text previews without splitting ordinary words."
category: Python
layout: default
date: 2026-12-15 06:15:00 +0530
---

A support queue needs short previews, not entire customer messages. Python's standard library can collapse whitespace and shorten text at word boundaries without a dependency.

## Runnable example

```python
import textwrap

def preview(message):
    return textwrap.shorten(message, width=24, placeholder="...")

assert preview("  Printer   offline  again today ") == "Printer offline again..."
assert preview("OK") == "OK"
assert preview("x" * 30) == "..."
print(preview("  Printer   offline  again today "))
```

Expected output: `Printer offline again...`.

The function collapses whitespace before deciding whether the text fits. The placeholder counts toward the width. If a whole word cannot fit with the placeholder, the result can be just the placeholder, as the third assertion demonstrates. The original message remains unchanged: store it separately and use the preview only for display.

## Limitations and design choices

The width measures Python string characters, not terminal display cells or browser pixels. Emoji and combining characters can therefore appear wider or narrower than expected. This is not an HTML sanitizer or a privacy filter; escape text when rendering HTML and avoid exposing sensitive ticket content. A long unbroken identifier may disappear entirely, so display identifiers in a separate field.

All three assertions passed in a local Python run using the same shortening expression. No third-party package is required.

## Exercises

Try widths of 12 and 40, add a test for an empty message, and design a separate preview policy for long identifiers. These extensions are not tested here.

Practice in the [Python playground]({{ '/playground/' | relative_url }}). See the [Python textwrap reference](https://docs.python.org/3/library/textwrap.html#textwrap.shorten).
