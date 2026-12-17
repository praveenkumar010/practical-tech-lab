---
title: "Python tomllib: Validate worker configuration before startup"
description: "Parse TOML settings and reject invalid retry counts before a background worker starts."
category: Python
layout: default
date: 2026-12-17 19:50:00 +0530
---

A worker that discovers a malformed retry setting after starting can waste requests or fail halfway through a job. Python 3.11 introduced tomllib, a standard-library TOML reader. Parsing checks syntax; your application must still check meaning.

## Build a small configuration validator

Save this as config_check.py:

```python
import tomllib

def settings(text):
    d = tomllib.loads(text)['worker']
    n = d['retries']
    url = d['endpoint']
    if (type(n) is not int or not 0 <= n <= 5
            or not isinstance(url, str)
            or not url.startswith('https://')):
        raise ValueError('invalid worker settings')
    return url, n

assert settings('[worker]\nendpoint="https://example.com"\nretries=3') == (
    'https://example.com', 3)
for v in ['true', '6', '"3"']:
    try:
        settings('[worker]\nendpoint="https://example.com"\nretries=' + v)
    except ValueError:
        pass
    else:
        raise AssertionError(v)
```

The valid case returns the endpoint and integer 3. All three invalid retry cases are rejected. These four checks passed locally.

## Why check the exact type?

Python treats bool as a subclass of int, so isinstance(True, int) is true. An exact type check prevents a TOML boolean from becoming a retry count. The range check limits the number of retries according to this example's policy, not a universal recommendation.

For a real file, read UTF-8 text using pathlib.Path.read_text(encoding='utf-8'), then call settings. Alternatively, tomllib.load accepts a binary file object. At the application boundary, report TOMLDecodeError, missing keys (KeyError), invalid values and file errors clearly; do not silently substitute defaults for malformed settings.

## Limits

The HTTPS prefix is only a demonstration check, not URL validation or an SSRF defense. This code does not validate every possible table shape, reject unknown keys or contact the endpoint. Limit untrusted input size, keep secrets out of committed configuration, and never log credentials. tomllib reads TOML but does not write it.

## Exercises

- Reject missing or unknown worker keys with a helpful message.
- Add a timeout setting with a documented numeric range.
- Test malformed TOML and a worker value that is not a table.

These extensions are untested. See the [official tomllib reference](https://docs.python.org/3/library/tomllib.html) and the [TechByte guide library]({{ '/library/' | relative_url }}).
