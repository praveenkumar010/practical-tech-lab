---
title: "Machine learning: Choose a classification threshold using error costs"
description: "Compare confusion matrices, precision, recall and asymmetric error costs using a runnable scikit-learn example."
category: AI/ML
layout: default
date: 2026-12-29 19:00:00 +0530
---

A warehouse inspection model scores packages for possible damage. Missing a damaged package may cost more than inspecting a good one. A default threshold of 0.5 is not necessarily the best operational decision.

## Turn scores into decisions

A score at or above the threshold triggers inspection. Here 1 means damaged and 0 means undamaged. The six scores below are synthetic validation examples, not measurements from a trained model.

Install scikit-learn in a virtual environment with `python -m pip install scikit-learn`. Save this as threshold.py and run it.

```python
from sklearn.metrics import confusion_matrix

y = [1, 1, 1, 0, 0, 0]
scores = [.9, .6, .4, .7, .3, .1]

def evaluate(threshold):
    predictions = [int(s >= threshold) for s in scores]
    tn, fp, fn, tp = confusion_matrix(
        y, predictions, labels=[0, 1]
    ).ravel()
    return tuple(map(int, (tn, fp, fn, tp)))

thresholds = [.4, .5, .8]
results = {t: evaluate(t) for t in thresholds}
for t, (tn, fp, fn, tp) in results.items():
    print(t, tn, fp, fn, tp, fp + 5 * fn)

assert results[.4] == (2, 1, 0, 3)
assert results[.5] == (2, 1, 1, 2)
assert results[.8] == (3, 0, 2, 1)
best = min(thresholds, key=lambda t: results[t][1] + 5 * results[t][2])
assert best == .4
```

Expected columns: threshold, true negatives, false positives, false negatives, true positives, cost.

```text
0.4 2 1 0 3 1
0.5 2 1 1 2 6
0.8 3 0 2 1 10
```

## Interpret the trade-off

| Threshold | Precision | Recall | Cost |
| --- | --- | --- | --- |
| 0.4 | 75% | 100% | 1 |
| 0.5 | 66.7% | 66.7% | 6 |
| 0.8 | 100% | 33.3% | 10 |

Precision divides true positives by all predicted positives; recall divides true positives by all actual positives. At 0.8 every flagged package is damaged, but two damaged packages are missed. The explicit cost function assigns one unit to an unnecessary inspection and five units to a missed defect. Among these three candidates, 0.4 minimizes cost. Notice that the score exactly equal to 0.4 is included.

## Apply this to a real model

Train on training data, obtain scores on separate validation data, and compare candidate thresholds there. Freeze the chosen threshold before evaluating the untouched test set. For small datasets use appropriate cross-validation and out-of-fold scores. Confirm which probability column corresponds to the positive class before thresholding. If no items are flagged, precision is undefined; report that case explicitly rather than silently interpreting it as perfect performance.

## Exercises

1. Change the false-negative cost to zero. Which candidate minimizes cost?
2. Add 0.6 as a candidate and calculate its confusion matrix by hand before running the code.
3. Add an inspection capacity constraint of at most two flagged packages. Which candidates are feasible?
4. Explain why choosing a threshold on the final test set gives an overly optimistic evaluation.

## Limitations

Six synthetic examples cannot establish a production threshold. Costs are illustrative and may vary by package. A threshold changes decisions, not the underlying ranking model. Scores need not be calibrated probabilities; monitor changing data, costs and inspection capacity. This example compares only three candidates, not every possible threshold.

## References

- [scikit-learn confusion matrix](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html)
- [scikit-learn precision-recall example](https://scikit-learn.org/stable/auto_examples/model_selection/plot_precision_recall.html)
