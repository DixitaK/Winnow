'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

const START_GOALS = ['Learn', 'Unwind', 'Connect', 'Get inspired'];
const FILTERS = [
  { value: 'all', label: 'Everything' },
  { value: 'learn', label: 'Learn' },
  { value: 'unwind', label: 'Unwind' },
  { value: 'connect', label: 'Connect' },
];

function goalKey(label) {
  if (label === 'Get inspired') return 'inspire';
  if (['Learn', 'Unwind', 'Connect'].includes(label)) return label.toLowerCase();
  return `custom-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
}

function goalLabel(key, goals) {
  return goals.find((label) => goalKey(label) === key) || key;
}

function sourceLabel(url) {
  if (!url) return 'SAVED';
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (host.includes('youtube') || host === 'youtu.be') return 'YOUTUBE';
    if (host.includes('spotify')) return 'PODCAST';
    return 'LINK';
  } catch {
    return 'SAVED';
  }
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
  return data;
}

export default function Home() {
  const itemDialog = useRef(null);
  const goalDialog = useRef(null);
  const [items, setItems] = useState([]);
  const [goals, setGoals] = useState(START_GOALS);
  const [view, setView] = useState('today');
  const [filter, setFilter] = useState('all');
  const [availableTime, setAvailableTime] = useState(15);
  const [intention, setIntention] = useState('all');
  const [suggestion, setSuggestion] = useState(null);
  const [suggestionReason, setSuggestionReason] = useState('Choose how much time you have and what you want from it.');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [highlighted, setHighlighted] = useState('');

  async function load() {
    try {
      const [nextItems, nextGoals] = await Promise.all([
        requestJson('/api/items'),
        requestJson('/api/goals'),
      ]);
      setItems(nextItems);
      setGoals(nextGoals);
      setError('');
    } catch (cause) {
      setError('The queue service is unavailable. Check that Docker Compose is running, then refresh.');
    }
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    let cancelled = false;
    const query = new URLSearchParams({ time: String(availableTime), intention });
    requestJson(`/api/recommend?${query}`)
      .then((data) => {
        if (cancelled) return;
        setSuggestion(data.item || null);
        setSuggestionReason(data.reason);
      })
      .catch(() => {
        if (!cancelled) setSuggestionReason('Could not get a suggestion right now.');
      });
    return () => { cancelled = true; };
  }, [availableTime, intention, items]);

  const activeItems = useMemo(() => {
    return items
      .filter((item) => view === 'done' ? item.completed : !item.completed)
      .filter((item) => filter === 'all' || item.goal === filter)
      .sort((a, b) => Number(a.completed) - Number(b.completed) || (b.createdAt || 0) - (a.createdAt || 0));
  }, [filter, items, view]);

  async function saveItem(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setBusy(true);
    try {
      await requestJson('/api/items', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          title: String(form.get('title')).trim(),
          url: String(form.get('url')).trim(),
          goal: String(form.get('goal')),
          minutes: Number(form.get('minutes')),
          note: String(form.get('note')).trim(),
        }),
      });
      formElement.reset();
      itemDialog.current?.close();
      setView('queue');
      setFilter('all');
      setToast('Saved to your queue.');
      await load();
    } catch (cause) {
      setError(cause.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveGoal(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const label = String(form.get('goal')).trim();
    if (!label) return;
    setBusy(true);
    try {
      const nextGoals = await requestJson('/api/goals', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ label }),
      });
      setGoals(nextGoals);
      setIntention(goalKey(label));
      formElement.reset();
      goalDialog.current?.close();
      setToast('Your new intention is ready.');
    } catch (cause) {
      setError(cause.message);
    } finally {
      setBusy(false);
    }
  }

  async function updateItem(id, patch, message) {
    try {
      if (patch.remove) {
        await requestJson(`/api/items/${encodeURIComponent(id)}`, { method: 'DELETE' });
      } else {
        await requestJson(`/api/items/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(patch),
        });
      }
      setToast(message);
      await load();
    } catch (cause) {
      setError(cause.message);
    }
  }

  function showSuggestion() {
    if (!suggestion) {
      itemDialog.current?.showModal();
      return;
    }
    setView('queue');
    setFilter('all');
    setHighlighted(suggestion.id);
    window.setTimeout(() => {
      document.querySelector(`[data-item-id="${CSS.escape(suggestion.id)}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
    window.setTimeout(() => setHighlighted(''), 1400);
  }

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const queuedCount = items.filter((item) => !item.completed).length;
  const pageTitle = view === 'done' ? 'Look at what you made time for.' : view === 'queue' ? 'Your attention, collected.' : 'Make room for what matters.';
  const subtitle = view === 'done'
    ? 'Small choices add up. Here are the things you finished.'
    : view === 'queue'
      ? 'A thoughtful queue for the things you want to spend time with.'
      : 'Your attention is valuable. Spend it on purpose.';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" aria-label="Winnow home"><span className="brand-mark">w</span><span>Winnow</span></a>
        <div className="side-label">YOUR SPACE</div>
        <nav className="nav" aria-label="Main navigation">
          <button className={`nav-item ${view === 'today' ? 'active' : ''}`} onClick={() => { setView('today'); setFilter('all'); }}><span className="nav-icon">◷</span> Today <span className="nav-count">{queuedCount}</span></button>
          <button className={`nav-item ${view === 'queue' ? 'active' : ''}`} onClick={() => { setView('queue'); setFilter('all'); }}><span className="nav-icon">▤</span> My queue</button>
          <button className={`nav-item ${view === 'done' ? 'active' : ''}`} onClick={() => { setView('done'); setFilter('all'); }}><span className="nav-icon">✓</span> Completed</button>
        </nav>
        <div className="side-label goals-label">YOUR INTENTIONS <button className="tiny-add" onClick={() => goalDialog.current?.showModal()} aria-label="Add intention">+</button></div>
        <div className="goal-nav">
          {goals.map((goal, index) => <button key={goalKey(goal)} className={`goal-link ${filter === goalKey(goal) ? 'active' : ''}`} onClick={() => { setFilter(goalKey(goal)); setView('queue'); }}><span className={`goal-dot dot-${index % 4}`} />{goal}</button>)}
        </div>
        <div className="sidebar-bottom"><div className="privacy-dot" /><div><strong>One shared queue.</strong><small>Stored on this server</small></div></div>
      </aside>

      <main className="main" id="home">
        <header className="topbar"><div className="breadcrumb">PERSONAL SPACE <span>/</span> <b>{view === 'done' ? 'COMPLETED' : view === 'queue' ? 'MY QUEUE' : 'TODAY'}</b></div><div className="top-actions"><button className="icon-button" onClick={() => document.getElementById('about-dialog')?.showModal()} aria-label="About Winnow">?</button><div className="avatar" aria-label="Profile">W</div></div></header>
        <section className="welcome-row"><div><div className="eyebrow">A LITTLE SPACE FOR WHAT MATTERS</div><h1>{pageTitle}</h1><p>{subtitle}</p></div><button className="primary-button" onClick={() => itemDialog.current?.showModal()}><span>＋</span> Save something</button></section>

        {view !== 'done' && <section className="focus-card">
          <div className="focus-copy"><div className="focus-kicker"><span className="spark">✳</span> FIND YOUR NEXT GOOD THING</div>
            <h2>{suggestion ? 'A good fit for right now.' : 'What fits this moment?'}</h2>
            <p>{suggestion ? `${suggestion.minutes} min · ${goalLabel(suggestion.goal, goals)} · ${suggestion.title}` : suggestionReason}</p>
            <div className="quick-pick"><label>I have <select value={availableTime} onChange={(event) => setAvailableTime(Number(event.target.value))} aria-label="Available time"><option value="5">5 minutes</option><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="60">an hour</option></select></label><label>and want to <select value={intention} onChange={(event) => setIntention(event.target.value)} aria-label="Intention"><option value="all">explore anything</option>{goals.map((goal) => <option key={goalKey(goal)} value={goalKey(goal)}>{goal.toLowerCase()}</option>)}</select></label><button className="focus-link" onClick={showSuggestion}>{suggestion ? 'Show me this one' : 'Save a match'} <span>↗</span></button></div>
          </div><div className="focus-art" aria-hidden="true"><div className="sun" /><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" /><div className="art-leaf leaf-one" /><div className="art-leaf leaf-two" /><div className="art-leaf leaf-three" /></div><div className="focus-meta"><span className="mini-lock">⌑</span> YOUR GOALS · YOUR CALL</div>
        </section>}

        <section className="section-head"><div><div className="section-eyebrow">CURATED BY YOU</div><h2>{view === 'done' ? 'Things you made time for' : view === 'queue' ? 'Your saved queue' : 'Your next few minutes'}</h2></div><div className="filter-row">{FILTERS.map((option) => <button key={option.value} className={`filter-chip ${filter === option.value ? 'selected' : ''}`} onClick={() => setFilter(option.value)}>{option.label}{option.value === 'all' && view !== 'done' && <span>{queuedCount}</span>}</button>)}</div></section>

        {error && <div className="error-banner" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss error">×</button></div>}
        <section className="content-grid" aria-live="polite">
          {activeItems.map((item) => <article key={item.id} data-item-id={item.id} className={`content-card ${highlighted === item.id ? 'spotlight' : ''}`}>
            <div className="card-top"><span className="source-badge">{item.source || sourceLabel(item.url)}</span><span className={`goal-badge ${item.goal}`}>{goalLabel(item.goal, goals)}</span></div>
            <div className="card-title">{item.url ? <a href={item.url} target="_blank" rel="noreferrer">{item.title} ↗</a> : item.title}</div>
            {item.note && <p className="card-note">{item.note}</p>}
            <div className="card-bottom"><span className="time-label">◷ &nbsp;{item.minutes} min</span><div className="card-actions">{item.completed ? <button className="card-action done" onClick={() => updateItem(item.id, { completed: false }, 'Back in your queue.')}>↶ Restore</button> : <button className="card-action done" onClick={() => updateItem(item.id, { completed: true }, 'Nice. You made time for it.')}>✓ Done</button>}<button className="card-action remove" onClick={() => updateItem(item.id, { remove: true }, 'Removed from your queue.')}>Remove</button></div></div>
          </article>)}
        </section>
        {activeItems.length === 0 && <div className="empty-state"><div className="empty-orb">✳</div><h3>{view === 'done' ? 'Your next little win is waiting.' : 'A little more room for you.'}</h3><p>{view === 'done' ? 'Finish something from your queue and it will show up here.' : 'Save a video, article, or podcast you want to spend time with.'}</p>{view !== 'done' && <button className="primary-button" onClick={() => itemDialog.current?.showModal()}>Save your first thing</button>}</div>}
        <footer className="page-footer"><span>Less scrolling. More choosing.</span><span>Built around your attention <span className="heart">♥</span></span></footer>
      </main>

      <dialog ref={itemDialog} className="modal"><form onSubmit={saveItem}><div className="modal-top"><div><div className="section-eyebrow">SAVE FOR LATER</div><h2>Keep it with intention.</h2></div><button type="button" className="close-button" onClick={() => itemDialog.current?.close()} aria-label="Close">×</button></div>
        <label>What caught your attention?<input name="title" required maxLength="100" placeholder="A video, article, podcast…" /></label><label>Link <span className="optional">(optional)</span><input name="url" type="url" placeholder="https://" /></label>
        <div className="form-row"><label>What is it for?<select name="goal">{goals.map((goal) => <option key={goalKey(goal)} value={goalKey(goal)}>{goal}</option>)}</select></label><label>Time needed<select name="minutes" defaultValue="15"><option value="5">About 5 min</option><option value="15">About 15 min</option><option value="30">About 30 min</option><option value="60">1 hour or more</option></select></label></div>
        <label>Why spend time on this? <span className="optional">(optional)</span><input name="note" maxLength="140" placeholder="A note to future you" /></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => itemDialog.current?.close()}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : 'Save to my queue'} <span>↗</span></button></div>
      </form></dialog>

      <dialog ref={goalDialog} className="modal small-modal"><form onSubmit={saveGoal}><div className="modal-top"><div><div className="section-eyebrow">YOUR INTENTIONS</div><h2>Add an intention</h2></div><button type="button" className="close-button" onClick={() => goalDialog.current?.close()} aria-label="Close">×</button></div><label>What do you want more of?<input name="goal" required maxLength="24" placeholder="e.g. Feel creative" /></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => goalDialog.current?.close()}>Cancel</button><button className="primary-button" disabled={busy}>Add intention</button></div></form></dialog>

      <dialog id="about-dialog" className="modal small-modal"><form method="dialog"><div className="modal-top"><div><div className="section-eyebrow">WHY WINNOW?</div><h2>Your attention deserves a say.</h2></div><button className="close-button" aria-label="Close">×</button></div><p className="about-copy">Winnow helps you pick a saved video, article, or podcast that fits your goal and the time you have.</p><div className="privacy-note"><span>⌑</span> Anyone with access to this installation can view and edit the queue.</div><div className="modal-actions"><button className="primary-button">Got it</button></div></form></dialog>
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
