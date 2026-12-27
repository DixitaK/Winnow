import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';

const port = Number(process.env.PORT || 4000);
const dataDir = process.env.DATA_DIR || path.join(process.cwd(), 'data');
const itemsPath = path.join(dataDir, 'items.json');
const goalsPath = path.join(dataDir, 'goals.json');
const initialGoals = ['Learn', 'Unwind', 'Connect', 'Get inspired'];
const seedItems = [
  { id: 'seed-1', title: 'How to build a reading habit that actually sticks', source: 'YOUTUBE', goal: 'learn', minutes: 15, note: 'Try the two-page rule they mentioned.', url: '', completed: false, createdAt: 1 },
  { id: 'seed-2', title: 'A quiet walk through Kyoto in the rain', source: 'VIDEO', goal: 'unwind', minutes: 30, note: 'Save this for a slower evening.', url: '', completed: false, createdAt: 2 },
  { id: 'seed-3', title: 'The science of a really good night of sleep', source: 'PODCAST', goal: 'learn', minutes: 30, note: 'Send the episode to Maya too.', url: '', completed: false, createdAt: 3 },
  { id: 'seed-4', title: 'A small guide to having better conversations', source: 'ARTICLE', goal: 'connect', minutes: 5, note: 'A few ideas for the weekend.', url: '', completed: false, createdAt: 4 },
  { id: 'seed-5', title: 'Finding creative energy in ordinary days', source: 'NEWSLETTER', goal: 'inspire', minutes: 15, note: 'Read with a cup of tea.', url: '', completed: false, createdAt: 5 },
  { id: 'seed-6', title: 'Five minutes of breathing room', source: 'AUDIO', goal: 'unwind', minutes: 5, note: 'A little reset between meetings.', url: '', completed: false, createdAt: 6 },
];

await mkdir(dataDir, { recursive: true });
await initialize(itemsPath, seedItems);
await initialize(goalsPath, initialGoals);

async function initialize(file, fallback) {
  try { await readFile(file, 'utf8'); }
  catch { await writeFile(file, JSON.stringify(fallback, null, 2)); }
}

async function readJson(file) {
  return JSON.parse(await readFile(file, 'utf8'));
}

async function writeJson(file, value) {
  await writeFile(file, JSON.stringify(value, null, 2));
}

function json(response, status, body) {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  response.end(JSON.stringify(body));
}

async function body(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 1_000_000) throw Object.assign(new Error('Request is too large.'), { status: 413 });
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); }
  catch { throw Object.assign(new Error('Request body must be valid JSON.'), { status: 400 }); }
}

function cleanString(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function sourceFor(url) {
  if (!url) return 'SAVED';
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (host.includes('youtube') || host === 'youtu.be') return 'YOUTUBE';
    if (host.includes('spotify')) return 'PODCAST';
    return 'LINK';
  } catch { return 'SAVED'; }
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    const method = request.method || 'GET';

    if (url.pathname === '/health' && method === 'GET') return json(response, 200, { ok: true });

    if (url.pathname === '/items' && method === 'GET') return json(response, 200, await readJson(itemsPath));
    if (url.pathname === '/items' && method === 'POST') {
      const input = await body(request);
      const title = cleanString(input.title, 100);
      const goal = cleanString(input.goal, 50);
      const minutes = Number(input.minutes);
      const goals = await readJson(goalsPath);
      if (!title) return json(response, 400, { error: 'Give this item a title.' });
      if (!goals.some((label) => goalKey(label) === goal)) return json(response, 400, { error: 'Choose one of your intentions.' });
      if (![5, 15, 30, 60].includes(minutes)) return json(response, 400, { error: 'Choose a supported time estimate.' });
      const item = { id: randomUUID(), title, url: cleanUrl(input.url), goal, minutes, note: cleanString(input.note, 140), source: sourceFor(cleanUrl(input.url)), completed: false, createdAt: Date.now() };
      const items = await readJson(itemsPath);
      items.unshift(item);
      await writeJson(itemsPath, items);
      return json(response, 201, item);
    }

    if (url.pathname.startsWith('/items/')) {
      const id = decodeURIComponent(url.pathname.slice('/items/'.length));
      const items = await readJson(itemsPath);
      const index = items.findIndex((item) => item.id === id);
      if (index < 0) return json(response, 404, { error: 'That queue item was not found.' });
      if (method === 'DELETE') {
        items.splice(index, 1);
        await writeJson(itemsPath, items);
        return json(response, 200, { ok: true });
      }
      if (method === 'PATCH') {
        const input = await body(request);
        if (typeof input.completed !== 'boolean') return json(response, 400, { error: 'A completion state is required.' });
        items[index] = { ...items[index], completed: input.completed };
        await writeJson(itemsPath, items);
        return json(response, 200, items[index]);
      }
    }

    if (url.pathname === '/goals' && method === 'GET') return json(response, 200, await readJson(goalsPath));
    if (url.pathname === '/goals' && method === 'POST') {
      const input = await body(request);
      const label = cleanString(input.label, 24);
      if (!label) return json(response, 400, { error: 'Give the intention a name.' });
      const goals = await readJson(goalsPath);
      if (goals.some((goal) => goal.toLowerCase() === label.toLowerCase())) return json(response, 409, { error: 'That intention already exists.' });
      goals.push(label);
      await writeJson(goalsPath, goals);
      return json(response, 201, goals);
    }

    if (url.pathname === '/recommend' && method === 'GET') {
      const items = await readJson(itemsPath);
      const params = new URLSearchParams({
        time: url.searchParams.get('time') || '15',
        intention: url.searchParams.get('intention') || 'all',
      });
      const service = process.env.RECOMMENDER_URL || 'http://127.0.0.1:5000/recommend';
      const result = await fetch(`${service}?${params}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ items }),
        signal: AbortSignal.timeout(4000),
      });
      return json(response, result.status, await result.json());
    }

    return json(response, 404, { error: 'Route not found.' });
  } catch (cause) {
    console.error('API request failed:', cause.message);
    return json(response, cause.status || 500, { error: cause.status ? cause.message : 'The request could not be completed.' });
  }
});

function goalKey(label) {
  if (label === 'Get inspired') return 'inspire';
  if (['Learn', 'Unwind', 'Connect'].includes(label)) return label.toLowerCase();
  return `custom-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
}

function cleanUrl(value) {
  const candidate = cleanString(value, 2048);
  if (!candidate) return '';
  try {
    const parsed = new URL(candidate);
    return ['http:', 'https:'].includes(parsed.protocol) ? parsed.toString() : '';
  } catch { return ''; }
}

server.listen(port, '0.0.0.0', () => console.log(`Queue API listening on ${port}`));
