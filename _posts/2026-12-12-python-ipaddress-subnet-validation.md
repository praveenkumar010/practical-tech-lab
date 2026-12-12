---
layout: default
title: "Python ipaddress: Validate addresses against an approved subnet"
description: "Use the standard library to validate IPv4 addresses and subnet membership."
category: Python
date: 2026-12-12 22:00:00 +0530
---

An internal configuration tool may need to check whether an address belongs to an approved network. String prefix matching is unreliable: subnet boundaries do not always align with decimal octets.

## Check a subnet

Python includes ipaddress in its standard library. This example uses a documentation-only address range, not a real service.

```python
import ipaddress

network = ipaddress.ip_network("192.0.2.0/28")
assert ipaddress.ip_address("192.0.2.7") in network
assert ipaddress.ip_address("192.0.2.16") not in network
print(network.num_addresses)
```

Expected output: 16. The example was executed successfully.

A /28 IPv4 network contains 16 addresses, from 192.0.2.0 through 192.0.2.15. Membership checks use numeric address boundaries, not text prefixes. The next address, ending in 16, belongs outside this network.

## Handle user input

Wrap ip_address in a try/except ValueError block to reject malformed input. If your application accepts only IPv4, check the parsed object's version before testing membership. ip_network uses strict mode by default, so a network specification with host bits set raises ValueError rather than silently changing the network.

## Limitations

Membership includes the network and broadcast addresses; it does not prove that an address is usable by a host. IPv6 has different addressing conventions. An address allowlist alone is not authentication or a complete defense against server-side request forgery: DNS resolution, redirects and network-level controls also matter.

## Practice

Test the first and last addresses in the example network. Try an invalid address and handle the exception. Then extend the tool to accept multiple approved subnets and reject malformed configuration at startup. These extensions are exercises, not tested implementations.

Reference: [Python ipaddress documentation](https://docs.python.org/3/library/ipaddress.html).
