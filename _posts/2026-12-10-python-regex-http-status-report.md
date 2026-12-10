---
layout: default
title: "Python Regex: Count HTTP Status Codes in Application Logs"
description: "Extract status codes from plain-text logs, count responses and identify malformed records with Python regex and Counter."
category: Python
date: 2026-12-10 16:50:00 +0530
---

When a service starts returning errors, counting response codes can help you decide whether to investigate rate limits, server failures or missing routes. This small offline exercise uses synthetic logs and Python's standard library.

## 1. Create a sample log

Save these lines as `requests.log`:

```text
INFO request completed status=200
WARN request completed status=429
ERROR request completed status=503
INFO request completed status=200
INFO startup
INFO request completed status=999
```

## 2. Extract and count codes

Save as `status_report.py`:

```python
import re
from collections import Counter

def summarize(lines):
    counts = Counter()
    skipped = 0
    for line in lines:
        match = re.search(r"\bstatus=([1-5][0-9]{2})(?=\s|$)", line)
        if match:
            counts[int(match.group(1))] += 1
        else:
            skipped += 1
    return dict(sorted(counts.items())), skipped

if __name__ == "__main__":
    with open("requests.log", encoding="utf-8") as file:
        counts, skipped = summarize(file)
    print(counts)
    print("Skipped:", skipped)
```

Run `python status_report.py` in the directory containing both files.

Expected output:

```text
{200: 2, 429: 1, 503: 1}
Skipped: 2
```

## 3. Understand the pattern

- The word boundary before status prevents matching a suffix such as mystatus.
- The capturing group accepts exactly three ASCII digits, starting with 1 through 5.
- The lookahead requires whitespace or the end of the line after the code, so status=2000 is not mistaken for 200.
- group(1) returns only the captured digits. Converting to an integer makes numeric sorting straightforward.

Counter increments each code without needing to initialize a dictionary entry manually. Iterating over the file avoids loading the entire log into memory.

## 4. Verify edge cases

```python
from status_report import summarize

assert summarize([]) == ({}, 0)
assert summarize(["status=2000", "status=abc", "status=404"]) == ({404: 1}, 2)
```

The core function was executed against the sample and both edge cases. All assertions passed. The file-reading wrapper and exercises were not separately executed.

## 5. Interpret the report carefully

429 commonly indicates rate limiting, while 503 indicates service unavailability. Counts alone do not establish a root cause. The parser assumes one whitespace-delimited status field per line; it accepts the numeric range 100–599, not just officially assigned codes. It does not parse JSON logs, distinguish request retries or validate timestamps. A skipped line may be a normal startup message rather than an error. Never upload private production logs to public tools.

## Practice

1. Count all 5xx responses and calculate their percentage among matched records; handle zero matches.
2. Add a separate count for lines without a status field.
3. Adapt the parser for JSON logs using json.loads instead of regex.
4. Add a command-line filename argument and a helpful missing-file error.

## Further reading

- [Python regular expressions](https://docs.python.org/3/library/re.html)
- [Python Counter](https://docs.python.org/3/library/collections.html#collections.Counter)
- [Python logging tutorial]({{ '/guides/python-logging-basics/' | relative_url }})
- [All TechByte guides]({{ '/' | relative_url }}#guides)
