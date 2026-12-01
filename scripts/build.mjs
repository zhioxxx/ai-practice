import { cp, mkdir, mkdtemp, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadArticles, newsletter } from './content.mjs';
import { renderSite } from '../site/render.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const articles = await loadArticles(path.join(root, 'content/articles'));
const pages = renderSite(articles);
const stage = await mkdtemp(path.join(root, '.ai-practice-build-'));
const output = path.join(stage, 'dist');
const dist = path.join(root, 'dist');
try {
  for (const [route, html] of pages) {
    const file = path.join(output, route);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, html);
  }
  await cp(path.join(root, 'site/assets'), path.join(output, 'assets'), { recursive: true });
  const markdown = newsletter(articles);
  await writeFile(path.join(stage, 'ban-tin-ai.md'), markdown);
  const previous = path.join(stage, 'previous');
  const exists = await stat(dist).then(() => true, e => {
    if (e.code === 'ENOENT') return false;
    throw e;
  });
  if (exists) {
    // Only replace an output folder owned by this generator.
    await readFile(path.join(dist, '.ai-practice-generated'));
    await rename(dist, previous);
  }
  try {
    await writeFile(path.join(output, '.ai-practice-generated'), '');
    await rename(output, dist);
  } catch (error) {
    if (exists) await rename(previous, dist);
    throw error;
  }
  await rename(path.join(stage, 'ban-tin-ai.md'), path.join(root, 'ban-tin-ai.md'));
  console.log(`Built ${pages.size} pages from ${articles.length} articles.`);
} finally {
  await rm(stage, { recursive: true, force: true });
}
