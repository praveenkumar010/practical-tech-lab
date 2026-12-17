---
title: "Python configparser: Layer INI settings for different environments"
description: "Merge shared and environment-specific INI settings, parse typed values and reject invalid worker configuration."
category: Python
layout: default
date: 2026-12-17 22:00:00 +0530
---

A small worker may need two threads on a laptop and four on a staging server. Rather than copy every setting into two files, keep shared defaults in one INI file and override only the differences. Python's standard library can merge these files in order.

## Build and test the loader

Save this example as settings.py. It uses strings so you can run it without creating any files.

```python
import configparser

def settings(base, override):
    p = configparser.ConfigParser(interpolation=None)
    p.read_string(base)
    p.read_string(override)
    n = p.getint('worker', 'threads')
    enabled = p.getboolean('worker', 'enabled')
    if not 1 <= n <= 16:
        raise ValueError('threads out of range')
    return n, enabled, p.get('worker', 'label')

b = '[worker]\nthreads=2\nenabled=yes\nlabel=100% ready'
assert settings(b, '[worker]\nthreads=4') == (4, True, '100% ready')
assert settings(b, '[worker]\nenabled=no') == (2, False, '100% ready')

for x in ['0', 'many']:
    try:
        settings(b, '[worker]\nthreads=' + x)
    except ValueError:
        pass
    else:
        raise AssertionError(x)

print('4 checks passed')
```

All four checks passed locally. The first override changes the thread count but preserves the label and enabled flag. The second changes only the flag. Invalid counts are rejected.

## Understand the merge

Each call to read_string reads another source into the same parser. Later values replace earlier values for matching section and option names. Unchanged options remain available. getint and getboolean convert strings to the expected types; getboolean recognizes values such as yes, no, true and false. The range check is an application policy, not a parser feature.

Interpolation is disabled here so that a literal percent sign in a label is accepted. If you need interpolation, enable it deliberately and test the resulting substitutions. Option names are case-insensitive by default, while section names are case-sensitive.

## Move to files

For required configuration files, read each explicitly with pathlib.Path.read_text(encoding='utf-8') and pass the resulting strings to settings. This avoids silently ignoring a missing required file, which ConfigParser.read can do. Catch file errors, configparser.Error and ValueError at startup and report the relevant filename without printing secrets. The file adaptation is not separately tested here.

## Limitations and exercises

INI does not provide a schema, automatic environment-variable overrides or rich nested data. This example does not reject unknown options. Keep credentials outside committed configuration.

- Add a required timeout option and validate its range.
- Reject unexpected options in the worker section.
- Test a missing section and an invalid boolean.

These extensions are untested. Read the [official configparser reference](https://docs.python.org/3/library/configparser.html), compare with the [TOML validator]({{ '/guides/python-tomllib-validate-config/' | relative_url }}), or browse the [guide library]({{ '/library/' | relative_url }}).
