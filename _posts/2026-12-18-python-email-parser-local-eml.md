---
title: "Python email parser: Extract readable text from local EML files"
description: "Decode a MIME subject and select a plain-text message body using the Python standard library."
category: Python
layout: default
date: 2026-12-18 12:51:00 +0530
---

A support team may export messages as EML files for offline analysis. Splitting the raw file at the first blank line does not reliably decode MIME headers, character sets or multipart bodies. Python's email package handles these structures without connecting to a mailbox.

## Start with a synthetic message

Use Python 3.10 or newer. This example contains no real customer information.

```python
from email import policy
from email.parser import BytesParser

raw = (
    b"Subject: =?utf-8?Q?Caf=C3=A9?=\r\n"
    b"Content-Type: text/plain; charset=utf-8\r\n"
    b"\r\nHello\r\n"
)

message = BytesParser(policy=policy.default).parsebytes(raw)
subject = str(message["Subject"])
body = message.get_body(preferencelist=("plain",))

assert subject == "Café"
assert body.get_content().strip() == "Hello"
print(subject)
print(body.get_content().strip())
```

Expected output:

```text
Café
Hello
```

The encoded subject becomes readable Unicode. Selecting a plain-text body avoids treating the entire MIME structure as a single text field. Both assertions passed in Python 3.13.5.

## Adapt to a local file (untested extension)

```python
from pathlib import Path
from email import policy
from email.parser import BytesParser

path = Path("sample.eml")
with path.open("rb") as source:
    message = BytesParser(policy=policy.default).parse(source)

subject = str(message.get("Subject", "(no subject)"))
part = message.get_body(preferencelist=("plain",))
body = part.get_content() if part is not None else ""
print(subject, body, sep="\n")
```

Binary mode preserves the original message bytes for the parser. If no plain-text body is available, the example returns an empty string rather than rendering HTML. It does not save or execute attachments.

## Limitations and privacy

A parsed From header does not establish sender authenticity. Malformed messages can contain parsing defects or decoding errors; inspect defects and handle exceptions before processing a batch. Bound input size and processing resources for untrusted files. Do not render raw HTML, follow embedded links, or log private message contents without authorization. This is an offline extraction example, not a spam detector or an email authentication system.

## Exercises (not tested)

- Remove the subject header and verify the fallback in the file example.
- Construct a multipart alternative message with plain and HTML versions and check which body is selected.
- Add a maximum file size and return an explicit error for oversized input.

Reference: [Python email parser documentation](https://docs.python.org/3/library/email.parser.html) and [EmailMessage API](https://docs.python.org/3/library/email.message.html). Find more practical Python guides in the [TechByte library]({{ '/library/' | relative_url }}).
