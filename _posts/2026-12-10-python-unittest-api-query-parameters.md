---
title: "Python unittest: Test API Query Parameters Without Network Requests"
description: "Build three repeatable unit tests for a URL query builder using Python unittest, including special characters, repeated values and empty input."
category: Python
layout: default
date: 2026-12-10 05:55:00 +0530
---

A URL builder can look correct when printed but still break when a search term contains an ampersand or plus sign. Instead of manually checking every output, create repeatable tests that run offline. This guide focuses on testing rather than constructing complete API URLs.

## 1. Create the function

Create a new folder and save this as `query_builder.py`:

```python
from urllib.parse import urlencode

def query(params):
    return urlencode(params, doseq=True)
```

The function accepts a dictionary of query parameters and returns an encoded query string without a leading question mark. For a fuller explanation of encoding, see the [URL encoding guide]({{ '/guides/python-urlencode-query-parameters/' | relative_url }}).

## 2. Write three tests

Save this as `test_query_builder.py` in the same folder:

```python
import unittest
from urllib.parse import parse_qs
from query_builder import query

class QueryTests(unittest.TestCase):
    def test_special(self):
        self.assertEqual(
            parse_qs(query({"q": "C++ & Python"})),
            {"q": ["C++ & Python"]}
        )

    def test_multiple(self):
        self.assertEqual(
            parse_qs(query({"tag": ["python", "sql"]})),
            {"tag": ["python", "sql"]}
        )

    def test_empty(self):
        self.assertEqual(query({}), "")

if __name__ == "__main__":
    unittest.main()
```

Each method beginning with `test_` is a separate test. The first two decode the generated string and compare its meaning with the expected dictionary, rather than depending on the order of encoded parameters. The third checks the exact empty-string contract.

## 3. Run the suite

From the folder containing both files:

```bash
python -m unittest -v
```

On systems where Python 3 is invoked as `python3`, substitute that command. You should see three successful tests and a final `OK`.

The function and all three assertions were executed together in Python and passed. The separate-file import and terminal discovery command have not been independently tested.

## 4. Understand a regression

Imagine a future edit removes `doseq=True`. A list of tags would then be encoded as a single string representation rather than repeated parameters. The multiple-values test is designed to catch that change. This mutation is a suggested experiment, not a separately executed test.

When a test fails, read the expected and actual values before editing the implementation. Do not change the expected value merely to make a failing test pass.

## 5. Know what the tests do not prove

These tests never contact a server. They do not prove that a real API accepts the parameters, that authentication works, or that a URL has a safe destination. Both encoding and decoding use the Python standard library, so an independent protocol fixture would provide stronger coverage. Also, parse_qs ignores blank values by default; use keep_blank_values=True if empty values are part of your contract.

## 6. Practice exercises

These extensions are left untested for you to implement:

1. Add a test for a Unicode search term such as café.
2. Add a blank-value test using keep_blank_values=True.
3. Add a fixed encoded-string assertion for a single parameter containing a literal plus sign.
4. Decide whether unsupported input types should raise an exception, document that contract, and test it with assertRaises.

## References

- [Python unittest documentation](https://docs.python.org/3/library/unittest.html)
- [Python urllib.parse documentation](https://docs.python.org/3/library/urllib.parse.html)
