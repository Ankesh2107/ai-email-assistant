import { cleanInput, InputError, templateResult } from './src/core.js';

const API = location.hostname.endsWith('github.io') ? 'https://ai-email-assistant.ankeshrai2003.workers.dev' : '/process';
const $ = id => document.getElementById(id);
const email = $('email'), reply = $('reply'), panel = document.querySelector('.reply'), send = document.querySelector('.send');
const SAMPLES = {
  support: 'Hi,\n\nSince this morning I can’t log in. It says "session expired" every time, even after I reset my password. I have a client call at 3 and all my files are in there.\n\nThanks,\nMeera',
  sales: 'Hello,\n\nWe’re a team of 40 and looking to buy an annual subscription before March. Could you send a quote, and tell me if there’s a discount for paying upfront?\n\nRegards,\nDaniel',
  general: 'Hi,\n\nI run a student tech club and we’d love someone from your team to give a 30 minute talk next month. Is that something you do?\n\nBest,\nZoya',
};
const LABEL = { SUPPORT: 'Needs help', SALES: 'Wants to buy', GENERAL: 'General' };

const count = () => { $('count').textContent = `${email.value.length} / 5000`; $('error').textContent = ''; };
email.addEventListener('input', count);
document.querySelectorAll('[data-sample]').forEach(button => button.addEventListener('click', () => { email.value = SAMPLES[button.dataset.sample]; count(); $('form').requestSubmit(); }));
email.addEventListener('keydown', event => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) $('form').requestSubmit(); });

async function draft(text) {
  try {
    const response = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: text }), signal: AbortSignal.timeout(25000) });
    const data = await response.json();
    if (response.ok && data.category && data.reply) return data;
  } catch { /* offline or slow: the shared core below still answers */ }
  return templateResult(text);
}

$('form').addEventListener('submit', async event => {
  event.preventDefault();
  let text;
  try { text = cleanInput(email.value); } catch (error) { if (!(error instanceof InputError)) throw error; $('error').textContent = error.message; email.focus(); return; }
  send.disabled = true; send.textContent = 'Drafting…'; panel.setAttribute('aria-busy', 'true');
  const result = await draft(text);
  $('category').textContent = LABEL[result.category] ?? 'General'; $('category').dataset.kind = result.category; $('category').hidden = false;
  reply.textContent = result.reply; reply.contentEditable = 'true';
  $('source').textContent = result.source === 'ai' ? 'Written by AI. Check it before you send it.' : 'The AI service isn’t answering right now, so this is a standard reply picked by the built-in rules.';
  $('copy').hidden = false; $('copy').textContent = 'Copy the reply';
  send.disabled = false; send.textContent = 'Draft the reply'; panel.setAttribute('aria-busy', 'false');
  if (innerWidth < 860) panel.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});

$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(reply.innerText); $('copy').textContent = 'Copied'; } catch { getSelection().selectAllChildren(reply); $('copy').textContent = 'Selected. Press Ctrl+C'; }
});
