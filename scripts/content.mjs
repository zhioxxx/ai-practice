import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

function calendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value);
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().startsWith(value);
}

export async function loadArticles(directory) {
  const articles = [];
  const positions = new Set();
  for (const name of (await readdir(directory)).filter(name => name.endsWith('.json'))) {
    const a = JSON.parse(await readFile(path.join(directory, name), 'utf8'));
    const fail = field => { throw new Error(`${name}: invalid ${field}`); };
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.id) || name !== a.id + '.json') fail('id');
    for (const field of ['topic', 'title', 'summary', 'situation', 'evidence']) {
      if (typeof a[field] !== 'string' || !a[field].trim()) fail(field);
    }
    if (!calendarDate(a.date) || !calendarDate(a.sourceDate)) fail('date');
    const age = (Date.parse(a.date) - Date.parse(a.sourceDate)) / 86400000;
    if (age < 0 || age > 30) fail('sourceDate outside editorial window');
    if (!Number.isFinite(Date.parse(a.verifiedAt)) || !/^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(a.verifiedAt)) fail('verifiedAt');
    const position = a.date + '/' + a.order;
    if (!Number.isInteger(a.order) || a.order < 1 || a.order > 10 || positions.has(position)) fail('order');
    positions.add(position);
    if (!Array.isArray(a.steps) || a.steps.length < 2 || a.steps.length > 3 ||
        a.steps.some(step => typeof step !== 'string' || !step.trim())) fail('steps');
    const url = URL.parse(a.sourceUrl);
    if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password) fail('sourceUrl');
    if (a.lab !== undefined) {
      for (const key of ['command', 'code', 'expected']) {
        if (typeof a.lab?.[key] !== 'string' || !a.lab[key].trim()) fail('lab.' + key);
      }
      if (!Array.isArray(a.lab.sources) || !a.lab.sources.length || a.lab.sources.some(ref =>
        !Array.isArray(ref) || ref.length !== 2 || typeof ref[0] !== 'string' || !ref[0].trim() ||
        URL.parse(ref[1])?.protocol !== 'https:')) fail('lab.sources');
    }
    articles.push(a);
  }
  if (!articles.length) throw new Error('No articles to publish');
  return articles.sort((a, b) => b.date.localeCompare(a.date) || a.order - b.order);
}

export function newsletter(articles) {
  const lines = ['# AI Practice — Bản tin AI trong công việc'];
  let lastDate;
  for (const a of articles) {
    if (lastDate !== a.date) lines.push('', '## ' + a.date);
    lastDate = a.date;
    lines.push('', '### ' + a.title, '', a.summary, '', a.situation, '',
      ...a.steps.map((step, i) => `${i + 1}. ${step}`), '', a.evidence, '',
      `[Thảo luận gốc](<${a.sourceUrl}>) · ${a.sourceDate}`);
    if (a.lab) lines.push('', '#### Thực hành', '', '```javascript', a.lab.code, '```', '',
      '```sh', a.lab.command, '```', '', a.lab.expected, '', '#### Tài liệu tiếng Anh', '',
      ...a.lab.sources.map(([title, url]) => `- [${title}](<${url}>)`));
  }
  return lines.join('\n') + '\n';
}
