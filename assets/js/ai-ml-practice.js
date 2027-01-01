(function(root){
  'use strict';
  function metrics(rows, threshold) {
    const result = {tp:0,fp:0,tn:0,fn:0};
    for (const row of rows) {
      const positive = row.score >= threshold;
      if (row.actual === 1) result[positive ? 'tp' : 'fn']++;
      else result[positive ? 'fp' : 'tn']++;
    }
    const ratio = (a,b) => b ? a/b : null;
    result.precision = ratio(result.tp,result.tp+result.fp);
    result.recall = ratio(result.tp,result.tp+result.fn);
    return result;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {metrics};
  if (!root.document) return;
  const doc = root.document;
  doc.querySelectorAll('[data-answer]').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const choice = form.querySelector('input:checked');
      const feedback = form.querySelector('[data-feedback]');
      if (!choice) { feedback.textContent = 'Choose an answer first.'; return; }
      const correct = choice.value === form.dataset.answer;
      feedback.textContent = correct ? 'Correct. ' + form.dataset.explanation : 'Not quite. Try again, then use the hint if you need it.';
    });
  });
  const slider = doc.getElementById('ml-threshold');
  const output = doc.getElementById('ml-metrics');
  const label = doc.getElementById('ml-threshold-value');
  const rows = [{score:.9,actual:1},{score:.7,actual:0},{score:.6,actual:1},{score:.4,actual:1},{score:.2,actual:0}];
  function show() {
    const t = Number(slider.value), m = metrics(rows,t);
    const format = n => n === null ? 'undefined (no predicted positives)' : (n*100).toFixed(1)+'%';
    label.textContent = t.toFixed(1);
    output.textContent = 'TP: '+m.tp+' · FP: '+m.fp+' · TN: '+m.tn+' · FN: '+m.fn+' | Precision: '+format(m.precision)+' · Recall: '+format(m.recall);
  }
  slider.addEventListener('input',show); show();
})(typeof window === 'undefined' ? globalThis : window);
