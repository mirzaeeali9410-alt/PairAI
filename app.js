const q1 = document.querySelector('#q1');
const q2 = document.querySelector('#q2');
const result = document.querySelector('#result');
const statusText = document.querySelector('#status');
const analyzeButton = document.querySelector('#analyze');
const config = window.PAIRAI_CONFIG || { apiBaseUrl: '', analyzePath: '/api/analyze' };
const modeChip = document.querySelector('.mode-chip');
modeChip.textContent = config.apiBaseUrl ? 'Semantic API configured' : 'Interactive preview';
statusText.textContent = config.apiBaseUrl ? 'Enter two questions to use the configured Python model.' : 'Preview mode uses keyword overlap, not semantic AI.';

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
  const words = s => new Set((s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter(w => !['the','a','an','how','can','i','to','is','are','of','and','what','do','in','for','my','me'].includes(w)));
  const wa = words(a), wb = words(b);
  const overlap = [...wa].filter(w => wb.has(w)).length;
  const union = new Set([...wa, ...wb]).size || 1;
  const score = Math.round(overlap / union * 100);
  const extra = [...wb].filter(w => !wa.has(w));
  const shared = [...wa].filter(w => wb.has(w)).slice(0, 7).join(', ') || 'No clear shared keywords';
  const looksRelated = score >= 25;
  return {
    mode: 'preview', verdict: looksRelated ? 'Related wording detected' : 'Different wording detected',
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
  document.querySelector('#score').textContent = Number.isFinite(score) ? `${Math.round(score)}%` : '—';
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
  result.hidden = true;
  q1.disabled = q2.disabled = true;
  document.querySelectorAll('[data-example]').forEach(b => b.disabled = true);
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
      modeChip.textContent = 'Semantic model';
      statusText.textContent = 'Connected to the configured Python API.';
    } else {
      show(localPreview(a, b));
      statusText.textContent = 'Preview result shown. Configure the Python API to use the trained semantic model.';
    }
  } catch (error) {
    statusText.textContent = `Could not reach the Python API (${error.message}). Check the API URL and CORS settings.`;
  } finally {
    q1.disabled = q2.disabled = false;
    document.querySelectorAll('[data-example]').forEach(b => b.disabled = false);
    analyzeButton.disabled = false;
    analyzeButton.innerHTML = 'Analyze pair <span>↗</span>';
  }
});

// Enhanced dashboard; all preview measurements are explicitly lexical.
const $ = id => document.getElementById(id);
let current = null, history = [];
try { history = JSON.parse(localStorage.getItem('pairai-history') || '[]'); } catch {}
function saveHistory(){try{localStorage.setItem('pairai-history',JSON.stringify(history));}catch{}}
function renderHistory(){ $('history').replaceChildren(); history.forEach(h=>{const b=document.createElement('button');b.className='tool history-item';b.textContent=h.a+' ↔ '+h.b+' · '+h.data.similarity+' ('+(h.data.mode||'preview')+')';b.onclick=()=>{if(analyzeButton.disabled)return;q1.value=h.a;q2.value=h.b;[q1,q2].forEach(f=>f.dispatchEvent(new Event('input')));show(h.data,false);};$('history').append(b);}); }
$('clear-history').onclick=()=>{history=[];saveHistory();renderHistory();};renderHistory();
$('theme').onclick=()=>{const light=document.documentElement.classList.toggle('light');$('theme').textContent=light?'Dark mode':'Light mode';};
const originalShow=show;
show=function(data,record=true){
 originalShow(data); const a=q1.value.trim(),b=q2.value.trim();current={a,b,data};
 const semantic=data.mode==='semantic'; const score=Math.max(0,Math.min(100,Number(data.similarity)||0)); $('score').textContent=score.toFixed(1)+'%'; $('meter-fill').style.width='0%';requestAnimationFrame(()=>requestAnimationFrame(()=>$('meter-fill').style.width=score+'%'));
 const words=s=>[...new Set(s.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[])];const wa=words(a),wb=words(b);
 const links=data.links||wa.filter(w=>wb.includes(w)).map(w=>({a:w,b:w,score:1}));
 $('relation-note').textContent=semantic?'Token embedding cosine similarity; not causal attribution.':'Preview: exact word matches only.';
 $('relations').replaceChildren();links.slice(0,20).forEach((l,i)=>{const row=document.createElement('div');row.className='relation';row.style.animationDelay=i*45+'ms';const x=document.createElement('span'),y=document.createElement('span'),line=document.createElement('i');x.textContent=l.a;y.textContent=l.b;line.style.opacity=Math.max(.15,l.score);line.title='Relationship: '+Math.round(l.score*100)+'%';row.append(x,line,y);$('relations').append(row);});if(!links.length)$('relations').textContent='No matching relationships found.';
 $('importance').replaceChildren();(data.importance||[]).forEach(t=>{const el=document.createElement('span');el.className='token';el.textContent=t.word+' · '+t.delta.toFixed(1)+' pts';$('importance').append(el);});if(!data.importance)$('importance').textContent='Requires semantic backend. Scores measure change when a word is removed.';
 $('rewrite-result').textContent='';$('answer1').textContent=data.answer1||'Language model not configured.';$('answer2').textContent=data.answer2||'Language model not configured.';$('answer-difference').textContent=data.answer_difference||'';
 if(record){history.unshift(current);history=history.slice(0,20);saveHistory();renderHistory();}
};
$('rewrite').onclick=()=>{$('rewrite-result').textContent=current?.data.rewrite||'Connect the optional language model to generate a rewrite.';};
$('export').onclick=()=>{if(!current)return;const url=URL.createObjectURL(new Blob([JSON.stringify(current,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='pairai-analysis.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
fetch('metrics.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(m=>{$('metrics').textContent=Object.entries(m).map(([k,v])=>k+': '+JSON.stringify(v)).join(' · ');}).catch(()=>{});
