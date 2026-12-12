---
title: "Python graphlib: Plan a build in dependency order"
description: "Plan dependency-aware build tasks with Python graphlib and learn how to detect invalid dependency graphs."
category: Python
layout: default
date: 2026-12-12 10:00:00 +0530
---

A build pipeline must compile before testing and test before deployment. Alphabetical sorting cannot express these requirements. Python 3.9 introduced graphlib, which can order a directed acyclic dependency graph without third-party packages.

## Model prerequisites

Each dictionary key is a task; its value contains the tasks that must finish first. Notice that the edges describe prerequisites, not successors.

```python
from graphlib import TopologicalSorter, CycleError

graph = {
    "deploy": {"test"},
    "test": {"build"},
    "build": set(),
}
order = tuple(TopologicalSorter(graph).static_order())
assert order == ("build", "test", "deploy")
print(order)
```

The assertion passed locally. The output is the tuple containing build, test and deploy in that order. This is a plan, not an executor: nothing is compiled or deployed by this script.

## Handle invalid plans

If build also depends on deploy, the graph contains a cycle. Iterating static_order raises CycleError. Catch that exception at the planning boundary and report the invalid configuration instead of launching tasks. This error-handling extension is not tested here.

Independent tasks may appear in different valid orders; do not assert an arbitrary order for unrelated nodes. A prerequisite that is not a dictionary key is automatically included as a node, so validate task names separately if typos must be rejected.

## Exercises

- Add a lint task that depends on build and make deploy depend on both lint and test.
- Verify that each prerequisite appears before its dependent rather than asserting one exact sequence.
- Add a cycle and handle CycleError without executing any tasks.

Exercises are untested. For parallel execution, investigate get_ready and done; only mark tasks done after successful execution. The sorter does not provide retries or persistence.

Reference: [Python graphlib documentation](https://docs.python.org/3/library/graphlib.html).

[Explore more practical guides]({{ '/' | relative_url }}#guides).
