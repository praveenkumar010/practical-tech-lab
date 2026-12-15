---
layout: default
title: "Python dataclasses.replace: Create validated configuration variants"
description: "Create a new immutable retry configuration without changing the original."
category: Python
date: 2026-12-16 00:00:00 +0530
---

When a batch job needs a longer timeout than an interactive request, changing a shared configuration can affect unrelated callers. Use a frozen dataclass and create a variant instead.

```python
from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Plan:
    retries: int = 2
    timeout: int = 10

    def __post_init__(self):
        if self.retries < 0 or self.timeout <= 0:
            raise ValueError("invalid plan")

a = Plan()
b = replace(a, timeout=30)
assert (a.timeout, b.timeout, b.retries) == (10, 30, 2)

try:
    replace(a, retries=-1)
except ValueError:
    pass
else:
    raise AssertionError("validation was skipped")
```

The original plan retains its ten-second timeout. The new plan inherits the retry count and receives the new timeout. The replacement calls the generated constructor, which runs the validation hook again. Both assertions were checked locally.

This pattern is useful when passing configuration between functions without shared mutation. It does not implement retries or enforce a network timeout by itself.

### Limitations

Frozen dataclasses do not recursively freeze mutable fields. A list inside a frozen instance can still be changed, and replacement does not deep-copy it. Fields declared with init=False cannot be supplied as replacement arguments. Type annotations alone do not validate runtime types.

### Exercise

Add a positive backoff field and construct a variant with a different backoff. Check that the original stays unchanged and that invalid values raise an exception. This extension is not tested here.

Read the [official dataclasses documentation](https://docs.python.org/3/library/dataclasses.html#dataclasses.replace) and try the example in the [Python playground]({{ '/playground/' | relative_url }}).
