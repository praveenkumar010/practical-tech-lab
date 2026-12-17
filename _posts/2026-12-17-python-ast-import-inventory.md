---
title: "Python ast: Inventory imports without running a project"
description: "Build a static import inventory for reviewing unfamiliar Python projects, with tests and clear limits."
category: Python
layout: default
date: 2026-12-17 16:00:00 +0530
---

Before reviewing an unfamiliar project, you may want to know which modules its source references without importing the project itself. Importing a module can run top-level code. Instead, parse the source into an abstract syntax tree (AST) and inspect import statements.

## Build the inventory

Save this as inventory.py. It uses only the standard library.

```python
import ast

def imports(source):
    found = set()
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Import):
            found.update(a.name.split(".")[0] for a in node.names)
        elif isinstance(node, ast.ImportFrom) and node.level == 0 and node.module:
            found.add(node.module.split(".")[0])
    return sorted(found)

assert imports('import os, json as j\nfrom urllib.parse import urlparse\nfrom .local import x\n') == ['json','os','urllib']
assert imports('text = "import fake"\n# import nope') == []
assert imports('if False:\n import optional') == ['optional']
```

The three assertions passed in a local Python interpreter. The first inventory contains json, os and urllib. The second is empty, and the third contains optional even though the branch never executes.

## Why inspect nodes?

An Import node contains one or more aliases. The name field retains the original module name even when the code uses an alias. An ImportFrom node stores the source module separately from the imported names. Its level is zero for absolute imports and positive for relative imports. This example deliberately excludes relative imports and keeps only the first component of dotted module names. A set removes duplicates and sorting makes the report reproducible.

## Apply it to a project

Read each intended Python source file using tokenize.open, which respects Python source encoding declarations, and pass the text to imports. Keep a mapping from each module name to the files that mention it. Handle SyntaxError and file-reading failures separately so an incomplete scan is never mistaken for an empty dependency list.

Use the result as a review checklist, not as a requirements.txt generator. For example, an import name can differ from the package distribution name, and a top-level name can refer to a local module rather than an installed package.

## Limitations

Dynamic imports through importlib or __import__ are not detected. Conditional and type-checking-only imports are included. Relative imports are excluded by design. Parsing does not execute the source, but extremely large or deeply nested inputs can exhaust parser resources; limit input sizes and isolate scans of untrusted files. The parser also follows the syntax supported by the running Python version.

## Exercises

- Return module names alongside their source line numbers using node.lineno.
- Preserve relative imports in a separate report using node.level.
- On Python 3.10 or later, compare names with sys.stdlib_module_names to identify candidates for further review, not confirmed third-party dependencies.

These extensions have not been tested. Read the [official AST reference](https://docs.python.org/3/library/ast.html) and compare this approach with [extracting real Python comments]({{ '/guides/python-tokenize-extract-comments/' | relative_url }}).
