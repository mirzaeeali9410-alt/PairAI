const q1 = document.querySelector('#q1');
const q2 = document.querySelector('#q2');
const result = document.querySelector('#result');
const statusText = document.querySelector('#status');
const analyzeButton = document.querySelector('#analyze');
const config = window.PAIRAI_CONFIG || { apiBaseUrl: '', analyzePath: '/api/analyze' };

[q1, q2].forEach((field, index) => field.addEventListener('input', () => {
  document.querySelector(`#count${index + 1}`).textContent = field.value.length;
}));

document.querySelectorAll('[data-example]').forEach(button => button.addEventListener('click', () => {
  const examples = {
    constraint: ['How can I learn English without internet?', 'How can I learn English without internet and without paying?'],
    same: ['What are ways to reduce stress?', 'How can I lower my stress levels?'],
    different: ['How do I bake sourdough bread?', 'How can I train for a 5K run?']
  };
  [q1.value, q2.value] = examples[button.dataset.example];
  [q1, q2].forEach((field, i) => document.querySelector(`#count${i + 1}`).textContent = field.value.length);
  statusText.textContent = 'Example loaded. Select Analyze pair to compare.';
}));

function localPreview(a, b) {
  const words = s => new Set((s.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => !['the','a','an','how','can','i','to','is','are','of','and','what','do','in','for','my','me'].includes(w)));
  const wa = words(a), wb = words(b);
  const overlap = [...wa].filter(w => wb.has(w)).length;
  const union = new Set([...wa, ...wb]).size || 1;
  const score = Math.round(overlap / union * 100);
  const extra = [...wb].filter(w => !wa.has(w));
  const shared = [...wa].filter(w => wb.has(w)).slice(0, 7).join(', ') || 'No clear shared keywords';
  const looksRelated = score >= 25;
  return {
    verdict: looksRelated ? 'Related wording detected' : 'Different wording detected',
    similarity: score,
    summary: 'This is a simple keyword-overlap preview. It does not understand meaning the way a trained semantic model does.',
    shared_intent: `Shared keywords: ${shared}`,
    differences: extra.length ? `Question 2 includes additional terms: ${extra.slice(0, 8).join(', ')}.` : 'No extra keywords found in question 2.',
    why: 'Use the connected Python NLP model to determine whether the difference changes the intent or the requirements of a complete answer.'
  };
}

function show(data) {
  const score = Number(data.similarity);
  document.querySelector('#verdict').textContent = data.verdict || 'Analysis complete';
  document.querySelector('#score').textContent = Number.isFinite(score) ? `${Math.round(score <= 1 ? score * 100 : score)}%` : '—';
  document.querySelector('#summary').textContent = data.summary || '';
  document.querySelector('#shared').textContent = data.shared_intent || 'Not provided';
  document.querySelector('#difference').textContent = Array.isArray(data.differences) ? data.differences.join(' ') : (data.differences || 'Not provided');
  document.querySelector('#why').textContent = data.why || data.answer_compatibility || 'Not provided';
  result.hidden = false;
}

analyzeButton.addEventListener('click', async () => {
  const a = q1.value.trim(), b = q2.value.trim();
  if (!a || !b) {
    statusText.textContent = 'Please enter both questions before analyzing.';
    (!a ? q1 : q2).focus();
    return;
  }
  analyzeButton.disabled = true;
  analyzeButton.textContent = 'Analyzing…';
  try {
    if (config.apiBaseUrl) {
      const response = await fetch(`${config.apiBaseUrl.replace(/\/$/, '')}${config.analyzePath || '/api/analyze'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question1: a, question2: b })
      });
      if (!response.ok) throw new Error(`API returned ${response.status}`);
      show(await response.json());
      statusText.textContent = 'Connected to the configured Python API.';
    } else {
      show(localPreview(a, b));
      statusText.textContent = 'Preview result shown. Configure the Python API to use the trained semantic model.';
    }
  } catch (error) {
    statusText.textContent = `Could not reach the Python API (${error.message}). Check the API URL and CORS settings.`;
  } finally {
    analyzeButton.disabled = false;
    analyzeButton.innerHTML = 'Analyze pair <span>↗</span>';
  }
});
