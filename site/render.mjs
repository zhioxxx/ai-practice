import lessons from './algorithms.json' with { type: 'json' };

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = value => String(value).replace(/[&<>"']/g, character => entities[character]);
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
const displayDate = date => dateFormat.format(new Date(date + 'T00:00:00Z'));
const articlePath = (base, article) => base + 'articles/' + article.id + '/';

const repository = 'https://github.com/zhioxxx/ai-practice';

function page(base, title, description, active, body, sections = [], archive = false) {
  const nav = (href, name) => `<a href="${href}"${active === name ? ' aria-current="page"' : ''}>${name}</a>`;
  const library = nav(base, 'Latest') + nav(base + 'archive/', 'Archive') + nav(base + 'algorithms/', 'Algorithms');
  const index = `<nav aria-label="Library">${library}</nav>
<p class="side-title">On this page</p><nav aria-label="Page sections">${sections.map(([id, label]) => `<a href="#${id}">${escape(label)}</a>`).join('')}</nav>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} · AI Practice</title><meta name="description" content="${escape(description)}">
<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}">
<link rel="stylesheet" href="${base}assets/style.css">${archive ? `<script defer src="${base}assets/archive.js"></script>` : ''}</head>
<body><a class="skip" href="#main">Skip to content</a>
<header><div class="bar wrap"><a class="brand" href="${base}"><i class="stamp" aria-hidden="true"></i> AI Practice</a>
<nav aria-label="Primary">${library}</nav><a class="repo" href="${repository}">GitHub ↗</a></div></header>
<div class="shell"><aside><div class="desktop-index">${index}</div><details class="mobile-index"><summary>Contents</summary>${index}</details></aside>
<main id="main">${body}</main></div><footer><div class="foot"><div><strong>AI Practice</strong><a href="${base}">Latest practices</a></div><div><strong>Library</strong><a href="${base}archive/">Browse the archive</a></div><div><strong>Resources</strong><a href="${repository}">GitHub repository ↗</a></div></div></footer></body></html>`;
}

function metadata(article) {
  return `<div class="meta"><span class="topic" lang="vi">${escape(article.topic)}</span><time datetime="${article.date}">${displayDate(article.date)}</time></div>`;
}

function entry(base, article, searchable = false) {
  const lab = article.lab;
  const search = [article.title, article.topic, article.summary, article.situation, ...article.steps, article.evidence,
    lab?.command, lab?.code, lab?.expected, ...(lab?.sources ?? []).map(([title]) => title)].join(' ');
  const attributes = searchable ? ` data-article data-search="${escape(search)}" data-date="${article.date}" data-topic="${escape(article.topic)}"` : '';
  return `<article class="entry"${attributes}>${metadata(article)}<div lang="vi"><h2><a href="${articlePath(base, article)}">${escape(article.title)}</a></h2>
<p>${escape(article.summary)}</p></div></article>`;
}

function home(articles) {
  const [lead, ...rest] = articles.slice(0, 10);
  const example = lead?.lab ? `<figure class="sample"><figcaption>Run locally</figcaption><pre><code>${escape(lead.lab.command)}</code></pre></figure>` : '';
  const feature = lead ? `<article id="featured" class="feature"><div class="lead">${metadata(lead)}
<h2 lang="vi"><a href="${articlePath('./', lead)}">${escape(lead.title)}</a></h2><p lang="vi">${escape(lead.summary)}</p>
<a class="button" href="${articlePath('./', lead)}">Read article</a></div>${example}</article>` : '<p>The first issue is on its way.</p>';
  const more = rest.length ? `<section id="more"><div class="section-title"><h2>More practices</h2><a href="./archive/">View archive</a></div>${rest.map(item => entry('./', item)).join('')}</section>` : '';
  return page('./', 'Latest practices', 'Daily field notes on applying AI at work, written in Vietnamese.', 'Latest',
    `<div class="heading"><h1>Latest practices</h1>${lead ? `<a href="./issues/${lead.date}/">View latest issue</a>` : ''}</div>${feature}${more}`, [...(lead ? [['featured', 'Featured article']] : []), ...(rest.length ? [['more','More practices']] : [])]);
}

function archivePage(articles) {
  const topics = [...new Set(articles.map(item => item.topic))].sort((a, b) => a.localeCompare(b, 'vi'));
  const options = topics.map(topic => `<option lang="vi" value="${escape(topic)}">${escape(topic)}</option>`).join('');
  return page('../', 'Archive', 'Browse every article by keyword, issue date and topic.', 'Archive',
    `<div class="heading" id="browse"><h1>Archive</h1></div>
<form id="filters" hidden><label>Search<input id="query" type="search" placeholder="Search articles"></label>
<label>Issue date<input id="date" type="date"></label><label>Topic<select id="topic"><option value="">All topics</option>${options}</select></label>
<button type="reset">Clear filters</button></form>
<p class="count" id="count" role="status">${articles.length} ${articles.length === 1 ? 'article' : 'articles'}</p>
${articles.map(item => entry('../', item, true)).join('')}
<p id="empty"${articles.length ? ' hidden' : ''}>No articles found.</p>`, [['browse','Browse articles'], ['count','Results']], true);
}

function detail(article, previous, next) {
  const source = new URL(article.sourceUrl).hostname.replace(/^www\./, '');
  const pager = (item, label) => item ? `<a href="${articlePath('../../', item)}"><small>${label}</small><span lang="vi">${escape(item.title)}</span></a>` : '';
  return page('../../', article.title, article.summary, '',
    `<article class="reader"><div class="read-head">${metadata(article)}<h1 lang="vi">${escape(article.title)}</h1>
<p lang="vi" class="dek">${escape(article.summary)}</p></div>
<div class="prose"><h2 id="at-work">At work</h2><p lang="vi">${escape(article.situation)}</p>
<h2 id="try-it">Try it</h2><ol lang="vi">${article.steps.map(step => `<li>${escape(step)}</li>`).join('')}</ol>
${article.lab ? `<h2 id="code">Code walkthrough</h2><pre><code>${escape(article.lab.code)}</code></pre>
<h3>Run locally</h3><pre><code>${escape(article.lab.command)}</code></pre><p lang="vi">${escape(article.lab.expected)}</p>
<h3>Technical references</h3><ul>${article.lab.sources.map(([title, url]) => `<li><a href="${escape(url)}">${escape(title)}</a></li>`).join('')}</ul>` : ''}
<h2 id="discussion">In the discussion</h2><p lang="vi">${escape(article.evidence)}</p>
<div class="source"><a href="${escape(article.sourceUrl)}">Original discussion on ${escape(source)}</a><time datetime="${article.sourceDate}">${displayDate(article.sourceDate)}</time></div>
<a href="../../issues/${article.date}/">All articles in this issue</a></div></article><nav class="pager" aria-label="Article navigation">${pager(previous,'Previous article')}${pager(next,'Next article')}</nav>`, [['at-work','At work'], ['try-it','Try it'], ...(article.lab ? [['code','Code walkthrough']] : []), ['discussion','In the discussion']]);
}

export function renderSite(articles) {
  const pages = new Map([['index.html', home(articles)], ['archive/index.html', archivePage(articles)]]);
  const levels = [['basic','Cơ bản'], ['intermediate','Trung cấp'], ['advanced','Nâng cao']];
  const syllabus = levels.map(([id, level]) => `<section id="${id}"><h2>${level}</h2>${lessons.filter(l => l.level === level).map(l =>
    `<article class="entry"><h3><a href="./${l.slug}/">${escape(l.title)}</a></h3><p>${escape(l.task)}. ${escape(l.problem)}</p></article>`).join('')}</section>`).join('');
  pages.set('algorithms/index.html', page('../', 'Algorithms', 'Học thuật toán qua bài toán công việc và ví dụ JavaScript.', 'Algorithms',
    `<h1>Algorithms</h1><div lang="vi"><p class="dek">Bắt đầu bằng việc đếm sự kiện trong log, rồi học cách quản lý nhóm, tìm theo tiền tố, chọn đường đi và tổng hợp dữ liệu thay đổi theo thời gian. Mỗi bài có mã chạy độc lập bằng Node.js và bài tập để tự kiểm tra.</p>${syllabus}</div>`, levels));
  for (const [i, l] of lessons.entries()) {
    const neighbor = (item, label) => item ? `<a href="../${item.slug}/"><small>${label}</small>${escape(item.title)}</a>` : '';
    const sections = [['problem','Problem'], ['approach','How it works'], ['example','Code example'], ['practice','Exercises']];
    pages.set(`algorithms/${l.slug}/index.html`, page('../../', l.title + ' · ' + l.task, l.problem, 'Algorithms',
      `<article class="prose" lang="vi"><a href="../" lang="en">Algorithms</a><p class="meta">${l.level}</p><h1>${escape(l.title)}</h1><p class="dek">${escape(l.task)}</p>
<h2 id="problem">Bài toán thực tế</h2><p>${escape(l.problem)}</p>
<h2 id="approach">Cách giải</h2><p>${escape(l.idea)}</p><h3>Lần theo dữ liệu</h3><p>${escape(l.trace)}</p>
<h2 id="example">Chạy thử</h2><p>Lưu mã vào <code>${l.slug}.mjs</code> rồi chạy <code>node ${l.slug}.mjs</code> với Node.js 22 trở lên.</p>
<pre><code>${escape(l.code)}</code></pre><h3>Kết quả</h3><pre><code>${escape(l.output)}</code></pre>
<h3>Chi phí và giới hạn</h3><p>${escape(l.cost)}</p><h2 id="practice">Bài tập</h2>
<ol>${l.exercises.map(([q,a]) => `<li>${escape(q)}<details><summary>Lời giải</summary><p>${escape(a)}</p></details></li>`).join('')}</ol>
<p>Tài liệu tiếng Anh · <a href="${escape(l.source)}">Princeton Algorithms — ${escape(l.title)}</a></p></article>
<nav class="pager" aria-label="Lesson navigation">${neighbor(lessons[i-1], 'Previous lesson')}${neighbor(lessons[i+1], 'Next lesson')}</nav>`, sections));
  }
  const issues = new Map();
  for (const [i, article] of articles.entries()) {
    pages.set(`articles/${article.id}/index.html`, detail(article, articles[i - 1], articles[i + 1]));
    if (!issues.has(article.date)) issues.set(article.date, []);
    issues.get(article.date).push(article);
  }
  for (const [date, items] of issues) {
    const title = displayDate(date);
    pages.set(`issues/${date}/index.html`, page('../../', 'Issue · ' + title, 'AI practices from the ' + title + ' issue.', '',
      `<div class="heading"><div><p class="issue-label">Daily issue</p><h1>${title}</h1></div></div><section id="articles">${items.map(item => entry('../../', item)).join('')}</section>`, [['articles','Articles in this issue']]));
  }
  return pages;
}
