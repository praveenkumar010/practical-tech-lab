---
title: "Python struct: Decode fixed-width binary sensor records"
description: "Read a small binary sensor format using explicit byte order, record sizes and validation."
category: Python
layout: default
date: 2026-12-14 17:59:00 +0530
---

A sensor gateway may deliver bytes rather than CSV. Before decoding, agree on a format with the producer. In this example each record contains an unsigned 32-bit device ID followed by an unsigned 16-bit reading in tenths of a degree. Both fields use big-endian byte order.

## Build a reproducible sample

```python
import struct

record = struct.Struct(">IH")
payload = record.pack(42, 215) + record.pack(43, 198)
assert payload.hex() == "0000002a00d70000002b00c6"
assert record.size == 6
```

The greater-than prefix selects big-endian standard sizes without native alignment padding. I represents four unsigned bytes and H represents two. The hexadecimal output is a useful fixture for checking interoperability with another language.

## Decode and validate

```python
def decode(payload):
    if len(payload) % record.size:
        raise ValueError("Incomplete sensor record")
    return list(record.iter_unpack(payload))

assert decode(payload) == [(42, 215), (43, 198)]
for device, reading in decode(payload):
    print(device, reading / 10)
```

Expected output:

```text
42 21.5
43 19.8
```

The length check rejects a truncated record rather than silently dropping bytes. An empty payload represents zero records in this format. The sample packing and unpacking were tested with Python.

## Production boundaries

This is an illustrative format, not an existing sensor protocol. Unsigned readings cannot represent negative temperatures; agree on a signed field if needed. Length validation cannot detect every corruption or an incorrect byte order. Real protocols may require a version, checksum, authentication and application-specific bounds. Limit incoming payload size before materializing a list; large streams should be processed incrementally, retaining incomplete bytes between reads.

## Exercises

1. Remove the last byte and verify that decoding raises ValueError.
2. Change the reading field to signed h and encode a negative reading.
3. Add a version byte to the format and reject unsupported versions.

Exercises are not independently tested.

Reference: [Python struct documentation](https://docs.python.org/3/library/struct.html).

[Explore more TechByte guides]({{ '/' | relative_url }}#guides).
