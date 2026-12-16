---
layout: default
title: "Python uuid5: Generate stable IDs for repeated data imports"
description: "Derive repeatable identifiers from source-system keys without confusing them with random UUIDs."
category: Python
date: 2026-12-16 21:45:00 +0530
---

Imagine importing the same customer export every night. Generating a random identifier on each import makes it harder to recognize records already processed. If the source provides a stable key, a name-based UUID can help.

## Build a repeatable identifier

Use Python's standard library. The namespace below is a fixed example; choose and persist your own namespace for a real integration.

```python
import uuid

ns = uuid.UUID("12345678-1234-5678-1234-567812345678")

def record_id(source, key):
    return uuid.uuid5(ns, source + ":" + key)

assert record_id("erp", "0042") == record_id("erp", "0042")
assert record_id("erp", "0042") != record_id("crm", "0042")
assert record_id("erp", "0042") != record_id("erp", "42")
print(record_id("erp", "0042"))
```

Expected output: `a0675aee-e0bc-5d84-ae12-c21862a4bf4c`. All three assertions passed in a local Python execution.

## Why this works

UUID version 5 derives a UUID from a namespace and a name using SHA-1. Identical inputs yield identical identifiers. Including the source separates matching keys from different systems. Preserve leading zeros if the source treats them as meaningful.

This example assumes source names never contain colons. Otherwise, concatenation can be ambiguous: source "a:b" with key "c" produces the same name as source "a" with key "b:c". Use a documented unambiguous encoding, such as a JSON array of strings, if arbitrary source names are permitted.

## Production limitations

A stable identifier alone does not make an import idempotent. Enforce uniqueness in the database and define how changed records are updated. Do not change the namespace or encoding after deployment without a migration. UUIDs are not guaranteed collision-free, and UUID5 is not an authentication secret or a privacy-preserving hash for predictable personal information.

## Exercises (not executed)

- Import three records twice and compare their identifiers.
- Design a unique database constraint and an update policy for repeated records.
- Try an unambiguous JSON encoding for the colon example.

Compare with the [random UUID generator]({{ '/tools/uuid-generator/' | relative_url }}) for cases where repeatability is not required.

Reference: [Python uuid documentation](https://docs.python.org/3/library/uuid.html).
