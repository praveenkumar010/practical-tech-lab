---
title: "Python JSON Validation: Find Syntax Errors and Format API Responses"
date: 2026-12-09 22:57:00 +0530
category: Python
description: "Validate JSON with Python, locate syntax errors, format API responses and check required fields using the standard library."
layout: default
---

When an API response or configuration file fails to load, first establish whether it contains valid JSON. Then check whether the data has the structure your program expects. These are different tasks.

## 1. Format a valid JSON string

Python includes the json module, so no package installation is necessary.

```python
import json

raw = '{"active":true,"count":2}'
data = json.loads(raw)
print(json.dumps(data, indent=2))
```

Expected output:

```json
{
  "active": true,
  "count": 2
}
```

The loads function parses text into Python objects. The dumps function serializes those objects back into JSON text. The boolean true becomes True in Python and becomes true again when serialized.

## 2. Locate a syntax error

A trailing comma is allowed in some Python literals but not in JSON.

```python
import json

raw = '{"name": "Ada",}'

try:
    data = json.loads(raw)
except json.JSONDecodeError as error:
    print(f"Line {error.lineno}, column {error.colno}: {error.msg}")
else:
    print("Valid JSON")
```

The example reports a syntax error on line 1. The exact message and column can differ between Python versions; use the reported position as a starting point, rather than assuming it always identifies the character to remove.

Remove the comma before the closing brace to fix this example. JSON object keys also require double quotes, and JSON does not support comments.

## 3. Validate a file from your terminal

Save a JSON document as response.json, then run:

```bash
python -m json.tool response.json
```

This prints formatted JSON or reports a parsing error. On systems where Python is installed under another command, substitute python3 or py as appropriate. To save formatted output, redirect to a **different** file:

```bash
python -m json.tool response.json > formatted.json
```

Never redirect output to the input filename: the shell may truncate the input before Python reads it.

## 4. Check the shape of an API response

Valid syntax does not guarantee usable data. For example, {"count":"2"} is valid JSON, but count is a string rather than an integer. After parsing, you might check that the result is a dictionary, that count exists, and that its type is int. Use type(value) is int if you want to exclude booleans, because bool is a subclass of int in Python.

For larger applications, consider a schema validator. This tutorial does not implement JSON Schema.

## Limitations

Python's default decoder accepts some extensions to standard JSON, including NaN and Infinity, and repeated object keys are accepted with the last value retained. Consequently, successful parsing is not a guarantee of strict standards compliance. Limit the size of untrusted input before parsing; very large documents can consume substantial memory and CPU. Avoid uploading private API responses or credentials to public formatters.

## Practice exercises

1. Fix the JSON string {'name': 'Ada'} without changing its data.
2. Format a JSON array containing three objects and inspect the resulting Python type.
3. Try a valid JSON object without a count field and design a helpful error message.
4. Investigate parse_constant and object_pairs_hook to reject nonstandard constants and duplicate keys.

## Verification and sources

The formatting example and rejection of the trailing comma were tested with Python 3.13. The terminal commands and exercises were not executed in this publishing cycle.

- [Python json module documentation](https://docs.python.org/3/library/json.html)
- [RFC 8259: JSON data interchange format](https://www.rfc-editor.org/rfc/rfc8259)

For more beginner projects, return to the [guide index]({{ '/' | relative_url }}).
