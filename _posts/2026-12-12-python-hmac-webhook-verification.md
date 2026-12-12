---
layout: default
title: "Python HMAC: Verify webhook signatures before processing"
description: "Authenticate webhook payloads using HMAC-SHA256 and constant-time comparison."
category: Python
date: 2026-12-12 20:25:00 +0530
---

A webhook endpoint receives messages from another service. Before updating an order, verify that the sender knows the shared secret and that the original message has not changed.

## A runnable example

Python's standard library is enough for this demonstration. Save as webhook.py and run with Python 3.8 or later.

```python
import hmac

secret = b"demo-only-secret"
body = b'{"order":42,"paid":true}'

def sign(key, payload):
    return hmac.digest(key, payload, "sha256").hex()

def verify(key, payload, signature):
    if not isinstance(signature, str):
        return False
    if len(signature) != 64 or not signature.isascii():
        return False
    return hmac.compare_digest(sign(key, payload), signature)

signature = sign(secret, body)
assert verify(secret, body, signature)
assert not verify(secret, body + b" ", signature)
assert not verify(b"wrong-key", body, signature)
assert not verify(secret, body, "invalid")
print("All four checks passed")
```

The sender computes a keyed digest of the exact bytes. The receiver computes its own digest and compares it with the supplied signature. Even an extra space changes the digest. Use compare_digest rather than ordinary equality to reduce timing leakage during comparison.

## Integrate with an endpoint

Read the raw request body before parsing JSON. Obtain the signature from the provider's documented header, verify it, and reject failures before performing database writes. Only then parse and validate the JSON schema. Never log the shared secret or hardcode production credentials.

## Limitations

This example defines its own lowercase hexadecimal signature format. Real providers may use prefixes, timestamps or multiple signatures; follow their exact specification. HMAC does not encrypt data and does not prevent replay. Production systems need HTTPS, timestamp validation where supported, and durable event-ID deduplication. Use a high-entropy secret from secure configuration. Limit request size before verification.

## Practice

1. Change one byte of the payload and predict the result.
2. Add a signed timestamp and reject stale events.
3. Store processed event IDs under a unique database constraint.

The integration steps and exercises are illustrative and not integration-tested.

Reference: [Python hmac documentation](https://docs.python.org/3/library/hmac.html).
