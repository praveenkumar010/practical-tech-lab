---
title: "Python ChainMap: Layer configuration without copying dictionaries"
description: "Implement predictable command-line, environment and default configuration precedence with collections.ChainMap."
category: Python
layout: default
date: 2026-12-13 19:55:00 +0530
---

A command-line tool may have three sources of settings: built-in defaults, environment overrides and explicit command-line options. The highest-priority source should win, but missing options should fall back to the next source.

## Build the configuration

Use Python 3 and its standard library. These dictionaries simulate already-parsed settings, so no external packages or environment changes are required.

```python
from collections import ChainMap

defaults = {"timeout": 30, "retries": 2}
env = {"timeout": 15}
cli = {}

cfg = ChainMap(cli, env, defaults)
assert cfg["timeout"] == 15
print(cfg["retries"])  # 2

cfg["timeout"] = 5
assert cli == {"timeout": 5}
assert env["timeout"] == 15

del cfg["timeout"]
assert cfg["timeout"] == 15
```

ChainMap searches the dictionaries from left to right. The first dictionary containing a key wins. The initial timeout is 15 because the CLI dictionary is empty. The retry count comes from defaults.

Assignment and deletion affect only the first dictionary. Deleting the CLI override reveals the environment value again; it does not remove that value.

## When to use it

A ChainMap is a live view, not a frozen configuration. Changes to the underlying dictionaries are visible through the view. For a snapshot, use dict(cfg); this makes a shallow copy, so nested mutable values remain shared.

A missing key raises KeyError when accessed with brackets. Use get when an optional setting has a meaningful fallback. A key explicitly mapped to None still wins over lower-priority values.

## Production considerations

Real environment variables are strings. Convert and validate them before layering; reject negative timeouts and invalid retry counts. ChainMap does not recursively merge nested dictionaries, validate types, or synchronize concurrent mutations. Avoid logging configuration containing credentials.

## Exercises

1. Add a retries override to cli and predict the result.
2. Change defaults after creating cfg and observe the live view.
3. Write a validator that accepts only positive integer timeouts.

The precedence, assignment and deletion assertions were executed successfully in Python. The exercises are left for the reader.

Reference: [Python ChainMap documentation](https://docs.python.org/3/library/collections.html#collections.ChainMap).

Explore the [developer playground]({{ '/playground/' | relative_url }}).
