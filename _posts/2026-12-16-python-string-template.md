---
title: "Python string.Template: Validate reusable ticket messages"
description: "Render named placeholders and catch missing fields before exporting support messages."
category: Python
layout: default
date: 2026-12-16 05:00:00 +0530
---

A support team stores message templates separately from ticket data. Instead of concatenating strings, use the standard library's Template class to give each field a name and detect missing data before exporting a message.

## Render a ticket

Save this as ticket.py and run with Python 3.

```python
from string import Template

s = Template('Hello $name, ticket ${ticket}: $$0 due')
assert s.substitute(name='Ana', ticket=7) == 'Hello Ana, ticket 7: $0 due'

try:
    s.substitute(name='Ana')
except KeyError as e:
    assert e.args == ('ticket',)
else:
    raise AssertionError

assert s.safe_substitute(name='Ana') == 'Hello Ana, ticket ${ticket}: $0 due'
```

The first assertion checks a complete message. Braces delimit a placeholder when adjacent text could otherwise become part of its name. Two dollar signs produce a literal dollar sign. The second test catches a missing field; the third demonstrates why safe_substitute is useful for previews but not for final exports: unresolved placeholders remain visible.

## Choose a rendering policy

Use substitute for final exports and catch KeyError or ValueError at the boundary to report the failed record. Use safe_substitute only for an explicitly incomplete preview. Despite its name, it does not sanitize input or guarantee a complete message. Extra mapping keys are ignored.

## Limitations

Template does not evaluate Python expressions or escape HTML, SQL or shell syntax. Use context-specific escaping or parameterized APIs when output is consumed by another system. Do not send messages automatically merely because rendering succeeded.

## Practice

- Add a priority placeholder and test a missing priority.
- Render three records and collect errors without exporting incomplete messages.
- Try a literal dollar sign next to a named placeholder.

The main example was executed successfully; exercises are untested.

Reference: [Python template strings](https://docs.python.org/3/library/string.html#template-strings).

Practice in the [Python playground]({{ '/playground/' | relative_url }}).
