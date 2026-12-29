---
title: "Python graphlib: Schedule tasks in dependency order"
description: "Build a dependency-aware report pipeline with TopologicalSorter, detect cycles, and test execution batches using only the Python standard library."
category: Python
layout: default
date: 2026-12-29 12:00:00 +0530
---

A report pipeline must extract data before rendering or validating it, and both checks must finish before publication. Hard-coding a list works until someone adds another dependency. Python 3.9 and later include graphlib, which can calculate a valid execution order without an external package.

## Model prerequisites, not successors

Use a dictionary whose keys are tasks and whose values are their prerequisites. For example, publish depends on validate and render. Reversing that relationship would schedule the report before it is ready.

## Build a batch planner

Save this complete example as planner.py and run python planner.py. No installation is needed.

```python
from graphlib import TopologicalSorter, CycleError

G = {
    'publish': ('validate', 'render'),
    'render': ('extract',),
    'validate': ('extract',),
    'extract': (),
}

def batches(g):
    s = TopologicalSorter(g)
    s.prepare()
    out = []
    while s.is_active():
        ready = tuple(sorted(s.get_ready()))
        out.append(ready)
        s.done(*ready)
    return out

if __name__ == '__main__':
    for number, batch in enumerate(batches(G), 1):
        print(number, ', '.join(batch))
```

Expected output:

```text
1 extract
2 render, validate
3 publish
```

The first batch has no prerequisites. The second batch contains two independent tasks that could run concurrently. Publication is not eligible until both are marked complete. Sorting each batch makes this example reproducible for string task names; independent tasks need not have a unique order.

## Test the dependency contract

Save this as test_planner.py beside planner.py and run python test_planner.py.

```python
from planner import G, batches
from graphlib import CycleError

assert batches(G) == [
    ('extract',), ('render', 'validate'), ('publish',)
]
assert batches({}) == []
assert batches({'b': ('a',)}) == [('a',), ('b',)]
try:
    batches({'a': ('b',), 'b': ('a',)})
except CycleError:
    pass
else:
    raise AssertionError('cycle not detected')
print('4 checks passed')
```

The third test demonstrates a subtle behavior: a prerequisite that is not explicitly declared as a key is automatically added. For a configuration-driven system, validate names against an approved task registry first so a typo cannot silently introduce a new task. The last test verifies that circular prerequisites are rejected.

## From a plan to real execution

This example computes batches; it does not execute jobs. In a real worker system, call done only after a task has actually succeeded. If validation fails, stop or apply an explicit retry policy rather than releasing publication. Persist task status separately if recovery after a process crash is needed.

For a purely sequential plan, list(TopologicalSorter(G).static_order()) is shorter. For concurrency, use get_ready and done with your executor and track outstanding work. The batch planner introduces a barrier between groups, so it can be slower than releasing individual successors as soon as their prerequisites finish.

## Practice exercises

1. Add a compress task that depends on render and make publish depend on compress as well. Predict the new batches before running the program.
2. Introduce an accidental dependency from extract to publish. Confirm that the cycle test catches it.
3. Add a validation function that rejects any prerequisite absent from the dictionary keys. Test it against a misspelled task.
4. Replace the batch planner with a sequential static_order implementation. Verify each prerequisite appears before its dependent rather than assuming independent tasks have one fixed order.

## Limitations and interview takeaway

Topological sorting applies to directed acyclic graphs. It does not choose optimal schedules based on duration, worker capacity, priorities or deadlines. This example assumes string task names and holds the graph and resulting plan in memory. The key interview insight is that a task becomes eligible when all its predecessors are complete, not merely when one predecessor finishes.

Reference: [Python 3.12 graphlib documentation](https://docs.python.org/3.12/library/graphlib.html).
