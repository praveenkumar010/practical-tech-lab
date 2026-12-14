---
title: "Your first seven days of Python: Build a small quiz app"
description: "A free, achievable Python starter plan with a terminal quiz project, tested scoring logic and exercises."
category: Python
layout: default
date: 2026-12-14 22:34:00 +0530
---

When you start programming, an enormous course list can make it difficult to choose the next step. Use one small project to connect the basics instead. This seven-session plan is a suggested starting point, not a deadline: repeat any session until you feel comfortable.

## Seven short practice sessions

| Session | Learn | Do something yourself |
| --- | --- | --- |
| 1 | Variables, strings and print | Print a question and its answer |
| 2 | input and comparisons | Ask a question and compare the response |
| 3 | if and else | Display correct or incorrect |
| 4 | Lists and loops | Ask three questions instead of one |
| 5 | Functions and return | Move scoring into a separate function |
| 6 | Testing | Try correct, wrong and blank responses |
| 7 | Small improvements | Add your own questions and replay |

Read the relevant sections of the [official Python tutorial](https://docs.python.org/3/tutorial/). Use a local Python 3 installation or the [TechByte Python playground]({{ '/playground/' | relative_url }}) for non-interactive exercises; the full input-based script below is intended for a terminal.

## Build one working program

Save this as quiz.py, then run python quiz.py (or python3 quiz.py on systems that use that command).

```python
QUESTIONS = [
    ("What is 3 + 4?", "7"),
    ("Which keyword defines a function?", "def"),
    ("Which type stores True or False?", "bool"),
]

def score_answers(questions, answers):
    if len(questions) != len(answers):
        raise ValueError("Provide one answer per question")
    score = 0
    for (_, expected), answer in zip(questions, answers):
        if answer.strip().casefold() == expected.casefold():
            score += 1
    return score

def main():
    answers = []
    for question, _ in QUESTIONS:
        answers.append(input(question + " "))
    print(f"Score: {score_answers(QUESTIONS, answers)}/{len(QUESTIONS)}")

if __name__ == "__main__":
    main()

```

A question is stored as a pair: the prompt and the expected answer. The loop in main gathers one answer per question. The scoring function compares pairs with zip; its length check avoids silently discarding missing or extra answers. strip removes surrounding spaces and casefold makes these simple text answers case-insensitive.

The score is returned rather than printed inside the scoring function, which makes it easier to test separately. Try typing 7, DEF and bool: the expected final line is Score: 3/3.

## Test before adding features

Open a Python interpreter in the same folder as quiz.py and try:

```python
from quiz import QUESTIONS, score_answers
assert score_answers(QUESTIONS, ["7", "def", "bool"]) == 3
assert score_answers(QUESTIONS, ["7", "wrong", "wrong"]) == 1
assert score_answers(QUESTIONS, ["x", "x", "x"]) == 0
```

The core scoring logic was tested with correct, partially correct, wrong, empty and mismatched-length inputs; a terminal run also returned 3/3. The sample matches exact answers after trimming and case folding; it does not interpret synonyms or alternative numeric formats. The interactive script expects a terminal with standard input and does not handle an interrupted input session.

## Try these next

- Add two questions without changing the scoring function.
- Display the correct answers after a completed quiz.
- Add a replay option with a while loop.
- Explain why zip alone would hide mismatched question and answer list lengths.

These extensions are exercises, not tested parts of the sample. When they work, try a more advanced exercise in the [Coding Arena]({{ '/arena/' | relative_url }}).

This guide was inspired by a public beginner discussion asking for a free starting path, not by any particular course's material: [original discussion](https://www.reddit.com/r/PythonLearning/comments/1y960pw/complete_beginner_here_where_should_i_start/).
