import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { loadArticles, newsletter } from '../scripts/content.mjs';
import { renderSite } from '../site/render.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const records = await loadArticles(path.join(root, 'content/articles'));

test('all local links resolve under a repository prefix and each article links to its source', async () => {
  const pages = renderSite(records);
  for (const a of records) {
    const detail = pages.get('articles/' + a.id + '/index.html');
    assert.ok(detail.includes(a.sourceUrl.replaceAll('&', '&amp;')));
    assert.ok(detail.includes('property="og:title"'));
  }
  for (const [route, html] of pages) {
    for (const [, link] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = new URL(link, 'https://example.org/blog/' + route);
      if (url.origin !== 'https://example.org') continue;
      assert.ok(url.pathname.startsWith('/blog/'), link);
      const target = url.pathname.slice(6).replace(/(^|\/)$/, '$1index.html');
      if (target.startsWith('assets/')) await readFile(path.join(root, 'site', target));
      else assert.ok(pages.has(target), route + ' links to ' + target);
    }
  }
});

test('rebuilding is deterministic, keeps URLs on edit and preserves output on invalid input', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ai-practice-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  for (const name of ['scripts', 'site', 'content']) {
    await cp(path.join(root, name), path.join(dir, name), { recursive: true });
  }
  const build = () => execFileSync(process.execPath, ['scripts/build.mjs'], { cwd: dir, stdio: 'pipe' });
  const markdown = () => readFile(path.join(dir, 'ban-tin-ai.md'), 'utf8');
  const article = records[0];
  const record = path.join(dir, 'content/articles', article.id + '.json');
  const articlePage = path.join(dir, 'dist/articles', article.id, 'index.html');
  async function snapshot() {
    const dist = path.join(dir, 'dist');
    const files = await readdir(dist, { recursive: true, withFileTypes: true });
    const entries = await Promise.all(files.filter(f => f.isFile()).map(async f => {
      const name = path.join(f.parentPath, f.name);
      return [path.relative(dist, name), await readFile(name, 'utf8')];
    }));
    return new Map(entries);
  }
  build();
  const original = await snapshot();
  build();
  assert.deepEqual(await snapshot(), original);
  assert.equal(await markdown(), newsletter(records));
  await writeFile(record, JSON.stringify({ ...article, title: 'Tiêu đề đã sửa' }));
  build();
  assert.match(await readFile(articlePage, 'utf8'), /Tiêu đề đã sửa/);
  const updated = await snapshot();
  assert.deepEqual([...updated.keys()].sort(), [...original.keys()].sort());
  const revised = await markdown();
  assert.match(revised, /Tiêu đề đã sửa/);
  await writeFile(record, JSON.stringify({ ...article, steps: [] }));
  assert.throws(build, /invalid steps/);
  assert.equal(await markdown(), revised);
  assert.deepEqual(await snapshot(), updated);
});

test('latest lists ten articles, archive includes older issues and Markdown follows editorial order', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ai-practice-order-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  for (let i = 0; i < 11; i++) {
    const a = { ...records[0], id: 'case-' + i, order: i % 10 + 1, title: 'Article ' + i,
      date: i < 10 ? '2026-12-01' : '2026-11-30', sourceDate: '2026-11-28' };
    await writeFile(path.join(dir, a.id + '.json'), JSON.stringify(a));
  }
  const sorted = await loadArticles(dir);
  assert.deepEqual(sorted.map(a => a.id), Array.from({ length: 11 }, (_, i) => 'case-' + i));
  const pages = renderSite(sorted);
  assert.doesNotMatch(pages.get('index.html'), /case-10\//);
  assert.match(pages.get('archive/index.html'), /case-10\//);
  assert.match(newsletter(sorted), /## 2026-12-01[\s\S]+## 2026-11-30/);
});

test('archive combines accent-insensitive full-text search, date and topic, and resets', async () => {
  const controls = Object.fromEntries(['filters','query','date','topic','count','empty'].map(key => [key, { value: '' }]));
  const handlers = {};
  controls.filters.addEventListener = (type, handler) => { handlers[type] = handler; };
  const rows = [
    { dataset: { search: 'Hóa đơn đỏ', topic: 'Kế toán', date: '2026-12-01' } },
    { dataset: { search: 'Hóa đơn cũ', topic: 'Kế toán', date: '2026-11-30' } },
    { dataset: { search: 'Hóa đơn đỏ', topic: 'Bán hàng', date: '2026-12-01' } }
  ];
  const document = { querySelector: id => controls[id.slice(1)], querySelectorAll: () => rows };
  runInNewContext(await readFile(path.join(root, 'site/assets/archive.js'), 'utf8'), { document, setTimeout });
  for (const term of ['hoa don', 'HÓA ĐƠN']) {
    controls.query.value = term;
    controls.date.value = '2026-12-01';
    controls.topic.value = 'Kế toán';
    handlers.input();
    assert.deepEqual(rows.map(row => row.hidden), [false, true, true]);
    assert.equal(controls.count.textContent, '1 article');
  }
  controls.query.value = 'không khớp';
  handlers.change();
  assert.equal(controls.empty.hidden, false);
  handlers.reset();
  controls.query.value = controls.date.value = controls.topic.value = '';
  await new Promise(resolve => setTimeout(resolve, 1));
  assert.equal(controls.count.textContent, '3 articles');
  assert.equal(controls.empty.hidden, true);
});
