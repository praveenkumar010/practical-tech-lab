---
layout: default
title: "Python URL Encoding: Build API Query Parameters Safely"
description: "Use urllib.parse.urlencode to encode search terms, repeated filters and Unicode characters, then test the resulting query without making network requests."
category: Python
date: 2026-12-10 03:55:00 +0530
---

Suppose a search endpoint accepts a keyword, multiple tags and a page number. A user searches for `Python & SQL`. If you simply concatenate the keyword onto a URL, the ampersand can be interpreted as a separator between parameters rather than part of the search term.

Python's standard library can encode these values correctly. This exercise builds URLs locally; it does not call a real API or require an API key.

## 1. Encode a dictionary

```python
from urllib.parse import urlencode

params = {
    "q": "Python & SQL",
    "tag": ["beginner", "api"],
    "page": 2,
}

print(urlencode(params, doseq=True))
```

Expected output:

```text
q=Python+%26+SQL&tag=beginner&tag=api&page=2
```

Spaces become plus signs, the literal ampersand becomes `%26`, and `doseq=True` expands the tag list into repeated keys. Not every API accepts repeated keys; check its documentation before choosing this representation.

## 2. Build a reusable helper

Save this as `query_builder.py`:

```python
from urllib.parse import urlencode, urlsplit, parse_qs


def build_url(base, params):
    parts = urlsplit(base)
    if (
        parts.scheme not in ("http", "https")
        or not parts.netloc
        or parts.query
        or parts.fragment
    ):
        raise ValueError(
            "Expected HTTP(S) base URL without query or fragment"
        )
    return base + "?" + urlencode(params, doseq=True)


if __name__ == "__main__":
    url = build_url(
        "https://example.com/search",
        {"q": "Python & SQL", "tag": ["beginner", "api"], "page": 2},
    )
    print(url)
    print(parse_qs(urlsplit(url).query))
```

The first line of output is:

```text
https://example.com/search?q=Python+%26+SQL&tag=beginner&tag=api&page=2
```

The second line is:

```text
{'q': ['Python & SQL'], 'tag': ['beginner', 'api'], 'page': ['2']}
```

The helper deliberately rejects a base URL with an existing nonempty query or fragment instead of silently combining them. It assumes the base is a trusted, well-formed URL without trailing query or fragment delimiters.

## 3. Test the values rather than guessing

Save the following as `test_query_builder.py` beside the first file:

```python
from urllib.parse import parse_qs, urlsplit
from query_builder import build_url

url = build_url(
    "https://example.com/search",
    {"q": "Python & SQL", "tag": ["beginner", "api"], "page": 2},
)
assert parse_qs(urlsplit(url).query) == {
    "q": ["Python & SQL"],
    "tag": ["beginner", "api"],
    "page": ["2"],
}

assert build_url(
    "https://example.com", {"q": "café"}
).endswith("q=caf%C3%A9")

for bad in [
    "ftp://example.com",
    "https://example.com?a=1",
    "https://example.com/#x",
    "/search",
]:
    try:
        build_url(bad, {"q": "x"})
    except ValueError:
        pass
    else:
        raise AssertionError(bad)

print("All checks passed")
```

Run `python test_query_builder.py` from the folder containing both files. The equivalent core function and six checks were executed successfully in Python during preparation. The separate-file command itself was not tested.

## 4. Understand the limits

- Encoding is not encryption. Do not put passwords or access tokens in query strings: URLs can appear in logs and browser history.
- URL parsing is not comprehensive validation. This helper is not a security boundary and does not protect a server against requests to untrusted destinations.
- Query encoding is different from encoding a URL path segment or a JSON request body.
- Empty lists produce no repeated parameter; `parse_qs` also ignores blank values by default unless you pass `keep_blank_values=True`.
- This helper always adds a question mark, even for an empty parameter dictionary. It is intentionally small rather than a general URL manipulation library.

## Practice exercises

1. Encode a search term containing a literal plus sign, such as `C++`, and confirm the decoded value matches the original.
2. Modify the helper to return the original base when there are no encoded parameters.
3. Add a test for an empty string value using `keep_blank_values=True`.
4. Compare repeated tag keys with a single comma-separated tag value. Decide which matches a hypothetical API contract.

These extensions are exercises, not tested solutions.

## References and next steps

- [Python urllib.parse documentation](https://docs.python.org/3/library/urllib.parse.html)
- [Validate and format JSON API responses]({{ '/guides/python-json-validation-format-api-responses/' | relative_url }})

Once you can construct the request URL correctly, practice validating the response separately. Keeping these two steps distinct makes API debugging easier.
