---
title: "Python asyncio: Clean up safely when a task is cancelled"
description: "Understand asyncio task cancellation, finally blocks, async resource cleanup, and why CancelledError should normally propagate."
category: Python
layout: default
date: 2026-12-24 22:40:00 +0530
---

A task can be cancelled while it is waiting for network I/O, a timer, or another coroutine. Cancellation is a request, not an instruction to skip cleanup. The coroutine gets an opportunity to release resources before cancellation propagates.

This guide was prompted by a recent unanswered-then-lightly-answered question on the [Python discussion forum](https://discuss.python.org/c/help/7). It expands the general problem into a small, reproducible example; it does not reproduce the question or its author's text.

## 1. Cancellation is delivered at an await point

Calling `task.cancel()` arranges for `asyncio.CancelledError` to be raised inside the task when it resumes. A `finally` block is therefore the normal place for cleanup that must run on success, failure, or cancellation.

Save this as `cancel_demo.py` and run it with Python 3.11 or newer:

```python
import asyncio

async def worker():
    try:
        print("worker: started")
        await asyncio.sleep(60)
    finally:
        print("worker: releasing resource")
        await asyncio.sleep(0)
        print("worker: cleanup complete")

async def main():
    task = asyncio.create_task(worker())
    await asyncio.sleep(0)  # Let worker start and reach its wait.
    task.cancel()

    try:
        await task
    except asyncio.CancelledError:
        print("main: cancellation propagated")

asyncio.run(main())
```

Expected output:

```text
worker: started
worker: releasing resource
worker: cleanup complete
main: cancellation propagated
```

The example was executed successfully with Python 3.13.5. The zero-duration sleep in cleanup is an await point, demonstrating that ordinary asynchronous cleanup can run while the task is unwinding from its first cancellation.

## 2. Prefer resource context managers

When a library provides an asynchronous context manager, prefer it over hand-written open/close logic:

```python
async with client_session() as session:
    response = await session.get(url)
    data = await response.json()
```

The context manager's exit method is responsible for releasing the resource when the block exits, including when an exception or cancellation unwinds it. The names above are illustrative: use the actual session and response APIs from your HTTP library.

For a resource you own, implement the asynchronous context manager protocol or put release logic in a `finally` block. Keep cleanup idempotent where possible so that a partially completed operation can be safely retried or closed.

## 3. Do not accidentally swallow cancellation

Avoid a broad handler that treats cancellation like an ordinary application error:

```python
try:
    await do_work()
except BaseException:
    log_problem()
    # Bad: cancellation and process-control exceptions are swallowed.
```

In modern Python, `asyncio.CancelledError` derives from `BaseException`, not `Exception`. If you catch it to log or perform additional work, normally re-raise it:

```python
try:
    await do_work()
except asyncio.CancelledError:
    log_cancellation()
    raise
```

Usually a `finally` block is simpler and safer when the only requirement is cleanup.

## 4. What if cleanup itself takes time?

A second cancellation request can interrupt an await inside cleanup. Do not assume that `finally` makes an arbitrarily long shutdown operation uninterruptible.

- Keep cleanup short and bounded where possible.
- Use the resource library's documented close/shutdown operation.
- Decide explicitly what should happen if shutdown times out or fails.
- If cleanup must outlive the cancelled task, give it an explicit owner and lifecycle; do not create an untracked background task.
- Use `asyncio.shield()` only when you understand who will await the protected task and retrieve its result or exception. Shielding does not make the caller immune to cancellation.

Cancellation is cooperative. A task that is executing CPU-bound code without reaching an await point cannot respond promptly to `task.cancel()`. Move blocking work off the event loop or divide long computations into cooperative steps.

## 5. Practice

1. Remove the `finally` block and observe which cleanup messages disappear.
2. Add a normal return from `worker()` and confirm that the `finally` block still runs.
3. Add a second `task.cancel()` while cleanup is waiting; observe why long cleanup needs an explicit policy.
4. Replace the simulated resource with an asynchronous context manager from a library you use, then test normal exit, an exception, and cancellation.

## References

- [Python documentation: Task cancellation](https://docs.python.org/3/library/asyncio-task.html#task-cancellation)
- [Python documentation: asyncio runners and shutdown](https://docs.python.org/3/library/asyncio-runner.html)

This is a focused cancellation example, not a complete shutdown framework. Real resource APIs may have additional guarantees, timeout requirements, or version-specific behavior; follow the documentation for the library you use.
