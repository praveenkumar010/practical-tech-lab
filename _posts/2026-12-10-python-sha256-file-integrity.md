---
title: "Python SHA-256: Verify File Integrity Without Loading the Whole File"
description: "Build a streaming file checksum helper with hashlib, compare two files and understand what a matching SHA-256 digest actually proves."
category: Python
layout: default
date: 2026-12-10 07:55:00 +0530
---

A downloaded archive may be corrupted or accidentally replaced. If you have a trusted SHA-256 checksum, you can calculate the checksum of your local copy and compare the two. This exercise uses only Python's standard library and disposable files.

## 1. Read a file in chunks

Save this as `checksum.py`:

```python
import hashlib

def digest(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()
```

The binary mode preserves the exact bytes, including line endings. Each read returns up to 65,536 bytes (64 KiB). The two-argument form of iter repeatedly calls the supplied function until it returns the sentinel, an empty byte string. The hash object accumulates the bytes in order, and hexdigest returns a 64-character hexadecimal string.

For a file of n bytes, the algorithm processes O(n) bytes and uses bounded working memory rather than allocating a buffer the size of the entire file.

## 2. Verify a known result

Append this demonstration to the same file:

```python
from pathlib import Path
from tempfile import TemporaryDirectory

if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        a = Path(folder) / "a.bin"
        b = Path(folder) / "b.bin"
        a.write_bytes(b"abc")
        b.write_bytes(b"abc")

        print(digest(a))
        print(digest(a) == digest(b))

        b.write_bytes(b"abd")
        print(digest(a) == digest(b))
```

Run `python checksum.py`. Expected output:

```text
ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad
True
False
```

The temporary directory is removed when the context ends. No existing file needs to be overwritten. The first comparison matches because both files contain the same bytes; the second detects a one-byte change.

## 3. Compare a download with a published checksum

For a real download, obtain the expected SHA-256 value from an authenticated publisher source. In a Python session where digest is defined, use this pattern:

```python
expected = input("Trusted SHA-256: ").strip().lower()
if len(expected) != 64 or any(c not in "0123456789abcdef" for c in expected):
    raise ValueError("Expected 64 hexadecimal characters")

actual = digest(input("Local file path: "))
print("Match" if actual == expected else "Mismatch")
```

A mismatch means the bytes do not match the expected digest. Check whether you downloaded the correct version, and do not execute a mismatching file. A match is strong evidence of byte equality with the trusted reference, not proof that the file is safe to execute.

## 4. Testing and limitations

Five checks were executed successfully during preparation: a known SHA-256 test vector, identical files, changed bytes, an empty file and a 150,000-byte file spanning multiple chunks. The interactive input example and terminal invocation were not separately tested.

- A checksum obtained from the same compromised source as a download may also be replaced. Digital signatures and trusted distribution channels address a different problem.
- Hashing does not encrypt a file. SHA-256 alone is not an appropriate password storage scheme.
- The helper raises ordinary file exceptions for missing or unreadable paths. It assumes a regular file that is not being modified during the read.
- Matching digests are not a mathematical guarantee of equality, although accidental SHA-256 collisions are extraordinarily unlikely.
- Do not use this helper to automatically delete files based solely on matching digests.

## 5. Practice exercises

These extensions are intentionally untested:

1. Add a command-line argument using argparse and print the digest of one file.
2. Catch FileNotFoundError and PermissionError and return a useful error message.
3. Change the chunk size and confirm the digest remains identical.
4. Extend the [folder size report]({{ '/guides/python-pathlib-folder-size-report/' | relative_url }}) to list checksums for regular files without deleting anything.

## References

- [Python hashlib documentation](https://docs.python.org/3/library/hashlib.html)
- [Python iter documentation](https://docs.python.org/3/library/functions.html#iter)
