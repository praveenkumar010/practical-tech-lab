---
layout: default
title: "Python contextvars: Keep request IDs separate in async tasks"
description: "Trace concurrent requests without mixing their identifiers."
category: Python
date: 2026-12-13 05:00:00 +0530
---

When two asynchronous requests overlap, a global request ID can be overwritten while one request is waiting. Context variables give each asyncio task its own context.

## Reproduce the solution

Save this example as trace.py and run with Python 3.8 or newer.

```python
import asyncio
import contextvars

request_id = contextvars.ContextVar("request_id", default="none")

async def worker(value):
    token = request_id.set(value)
    try:
        await asyncio.sleep(0)
        return request_id.get()
    finally:
        request_id.reset(token)

async def main():
    assert await asyncio.gather(worker("A"), worker("B")) == ["A", "B"]
    assert request_id.get() == "none"

asyncio.run(main())
```

The assertions passed in a local Python test. The sleep yields control so the tasks can overlap. Each task reads its own identifier rather than the last identifier assigned by another task.

## Apply it to request tracing

Set the context variable at the beginning of a request and reset it in a finally block. A logging filter can read the current value and attach it to log records without passing an identifier through every function. Generate a trusted identifier or validate incoming identifiers before logging them.

## Limitations

New asyncio tasks inherit a copy of the current context at creation; they do not continuously synchronize values with their parent. Mutable objects stored in a context can still be shared. Do not assume propagation across arbitrary threads or processes. Context variables are not authentication or authorization controls.

## Exercises

- Add a third worker and assert its identifier is preserved.
- Raise an exception inside a worker and check cleanup.
- Add a logging filter that reads the current identifier.

These extensions are not tested here.

Reference: [Python contextvars](https://docs.python.org/3/library/contextvars.html).

[Explore more TechByte tutorials]({{ '/' | relative_url }}).
