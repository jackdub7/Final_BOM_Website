/* =====================================================================
   UI LAYER — rendering, routing, interactions
   (In a Next.js port: each render* function becomes a page/component.)
   ===================================================================== */
const App = (() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = Object.fromEntries(DATA.TOPICS.map(t => [t.id, t]));
  const RES = Object.fromEntries(DATA.RESOURCES.map(r => [r.id, r]));
  const COMPLETE = DATA.TOPICS.filter(t => t.complete);
  const CLASS_ORDER = ['direct', 'substantial', 'mentions', 'alludes'];
  const TYPE_ORDER = ['scripture', 'conference', 'gospel-topics', 'magazine', 'manual'];
  const main = () => $('#main');

  /* ---------- icons ---------- */
  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 11v5M9.5 13.5h5"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
    scripture: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 7h6"/>',
    conference: '<path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
    'gospel-topics': '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    magazine: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/>',
    manual: '<path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/>',
    map: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="8" r="2.5"/><circle cx="9" cy="18" r="2.5"/><path d="m8.2 7.2 7.6.6M7 8.3l1.4 7.4M16.4 10l-5.6 6.3"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    light: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3.5"/>',
    leaf: '<path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/><path d="M5 19 13 11"/>',
    hands: '<path d="M7 11V6a1.5 1.5 0 0 1 3 0v4M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V5.5a1.5 1.5 0 0 1 3 0V12M16 9a1.5 1.5 0 0 1 3 0v4a8 8 0 0 1-8 8h-.5A6.5 6.5 0 0 1 5 16l-1.5-3a1.5 1.5 0 0 1 2.6-1.5L7 13"/>',
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>',
    note: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    check: '<path d="m5 12 5 5 9-10"/>'
  };
  const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>`;

  /* ---------- helpers ---------- */
  const fmtDate = d => d ? `${DATA.monthName(d)} ${d.slice(0, 4)}` : '';
  const topicResources = id => DATA.RESOURCES.filter(r => r.topics[id]);
  const plural = (n, w, p) => `${n} ${n === 1 ? w : (p || w + 's')}`;
  const bookIndex = r => { const i = DATA.BOOK_ORDER.indexOf(r.book); return i < 0 ? 999 : i; };
  const canonCmp = (a, b) => bookIndex(a) - bookIndex(b) || a.chapter - b.chapter || a.verseStart - b.verseStart;
  const typeLabel = r => r.type === 'scripture' ? `Scripture · ${DATA.VOLUMES[r.volume].label}` : r.type === 'manual' ? r.source : DATA.TYPES[r.type].single;
  const bestTopic = r => Object.entries(r.topics).sort((a, b) => b[1].s - a[1].s)[0];
  function highlight(text, terms) {
    text = String(text || '');
    if (!terms || !terms.length) return esc(text);
    const list = terms.filter(t => t.length > 1).sort((a, b) => b.length - a.length).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!list.length) return esc(text);
    const re = new RegExp(`\\b(?:${list.join('|')})[\\w’']*`, 'gi');
    let out = '', last = 0, m;
    while ((m = re.exec(text))) {
      out += esc(text.slice(last, m.index)) + '<mark>' + esc(m[0]) + '</mark>';
      last = m.index + m[0].length;
      if (m[0].length === 0) re.lastIndex++;
    }
    return out + esc(text.slice(last));
  }
  const badge = c => `<span class="badge badge-${c}" title="${esc(DATA.CLASSES[c].desc)}">${esc(DATA.CLASSES[c].label)}</span>`;
  const scoreMeter = (s, label = 'Relevance') => `<span class="score" title="Search relevance score (0–100): how strongly this resource connects to the topic. Not a measure of doctrinal authority." aria-label="${label} score ${s} out of 100"><span class="score-bar"><span style="width:${s}%"></span></span><span class="score-num">${s}</span></span>`;
  const breadcrumbs = items => `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map((it, i) => i === items.length - 1
    ? `<li aria-current="page">${esc(it[0])}</li>` : `<li><a href="${it[1]}">${esc(it[0])}</a></li>`).join('')}</ol></nav>`;

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2400);
  }

  /* ---------- Resource card ---------- */
  function card(r, opts = {}) {
    const tid = opts.topic && r.topics[opts.topic] ? opts.topic : (bestTopic(r) || [])[0];
    const rel = r.topics[tid];
    const terms = opts.terms;
    const saved = Store.isBookmarked(r.id);
    const inCols = Store.collectionsWith(r.id).length;
    const meta = [r.author, r.type === 'conference' ? r.source : fmtDate(r.date)].filter(Boolean);
    const topicChips = opts.showTopics ? `<div class="chips topic-chips">${Object.entries(r.topics).sort((a, b) => b[1].s - a[1].s).map(([id, x]) =>
      `<a class="tchip tchip-${x.c}" href="#/topic/${id}" title="${esc(DATA.CLASSES[x.c].label)} · score ${x.s}">${esc(T[id].name)}<span>${x.s}</span></a>`).join('')}</div>` : '';
    return `<article class="rcard" data-rid="${r.id}">
      <div class="rcard-head">
        <span class="type-pill type-${r.type}">${icon(r.type)}${esc(typeLabel(r))}</span>
        ${opts.match != null ? `<span class="match" title="How well this resource matches your search">${opts.match}% match</span>` : ''}
      </div>
      <h3 class="rtitle"><button class="linklike" data-action="open" data-rid="${r.id}">${highlight(r.title, terms)}</button></h3>
      ${meta.length ? `<p class="rmeta">${meta.map(m => highlight(m, terms)).join(' <span aria-hidden="true">·</span> ')}</p>` : ''}
      <p class="rsummary">${highlight(r.summary, terms)}</p>
      ${rel && !opts.showTopics ? `<div class="relrow">${badge(rel.c)}${scoreMeter(rel.s)}${opts.topic ? '' : `<span class="rel-topic">for <a href="#/topic/${tid}">${esc(T[tid].name)}</a></span>`}</div>
      <p class="why"><span>Connection</span>${esc(rel.why)}</p>` : ''}
      ${topicChips}
      <div class="rcard-actions">
        <button class="btn-icon ${saved ? 'on' : ''}" data-action="bookmark" data-rid="${r.id}" aria-pressed="${saved}" title="${saved ? 'Remove bookmark' : 'Bookmark'}">${icon('bookmark')}<span>${saved ? 'Saved' : 'Save'}</span></button>
        <button class="btn-icon ${inCols ? 'on' : ''}" data-action="collect" data-rid="${r.id}" title="Add to a study collection">${icon('folder')}<span>${inCols ? `In ${inCols}` : 'Collect'}</span></button>
        <a class="btn-icon src" href="${esc(r.url)}" target="_blank" rel="noopener" data-action="visit" data-rid="${r.id}">${icon('external')}<span>${r.type === 'scripture' ? 'Read passage' : 'Open source'}</span></a>
      </div>
    </article>`;
  }
  const skeletons = (n = 4) => `<div class="results list" aria-busy="true">${Array.from({ length: n }, () => `<div class="rcard skeleton"><span></span><span></span><span></span><span></span></div>`).join('')}</div>`;
  const viewToggle = () => { const v = Store.get().view; return `<div class="seg" role="group" aria-label="Layout">
      <button data-action="view" data-view="list" aria-pressed="${v === 'list'}" title="List view">${icon('list')}<span class="sr">List</span></button>
      <button data-action="view" data-view="grid" aria-pressed="${v === 'grid'}" title="Grid view">${icon('grid')}<span class="sr">Grid</span></button></div>`; };
  const empty = (title, body, extra = '') => `<div class="empty"><div class="empty-mark">${icon('sparkle')}</div><h3>${esc(title)}</h3><p>${body}</p>${extra}</div>`;

  /* ---------- Search box (shared) ---------- */
  function searchBox(id, { big = false, value = '', placeholder } = {}) {
    return `<form class="searchbox ${big ? 'big' : ''}" role="search" data-search-form>
      <label for="${id}" class="sr">Search topics, scriptures, talks and concepts</label>
      ${icon('search')}
      <input id="${id}" type="search" autocomplete="off" spellcheck="false" value="${esc(value)}"
        placeholder="${esc(placeholder || 'Search a principle, feeling, or question — e.g. “second chances”')}"
        aria-autocomplete="list" aria-controls="${id}-sug" aria-expanded="false" data-search-input>
      ${big ? '<kbd class="hint" aria-hidden="true">/</kbd>' : ''}
      <button type="submit" class="btn btn-primary">${big ? 'Explore' : '<span class="sr">Search</span>' + icon('arrow')}</button>
      <ul class="suggest" id="${id}-sug" role="listbox" hidden></ul>
    </form>`;
  }

  /* =================== PAGES =================== */
  function renderHome() {
    const st = Store.get();
    const recentTopics = st.recentTopics.map(id => T[id]).filter(Boolean);
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const hasLetter = new Set(DATA.TOPICS.map(t => t.name.replace(/^The /, '')[0].toUpperCase()));
    const conn = [['faith', 'repentance'], ['repentance', 'forgiveness'], ['forgiveness', 'atonement'], ['charity', 'family']]
      .map(([a, b]) => DATA.EDGES.find(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)));
    const total = DATA.RESOURCES.length;
    main().innerHTML = `
    <section class="hero">
      <div class="hero-inner">
        <p class="eyebrow">${icon('sparkle')} Concept-based gospel study</p>
        <h1>Discover the Gospel, <em>One Connection at a Time.</em></h1>
        <p class="lede">LDS Topic Explorer finds scriptures, General Conference talks, and Church publications by what they <strong>mean</strong>—not only the words they use. Search a principle, a feeling, or a question, and discover passages that teach it even when they never name it.</p>
        ${searchBox('hero-q', { big: true })}
        <div class="try"><span>Try:</span>${['second chances', 'feeling alone', 'trusting God', 'letting go of a grudge', 'eternal families', 'Alma 32'].map(q => `<a href="#/search?q=${encodeURIComponent(q)}" class="chip">${esc(q)}</a>`).join('')}</div>
        <dl class="hero-stats">
          <div><dt>${total}</dt><dd>curated resources</dd></div>
          <div><dt>${COMPLETE.length}</dt><dd>full study topics</dd></div>
          <div><dt>${DATA.TOPICS.length - COMPLETE.length}</dt><dd>mapped concepts</dd></div>
          <div><dt>4</dt><dd>relevance levels</dd></div>
        </dl>
      </div>
    </section>

    <section class="section how">
      <div class="section-head"><h2>Meaning, not just matching</h2><p>Every resource is classified by <em>how</em> it relates to a topic—so you can study what a passage teaches, not only what it says.</p></div>
      <div class="how-grid">
        ${CLASS_ORDER.map(c => `<div class="how-card">${badge(c)}<p>${esc(DATA.CLASSES[c].desc)}</p></div>`).join('')}
      </div>
      <p class="fine">${icon('info')} Example: the parable of the prodigal son never uses the word “repent,” yet it is one of the Savior’s most powerful teachings on returning to God—so it is classified <strong>Alludes To</strong> with a high relevance score.</p>
    </section>

    <section class="section">
      <div class="section-head row"><div><h2>Featured topics</h2><p>Fully developed study pages with scriptures, conference talks, and official resources.</p></div><a class="more" href="#/topics">All topics ${icon('arrow')}</a></div>
      <div class="topic-grid">${COMPLETE.map(topicCard).join('')}</div>
    </section>

    <section class="section split">
      <div>
        <div class="section-head"><h2>A–Z topic index</h2><p>Jump to any principle alphabetically.</p></div>
        <nav class="az" aria-label="Alphabetical topic index">${letters.map(l => hasLetter.has(l)
          ? `<a href="#/topics?letter=${l}">${l}</a>` : `<span aria-disabled="true">${l}</span>`).join('')}</nav>
      </div>
      <div>
        <div class="section-head"><h2>Recently viewed</h2><p>Pick up where you left off.</p></div>
        ${recentTopics.length ? `<div class="chips">${recentTopics.map(t => `<a class="chip chip-lg" href="#/topic/${t.id}">${icon('clock')}${esc(t.name)}</a>`).join('')}</div>`
          : `<p class="muted small">Topics you open will appear here.</p>`}
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h2>Browse by category</h2></div>
      <div class="cat-grid">${DATA.CATEGORIES.map(c => {
        const ts = DATA.TOPICS.filter(t => t.category === c.id);
        return `<a class="cat-card" href="#/topics?cat=${c.id}"><span class="cat-ic">${icon(c.icon)}</span><h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p>
        <span class="cat-list">${ts.map(t => esc(t.name)).join(' · ')}</span></a>`;
      }).join('')}</div>
    </section>

    <section class="section">
      <div class="section-head row"><div><h2>Discover connections</h2><p>Gospel principles rarely stand alone. Follow the threads between them.</p></div><a class="more" href="#/map">Open relationship map ${icon('arrow')}</a></div>
      <div class="conn-grid">${conn.filter(Boolean).map(([a, b, why]) => `<div class="conn">
        <div class="conn-pair"><a href="#/topic/${a}">${esc(T[a].name)}</a><span class="conn-line" aria-hidden="true"></span><a href="#/topic/${b}">${esc(T[b].name)}</a></div>
        <p>${esc(why)}</p></div>`).join('')}</div>
    </section>

    <section class="section">
      <div class="section-head row"><div><h2>Your study collections</h2><p>Saved resources and notes, stored privately in this browser.</p></div><a class="more" href="#/study">My Study ${icon('arrow')}</a></div>
      ${studySummary()}
    </section>`;
  }

  function topicCard(t) {
    const rs = topicResources(t.id);
    const counts = TYPE_ORDER.map(ty => [ty, rs.filter(r => r.type === ty).length]);
    return `<a class="topic-card" href="#/topic/${t.id}">
      <span class="tc-cat">${esc(DATA.CATEGORIES.find(c => c.id === t.category).name)}</span>
      <h3>${esc(t.name)}</h3>
      <p>${esc(t.tagline)}</p>
      <span class="tc-foot"><strong>${rs.length}</strong> resources
        <span class="tc-mini">${counts.filter(c => c[1]).map(([ty, n]) => `<span title="${esc(DATA.TYPES[ty].label)}">${icon(ty)}${n}</span>`).join('')}</span></span>
    </a>`;
  }

  function studySummary() {
    const st = Store.get();
    const nb = Object.keys(st.bookmarks).length;
    if (!st.collections.length && !nb) return `<div class="empty compact"><p>You haven’t saved anything yet. Use ${icon('bookmark')} <strong>Save</strong> on any resource, or create a collection to group passages and talks for a lesson, talk, or personal study.</p>
      <button class="btn btn-ghost" data-action="new-collection">${icon('plus')} New collection</button></div>`;
    return `<div class="col-grid">
      <a class="col-card bookmarks" href="#/study?tab=bookmarks"><span>${icon('bookmark')}</span><h3>Bookmarks</h3><p>${plural(nb, 'saved resource')}</p></a>
      ${st.collections.slice(0, 5).map(c => `<a class="col-card" href="#/study?c=${c.id}"><span>${icon('folder')}</span><h3>${esc(c.name)}</h3><p>${plural(c.items.length, 'item')}${c.desc ? ' · ' + esc(c.desc) : ''}</p></a>`).join('')}
      <button class="col-card new" data-action="new-collection"><span>${icon('plus')}</span><h3>New collection</h3><p>Group resources for a lesson or study</p></button>
    </div>`;
  }

  /* ---------- Topics index ---------- */
  function renderTopics(params) {
    const letter = params.get('letter'), cat = params.get('cat');
    let list = DATA.TOPICS.slice().sort((a, b) => a.name.replace(/^The /, '').localeCompare(b.name.replace(/^The /, '')));
    if (cat) list = list.filter(t => t.category === cat);
    const groups = {};
    list.forEach(t => { const l = t.name.replace(/^The /, '')[0].toUpperCase(); (groups[l] = groups[l] || []).push(t); });
    const catObj = DATA.CATEGORIES.find(c => c.id === cat);
    main().innerHTML = `<div class="page">
      ${breadcrumbs([['Home', '#/'], ['Topics', '#/topics'], ...(catObj ? [[catObj.name]] : [])].slice(0, catObj ? 3 : 2))}
      <header class="page-head"><h1>${catObj ? esc(catObj.name) : 'Topic Index'}</h1><p>${catObj ? esc(catObj.desc) : 'All gospel principles in the explorer. Topics marked <strong>Planned</strong> have concept descriptions and map connections; their full study pages are in development.'}</p></header>
      <div class="chips cat-filter" role="group" aria-label="Filter by category">
        <a class="chip ${!cat ? 'active' : ''}" href="#/topics">All categories</a>
        ${DATA.CATEGORIES.map(c => `<a class="chip ${cat === c.id ? 'active' : ''}" href="#/topics?cat=${c.id}">${esc(c.name)}</a>`).join('')}
      </div>
      <nav class="az sticky-az" aria-label="Jump to letter">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => groups[l] ? `<a href="#/topics?${cat ? 'cat=' + cat + '&' : ''}letter=${l}" data-letter="${l}">${l}</a>` : `<span aria-disabled="true">${l}</span>`).join('')}</nav>
      <div class="index-list">${Object.keys(groups).sort().map(l => `<section class="index-group" id="letter-${l}"><h2>${l}</h2><ul>${groups[l].map(t => `<li>
        ${t.complete ? `<a href="#/topic/${t.id}" class="idx-topic"><strong>${esc(t.name)}</strong><span>${topicResources(t.id).length} resources</span></a>`
          : `<button class="idx-topic planned" data-action="concept" data-topic="${t.id}"><strong>${esc(t.name)}</strong><span class="tag">Planned</span></button>`}
        <p>${esc(t.complete ? t.tagline : t.intro.split('. ')[0] + '.')}</p></li>`).join('')}</ul></section>`).join('')}</div>
    </div>`;
    if (letter) { const el = $('#letter-' + letter); if (el) { el.scrollIntoView({ block: 'start' }); el.classList.add('flash'); } }
  }

  /* ---------- Topic study page ---------- */
  let tState = {};
  function renderTopic(id) {
    const t = T[id];
    if (!t) return renderNotFound();
    if (!t.complete) { renderTopics(new URLSearchParams()); return openConcept(id); }
    Store.visitTopic(id);
    if (tState.id !== id) tState = { id, q: '', type: 'all', classes: new Set(CLASS_ORDER), sort: 'relevance' };
    const rs = topicResources(id);
    const counts = Object.fromEntries(TYPE_ORDER.map(ty => [ty, rs.filter(r => r.type === ty).length]));
    const cat = DATA.CATEGORIES.find(c => c.id === t.category);
    main().innerHTML = `<div class="page">
      ${breadcrumbs([['Home', '#/'], ['Topics', '#/topics'], [cat.name, '#/topics?cat=' + cat.id], [t.name]])}
      <header class="topic-head">
        <div>
          <p class="eyebrow">${esc(cat.name)}</p>
          <h1>${esc(t.name)}</h1>
          <p class="tagline">${esc(t.tagline)}</p>
          <p class="intro">${esc(t.intro)}</p>
        </div>
        <aside class="topic-aside">
          <div class="stat-big"><strong>${rs.length}</strong><span>related resources</span></div>
          <ul class="stat-list">${TYPE_ORDER.map(ty => `<li>${icon(ty)}<span>${DATA.TYPES[ty].label}</span><b>${counts[ty]}</b></li>`).join('')}</ul>
          <ul class="stat-list cls">${CLASS_ORDER.map(c => `<li><span class="dot dot-${c}"></span><span>${DATA.CLASSES[c].label}</span><b>${rs.filter(r => r.topics[id].c === c).length}</b></li>`).join('')}</ul>
        </aside>
      </header>
      <section class="principles">
        <div><h2 class="h-sm">Related principles</h2><div class="chips">${t.principles.map(p => `<a class="chip" href="#/search?q=${encodeURIComponent(p)}">${esc(p)}</a>`).join('')}</div></div>
        <div><h2 class="h-sm">Related topics</h2><div class="chips">${t.related.map(r => T[r] ? (T[r].complete
          ? `<a class="chip chip-topic" href="#/topic/${r}">${esc(T[r].name)}</a>`
          : `<button class="chip chip-planned" data-action="concept" data-topic="${r}">${esc(T[r].name)}<span class="tag">Planned</span></button>`) : '').join('')}</div></div>
      </section>

      <section class="toolbar" aria-label="Filter resources">
        <div class="tabs" role="tablist" aria-label="Resource type">
          ${[['all', 'All Resources', rs.length], ...TYPE_ORDER.map(ty => [ty, DATA.TYPES[ty].label, counts[ty]])].map(([k, l, n]) =>
            `<button role="tab" class="tab" data-action="ttype" data-type="${k}" aria-selected="${tState.type === k}">${esc(l)} <span>${n}</span></button>`).join('')}
        </div>
        <div class="toolbar-row">
          <div class="field grow"><label for="tq" class="sr">Search within ${esc(t.name)}</label>${icon('search')}<input id="tq" type="search" placeholder="Search within ${esc(t.name)}…" value="${esc(tState.q)}"></div>
          <div class="field"><label for="tsort">Sort</label><select id="tsort">
            <option value="relevance">Relevance score</option><option value="class">Classification</option><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="canon">Canonical order</option><option value="title">Title A–Z</option></select></div>
          ${viewToggle()}
        </div>
        <div class="toolbar-row relfilters" role="group" aria-label="Relevance classification">
          <span class="lbl">Relevance:</span>
          ${CLASS_ORDER.map(c => `<label class="relcheck rel-${c}"><input type="checkbox" value="${c}" ${tState.classes.has(c) ? 'checked' : ''}><span>${esc(DATA.CLASSES[c].label)}</span></label>`).join('')}
          <span class="score-note" title="Scores reflect curated search relevance only.">${icon('info')} Scores show search relevance, not doctrinal authority</span>
        </div>
      </section>
      <p class="count" id="tcount" aria-live="polite"></p>
      <div id="tresults">${skeletons()}</div>
    </div>`;
    $('#tsort').value = tState.sort;
    $('#tq').addEventListener('input', e => { tState.q = e.target.value; drawTopicResults(); });
    $('#tsort').addEventListener('change', e => { tState.sort = e.target.value; drawTopicResults(); });
    $$('.relfilters input').forEach(cb => cb.addEventListener('change', () => {
      cb.checked ? tState.classes.add(cb.value) : tState.classes.delete(cb.value); drawTopicResults();
    }));
    setTimeout(drawTopicResults, 160);
  }
  function drawTopicResults() {
    const box = $('#tresults'); if (!box) return;
    const id = tState.id;
    let rs = topicResources(id);
    if (tState.type !== 'all') rs = rs.filter(r => r.type === tState.type);
    rs = rs.filter(r => tState.classes.has(r.topics[id].c));
    rs = SearchEngine.filterText(rs, tState.q);
    const s = tState.sort;
    const time = r => r.date ? +r.date.replace('-', '') : 0;
    rs.sort((a, b) => {
      if (s === 'class') return DATA.CLASSES[b.topics[id].c].rank - DATA.CLASSES[a.topics[id].c].rank || b.topics[id].s - a.topics[id].s;
      if (s === 'newest') return time(b) - time(a) || b.topics[id].s - a.topics[id].s;
      if (s === 'oldest') return (time(a) || 1e9) - (time(b) || 1e9);
      if (s === 'title') return a.title.localeCompare(b.title);
      if (s === 'canon') return (a.type === 'scripture' ? 0 : 1) - (b.type === 'scripture' ? 0 : 1) || (a.type === 'scripture' && b.type === 'scripture' ? canonCmp(a, b) : TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type));
      return b.topics[id].s - a.topics[id].s;
    });
    const terms = tState.q ? [...SearchEngine.expand(tState.q).terms.keys()] : null;
    $('#tcount').textContent = `Showing ${plural(rs.length, 'resource')}${tState.q ? ` matching “${tState.q}”` : ''}`;
    box.innerHTML = rs.length ? `<div class="results ${Store.get().view}">${rs.map(r => card(r, { topic: id, terms })).join('')}</div>`
      : empty('No resources match these filters', 'Try clearing the search, selecting more relevance levels, or switching to <strong>All Resources</strong>.',
        `<button class="btn btn-ghost" data-action="treset">Reset filters</button>`);
  }

  /* ---------- Search page ---------- */
  let sState = { type: 'all', sort: 'best' };
  function renderSearch(params) {
    const q = params.get('q') || '';
    main().innerHTML = `<div class="page">
      ${breadcrumbs([['Home', '#/'], ['Search']])}
      <header class="page-head"><h1>Search</h1></header>
      ${searchBox('page-q', { value: q })}
      <div class="proto-note">${icon('info')}<p><strong>Prototype concept search.</strong> Results come from curated keywords, synonyms, topic relationships, and weighted scoring in your browser. A future version will use AI-powered semantic search over embeddings—see <a href="#/about">About</a>.</p></div>
      <div id="sresults">${q ? skeletons(3) : ''}</div>
    </div>`;
    if (!q) { $('#sresults').innerHTML = searchLanding(); return; }
    Store.addSearch(q);
    setTimeout(() => drawSearch(q), 140);
  }
  function searchLanding() {
    const rec = Store.get().recentSearches;
    return `<div class="empty"><h3>What would you like to study?</h3><p>Search by principle, scripture reference, speaker, talk title, or a life situation.</p>
      <div class="chips center">${['second chances', 'feeling alone', 'mercy and justice', 'teaching children', 'Holland', 'D&C 19:16', 'strength in weakness'].map(x => `<a class="chip" href="#/search?q=${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}</div>
      ${rec.length ? `<p class="small muted" style="margin-top:1.2rem">Recent searches: ${rec.map(x => `<a href="#/search?q=${encodeURIComponent(x)}">${esc(x)}</a>`).join(', ')}</p>` : ''}</div>`;
  }
  function drawSearch(q) {
    const box = $('#sresults'); if (!box) return;
    const res = SearchEngine.search(q);
    const all = res.resources;
    const counts = Object.fromEntries(TYPE_ORDER.map(ty => [ty, all.filter(x => x.r.type === ty).length]));
    let list = sState.type === 'all' ? all : all.filter(x => x.r.type === sState.type);
    if (sState.sort === 'newest') list = list.slice().sort((a, b) => (b.r.date || '').localeCompare(a.r.date || ''));
    const boostTopics = Object.entries(res.ex.boost).filter(([id, w]) => w >= 0.5 && T[id]).sort((a, b) => b[1] - a[1]).map(([id]) => T[id].name);
    const exp = (res.concepts.length || boostTopics.length) ? `<div class="expansion">${icon('sparkle')}<p>Searching by meaning${res.concepts.length ? ` — recognized concept${res.concepts.length > 1 ? 's' : ''}: ${res.concepts.map(c => `<strong>${esc(c)}</strong>`).join(', ')}` : ''}${boostTopics.length ? `. Including related topics: ${boostTopics.map(n => `<em>${esc(n)}</em>`).join(', ')}` : ''}.</p></div>` : '';
    if (!all.length && !res.topics.length) {
      const sugg = SearchEngine.suggest(q.slice(0, 3));
      box.innerHTML = empty(`No results for “${q}”`, `The prototype index covers ${COMPLETE.length} topics and ${DATA.RESOURCES.length} resources. Try a broader word, a gospel principle, a speaker’s last name, or a scripture reference such as “Alma 7”.`,
        `<div class="chips center">${(sugg.length ? sugg.map(s => s.value) : ['faith', 'forgiveness', 'grace', 'family', 'second chances']).slice(0, 6).map(x => `<a class="chip" href="#/search?q=${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}</div>`);
      return;
    }
    box.innerHTML = `${exp}
      ${res.topics.length ? `<section class="topic-hits"><h2 class="h-sm">Topics</h2><div class="chips">${res.topics.map(t => t.complete
        ? `<a class="chip chip-topic chip-lg" href="#/topic/${t.id}">${esc(t.name)} <span class="muted">${topicResources(t.id).length}</span></a>`
        : `<button class="chip chip-planned chip-lg" data-action="concept" data-topic="${t.id}">${esc(t.name)}<span class="tag">Planned</span></button>`).join('')}</div></section>` : ''}
      <div class="toolbar"><div class="tabs" role="tablist" aria-label="Filter by type">
        ${[['all', 'All Resources', all.length], ...TYPE_ORDER.map(ty => [ty, DATA.TYPES[ty].label, counts[ty]])].map(([k, l, n]) =>
          `<button role="tab" class="tab" data-action="stype" data-type="${k}" aria-selected="${sState.type === k}" ${n ? '' : 'disabled'}>${esc(l)} <span>${n}</span></button>`).join('')}
      </div>
      <div class="toolbar-row"><p class="count" aria-live="polite">${plural(list.length, 'result')} for “<strong>${esc(q)}</strong>”</p>
        <div class="field"><label for="ssort">Sort</label><select id="ssort"><option value="best">Best match</option><option value="newest">Newest first</option></select></div>${viewToggle()}</div></div>
      ${list.length ? `<div class="results ${Store.get().view}">${list.map(x => card(x.r, { terms: res.terms, match: x.match })).join('')}</div>`
        : empty('No resources of this type', 'Choose another resource type above.')}`;
    $('#ssort').value = sState.sort;
    $('#ssort').addEventListener('change', e => { sState.sort = e.target.value; drawSearch(q); });
  }

  /* ---------- Scripture Explorer ---------- */
  let scState = { vol: 'all', topic: 'all', q: '' };
  function renderScriptures() {
    const all = DATA.RESOURCES.filter(r => r.type === 'scripture');
    main().innerHTML = `<div class="page">
      ${breadcrumbs([['Home', '#/'], ['Scripture Explorer']])}
      <header class="page-head"><h1>Scripture Explorer</h1><p>Browse ${all.length} curated passages across the standard works. Select any passage to see every gospel topic it connects to, and why.</p></header>
      <div class="toolbar">
        <div class="tabs" role="tablist" aria-label="Volume">
          ${[['all', 'All Volumes', all.length], ...Object.entries(DATA.VOLUMES).map(([k, v]) => [k, v.label, all.filter(r => r.volume === k).length])].map(([k, l, n]) =>
            `<button role="tab" class="tab" data-action="scvol" data-vol="${k}" aria-selected="${scState.vol === k}">${esc(l)} <span>${n}</span></button>`).join('')}
        </div>
        <div class="toolbar-row">
          <div class="field grow">${icon('search')}<label for="scq" class="sr">Filter passages</label><input id="scq" type="search" placeholder="Filter by reference or idea — e.g. “Mosiah”, “seed”, “burdens”" value="${esc(scState.q)}"></div>
          <div class="field"><label for="sctopic">Topic</label><select id="sctopic"><option value="all">All topics</option>${COMPLETE.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></div>
          ${viewToggle()}
        </div>
      </div>
      <p class="count" id="sccount" aria-live="polite"></p>
      <div id="scresults"></div>
    </div>`;
    $('#sctopic').value = scState.topic;
    $('#scq').addEventListener('input', e => { scState.q = e.target.value; drawScriptures(); });
    $('#sctopic').addEventListener('change', e => { scState.topic = e.target.value; drawScriptures(); });
    drawScriptures();
  }
  function drawScriptures() {
    let rs = DATA.RESOURCES.filter(r => r.type === 'scripture');
    if (scState.vol !== 'all') rs = rs.filter(r => r.volume === scState.vol);
    if (scState.topic !== 'all') rs = rs.filter(r => r.topics[scState.topic]);
    rs = SearchEngine.filterText(rs, scState.q).sort(canonCmp);
    const terms = scState.q ? [...SearchEngine.expand(scState.q).terms.keys()] : null;
    $('#sccount').textContent = `${plural(rs.length, 'passage')}${scState.vol !== 'all' ? ' in ' + DATA.VOLUMES[scState.vol].label : ''}${scState.topic !== 'all' ? ' connected to ' + T[scState.topic].name : ''}`;
    $('#scresults').innerHTML = rs.length ? `<div class="results ${Store.get().view}">${rs.map(r => card(r, { showTopics: true, terms })).join('')}</div>`
      : empty('No passages found', 'Try another volume, topic, or filter term.', `<button class="btn btn-ghost" data-action="screset">Reset filters</button>`);
  }

  /* ---------- Conference Explorer ---------- */
  let gcState = { speaker: 'all', year: 'all', topic: 'all', cls: 'all', q: '', sort: 'newest' };
  function renderConference() {
    const talks = DATA.RESOURCES.filter(r => r.type === 'conference');
    const speakers = [...new Set(talks.map(r => r.author))].sort((a, b) => a.split(' ').pop().localeCompare(b.split(' ').pop()));
    const years = [...new Set(talks.map(r => r.date.slice(0, 4)))].sort().reverse();
    main().innerHTML = `<div class="page">
      ${breadcrumbs([['Home', '#/'], ['General Conference']])}
      <header class="page-head"><h1>General Conference Explorer</h1><p>${talks.length} talks from ${speakers.length} speakers, spanning ${years[years.length - 1]}–${years[0]}, classified by how they relate to each gospel topic.</p></header>
      <div class="toolbar">
        <div class="toolbar-row wrap">
          <div class="field grow">${icon('search')}<label for="gcq" class="sr">Filter talks</label><input id="gcq" type="search" placeholder="Filter by title, idea, or phrase…" value="${esc(gcState.q)}"></div>
          <div class="field"><label for="gcspeaker">Speaker</label><select id="gcspeaker"><option value="all">All speakers</option>${speakers.map(s => `<option>${esc(s)}</option>`).join('')}</select></div>
          <div class="field"><label for="gcyear">Year</label><select id="gcyear"><option value="all">All years</option>${years.map(y => `<option>${y}</option>`).join('')}</select></div>
          <div class="field"><label for="gctopic">Topic</label><select id="gctopic"><option value="all">All topics</option>${COMPLETE.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></div>
          <div class="field"><label for="gccls">Relevance</label><select id="gccls"><option value="all">Any relevance</option>${CLASS_ORDER.map(c => `<option value="${c}">${esc(DATA.CLASSES[c].label)}</option>`).join('')}</select></div>
          <div class="field"><label for="gcsort">Sort</label><select id="gcsort"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="speaker">Speaker</option></select></div>
          ${viewToggle()}
        </div>
      </div>
      <p class="count" id="gccount" aria-live="polite"></p>
      <div id="gcresults"></div>
    </div>`;
    const bind = (id, key) => { const el = $('#' + id); el.value = gcState[key]; el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', e => { gcState[key] = e.target.value; drawConference(); }); };
    bind('gcq', 'q'); bind('gcspeaker', 'speaker'); bind('gcyear', 'year'); bind('gctopic', 'topic'); bind('gccls', 'cls'); bind('gcsort', 'sort');
    drawConference();
  }
  function drawConference() {
    let rs = DATA.RESOURCES.filter(r => r.type === 'conference');
    const g = gcState;
    if (g.speaker !== 'all') rs = rs.filter(r => r.author === g.speaker);
    if (g.year !== 'all') rs = rs.filter(r => r.date.startsWith(g.year));
    if (g.topic !== 'all') rs = rs.filter(r => r.topics[g.topic] && (g.cls === 'all' || r.topics[g.topic].c === g.cls));
    else if (g.cls !== 'all') rs = rs.filter(r => Object.values(r.topics).some(x => x.c === g.cls));
    rs = SearchEngine.filterText(rs, g.q);
    rs.sort((a, b) => g.sort === 'oldest' ? a.date.localeCompare(b.date) : g.sort === 'speaker' ? a.author.split(' ').pop().localeCompare(b.author.split(' ').pop()) || b.date.localeCompare(a.date) : b.date.localeCompare(a.date));
    const terms = g.q ? [...SearchEngine.expand(g.q).terms.keys()] : null;
    $('#gccount').textContent = `${plural(rs.length, 'talk')} found`;
    $('#gcresults').innerHTML = rs.length ? `<div class="results ${Store.get().view}">${rs.map(r => card(r, { showTopics: true, terms })).join('')}</div>`
      : empty('No talks match these filters', 'Try a different speaker, year, or relevance level.', `<button class="btn btn-ghost" data-action="gcreset">Reset filters</button>`);
  }

  /* ---------- Relationship Map ---------- */
  const POS = {
    faith: [330, 230], repentance: [500, 160], forgiveness: [670, 230], atonement: [500, 350], charity: [330, 470], family: [670, 470],
    hope: [175, 140], humility: [380, 60], baptism: [620, 60], 'holy-ghost': [800, 70], obedience: [110, 250], prayer: [185, 345],
    gratitude: [60, 120], revelation: [60, 440], 'scripture-study': [120, 580], service: [300, 610], ministering: [175, 500],
    grace: [430, 600], 'plan-of-salvation': [580, 620], temples: [760, 610], covenants: [900, 540], sacrament: [930, 420],
    resurrection: [830, 390], redemption: [740, 340], mercy: [860, 250], justice: [950, 300], peace: [930, 140]
  };
  let mapSel = null;
  function renderMap(params) {
    const focus = params.get('focus');
    main().innerHTML = `<div class="page">
      ${breadcrumbs([['Home', '#/'], ['Topic Relationship Map']])}
      <header class="page-head"><h1>Topic Relationship Map</h1><p>See how gospel principles connect. Select a node to highlight its connections; open full study pages for completed topics. Use Tab and Enter to explore with the keyboard.</p></header>
      <div class="map-wrap">
        <div class="map-canvas">
          <svg id="map" viewBox="0 0 1000 670" role="img" aria-labelledby="mapTitle">
            <title id="mapTitle">Network of gospel topics and their connections</title>
            <g class="edges">${DATA.EDGES.map(([a, b], i) => POS[a] && POS[b] ? `<line data-e="${i}" data-a="${a}" data-b="${b}" x1="${POS[a][0]}" y1="${POS[a][1]}" x2="${POS[b][0]}" y2="${POS[b][1]}"/>` : '').join('')}</g>
            <g class="nodes">${DATA.TOPICS.filter(t => POS[t.id]).map(t => {
              const [x, y] = POS[t.id]; const r = t.complete ? 46 : 27;
              const words = t.name.replace('The Atonement of Jesus Christ', 'The Atonement').replace('Charity and Love', 'Charity & Love').replace('Marriage and Family', 'Marriage & Family').split(' ');
              const lines = []; words.forEach(w => { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length <= (t.complete ? 11 : 10)) lines[lines.length - 1] = l + ' ' + w; else lines.push(w); });
              return `<g class="node ${t.complete ? 'complete' : 'planned'}" data-node="${t.id}" tabindex="0" role="button" aria-label="${esc(t.name)}${t.complete ? ', study page available' : ', planned topic'}" transform="translate(${x} ${y})">
                <circle r="${r}"/>${lines.map((l, i) => `<text y="${(i - (lines.length - 1) / 2) * (t.complete ? 15 : 12) + 4}">${esc(l)}</text>`).join('')}</g>`;
            }).join('')}</g>
          </svg>
          <div class="map-legend"><span><i class="lg complete"></i>Full study page</span><span><i class="lg planned"></i>Planned topic</span></div>
        </div>
        <aside class="map-panel" id="mapPanel" aria-live="polite"></aside>
      </div>
    </div>`;
    const svg = $('#map');
    $$('.node', svg).forEach(n => {
      const id = n.dataset.node;
      n.addEventListener('click', () => selectNode(id));
      n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectNode(id, true); } });
      n.addEventListener('mouseenter', () => hoverNode(id));
      n.addEventListener('mouseleave', () => hoverNode(mapSel));
      n.addEventListener('focus', () => hoverNode(id));
    });
    selectNode(focus && T[focus] ? focus : null);
  }
  function hoverNode(id) {
    const svg = $('#map'); if (!svg) return;
    const nb = new Set(id ? [id] : []);
    $$('line', svg).forEach(l => {
      const on = id && (l.dataset.a === id || l.dataset.b === id);
      l.classList.toggle('hl', !!on);
      if (on) { nb.add(l.dataset.a); nb.add(l.dataset.b); }
    });
    $$('.node', svg).forEach(n => { n.classList.toggle('dim', !!id && !nb.has(n.dataset.node)); n.classList.toggle('sel', n.dataset.node === id); });
  }
  function selectNode(id, viaKey) {
    const panel = $('#mapPanel'); if (!panel) return;
    if (id && mapSel === id && T[id].complete && !viaKey) { location.hash = '#/topic/' + id; return; }
    if (id && viaKey && T[id].complete && mapSel === id) { location.hash = '#/topic/' + id; return; }
    mapSel = id; hoverNode(id);
    if (!id) {
      panel.innerHTML = `<h2>Explore the connections</h2><p>Each line represents a relationship taught in the scriptures or by Church leaders. Click a node to see its connections. Click a highlighted completed topic again—or use the button—to open its study page.</p>
        <h3 class="h-sm">Completed study pages</h3><div class="chips">${COMPLETE.map(t => `<button class="chip chip-topic" data-action="mapsel" data-topic="${t.id}">${esc(t.name)}</button>`).join('')}</div>`;
      return;
    }
    const t = T[id];
    const links = DATA.EDGES.filter(e => e[0] === id || e[1] === id).map(e => [e[0] === id ? e[1] : e[0], e[2]]);
    panel.innerHTML = `<p class="eyebrow">${esc(DATA.CATEGORIES.find(c => c.id === t.category).name)}</p>
      <h2>${esc(t.name)}</h2>
      ${t.complete ? `<p>${esc(t.intro)}</p><a class="btn btn-primary" href="#/topic/${id}">Open study page · ${topicResources(id).length} resources ${icon('arrow')}</a>`
        : `<p>${esc(t.intro)}</p><p class="planned-note">${icon('clock')} A full study page for <strong>${esc(t.name)}</strong> is planned. Meanwhile, explore it through search or its connected topics.</p>
           <a class="btn btn-ghost" href="#/search?q=${encodeURIComponent(t.name)}">${icon('search')} Search “${esc(t.name)}”</a>`}
      <h3 class="h-sm">Connections (${links.length})</h3>
      <ul class="conn-list">${links.map(([o, why]) => `<li><button class="linklike" data-action="mapsel" data-topic="${o}">${esc(T[o].name)}</button>${T[o].complete ? '' : ' <span class="tag">Planned</span>'}<p>${esc(why)}</p></li>`).join('')}</ul>`;
  }

  /* ---------- Concept modal (planned topics) ---------- */
  function openConcept(id) {
    const t = T[id]; if (!t) return;
    const rel = (t.related || []).map(r => T[r]).filter(Boolean);
    openModal(`<p class="eyebrow">${esc(DATA.CATEGORIES.find(c => c.id === t.category).name)} · Planned topic</p>
      <h2 id="modal-title">${esc(t.name)}</h2>
      <p>${esc(t.intro)}</p>
      <p class="planned-note">${icon('clock')} The full study page for this concept is planned. Related resources are already reachable through concept search.</p>
      <h3 class="h-sm">Connected topics</h3>
      <div class="chips">${rel.map(r => r.complete ? `<a class="chip chip-topic" href="#/topic/${r.id}" data-close>${esc(r.name)}</a>` : `<button class="chip chip-planned" data-action="concept" data-topic="${r.id}">${esc(r.name)}</button>`).join('')}</div>
      <div class="modal-actions"><a class="btn btn-primary" href="#/search?q=${encodeURIComponent(t.name)}" data-close>${icon('search')} Search related resources</a><a class="btn btn-ghost" href="#/map?focus=${id}" data-close>${icon('map')} View on map</a></div>`);
  }

  /* ---------- Resource detail modal ---------- */
  function openResource(rid) {
    const r = RES[rid]; if (!r) return;
    Store.visitResource(rid);
    const bm = Store.get().bookmarks[rid];
    const cols = Store.collectionsWith(rid);
    openModal(`<span class="type-pill type-${r.type}">${icon(r.type)}${esc(typeLabel(r))}</span>
      <h2 id="modal-title" class="serif">${esc(r.title)}</h2>
      <p class="rmeta">${[r.author, r.type === 'conference' ? r.source : (r.source && r.type !== 'scripture' ? r.source : ''), r.type !== 'conference' ? fmtDate(r.date) : ''].filter(Boolean).map(esc).join(' · ')}</p>
      <p>${esc(r.summary)}</p>
      <a class="btn btn-primary" href="${esc(r.url)}" target="_blank" rel="noopener" data-action="visit" data-rid="${r.id}">${icon('external')} ${r.type === 'scripture' ? 'Read the full passage' : 'Read the original'} on ChurchofJesusChrist.org</a>
      <h3 class="h-sm">Connected gospel topics</h3>
      <ul class="assoc">${Object.entries(r.topics).sort((a, b) => b[1].s - a[1].s).map(([id, x]) => `<li>
        <div class="assoc-top"><a href="#/topic/${id}" data-close><strong>${esc(T[id].name)}</strong></a>${badge(x.c)}${scoreMeter(x.s)}</div><p>${esc(x.why)}</p></li>`).join('')}</ul>
      <div class="modal-study">
        <div class="modal-actions">
          <button class="btn ${bm ? 'btn-gold' : 'btn-ghost'}" data-action="bookmark" data-rid="${r.id}" data-refresh="modal">${icon('bookmark')} ${bm ? 'Bookmarked' : 'Bookmark'}</button>
          <button class="btn btn-ghost" data-action="collect" data-rid="${r.id}">${icon('folder')} ${cols.length ? `In ${plural(cols.length, 'collection')}` : 'Add to collection'}</button>
        </div>
        ${bm ? `<label class="note-label" for="mnote">${icon('note')} Personal study notes</label><textarea id="mnote" class="note" rows="4" placeholder="Impressions, cross-references, questions…">${esc(bm.note)}</textarea><p class="small muted">Notes save automatically to this browser.</p>`
          : `<p class="small muted">${icon('note')} Bookmark this resource to add personal study notes.</p>`}
      </div>
      <p class="fine">Summaries are original descriptions. Read the original publication for full context.</p>`);
    const n = $('#mnote'); if (n) n.addEventListener('input', debounce(() => Store.setBookmarkNote(rid, n.value), 300));
  }

  /* ---------- Collection picker ---------- */
  function openCollect(rid) {
    const r = RES[rid];
    const draw = () => {
      const cols = Store.get().collections;
      openModal(`<h2 id="modal-title">Add to collection</h2><p class="muted">${esc(r.title)}</p>
        ${cols.length ? `<ul class="pick">${cols.map(c => { const on = c.items.some(i => i.rid === rid); return `<li><label><input type="checkbox" data-cid="${c.id}" ${on ? 'checked' : ''}><span><strong>${esc(c.name)}</strong><small>${plural(c.items.length, 'item')}</small></span></label></li>`; }).join('')}</ul>` : '<p class="small muted">No collections yet—create your first one below.</p>'}
        <form class="newcol" id="newcol"><label for="ncname" class="sr">New collection name</label><input id="ncname" placeholder="New collection name, e.g. “Sacrament talk on grace”" maxlength="80" required><button class="btn btn-primary" type="submit">${icon('plus')} Create & add</button></form>
        <div class="modal-actions"><button class="btn btn-ghost" data-close>Done</button></div>`);
      $$('.pick input').forEach(cb => cb.addEventListener('change', () => {
        const added = Store.toggleInCollection(cb.dataset.cid, rid);
        toast(added ? 'Added to collection' : 'Removed from collection'); refreshCards(rid);
      }));
      $('#newcol').addEventListener('submit', e => {
        e.preventDefault(); const name = $('#ncname').value.trim(); if (!name) return;
        const c = Store.createCollection(name); Store.toggleInCollection(c.id, rid);
        toast(`Created “${c.name}”`); refreshCards(rid); draw();
      });
    };
    draw();
  }

  /* ---------- Modal infrastructure ---------- */
  let lastFocus = null;
  function openModal(html) {
    const m = $('#modal');
    if (m.hidden) lastFocus = document.activeElement;
    $('#modal-body').innerHTML = html;
    m.hidden = false; document.body.classList.add('modal-open');
    requestAnimationFrame(() => { m.classList.add('show'); ($('#modal-body h2') || $('#modal-close')).focus({ preventScroll: true }); });
  }
  function closeModal() {
    const m = $('#modal'); if (m.hidden) return;
    m.classList.remove('show'); document.body.classList.remove('modal-open');
    setTimeout(() => { m.hidden = true; $('#modal-body').innerHTML = ''; }, 160);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }

  /* ---------- My Study ---------- */
  function renderStudy(params) {
    const cid = params.get('c');
    if (cid) return renderCollection(cid);
    const tab = params.get('tab') || 'collections';
    const st = Store.get();
    const bms = Object.entries(st.bookmarks).sort((a, b) => b[1].added - a[1].added).filter(([id]) => RES[id]);
    main().innerHTML = `<div class="page">
      ${breadcrumbs([['Home', '#/'], ['My Study']])}
      <header class="page-head row"><div><h1>My Study</h1><p>Your bookmarks, collections, notes, and history—saved privately in this browser.</p></div>
        <button class="btn btn-primary" data-action="new-collection">${icon('plus')} New collection</button></header>
      <div class="tabs big" role="tablist">
        ${[['collections', 'Collections', st.collections.length], ['bookmarks', 'Bookmarks', bms.length], ['history', 'Recently Viewed', st.recentResources.length + st.recentTopics.length]].map(([k, l, n]) =>
          `<a role="tab" class="tab" href="#/study?tab=${k}" aria-selected="${tab === k}">${l} <span>${n}</span></a>`).join('')}
      </div>
      <div class="study-body">${tab === 'bookmarks' ? studyBookmarks(bms) : tab === 'history' ? studyHistory() : studyCollections()}</div>
    </div>`;
    $$('textarea[data-bnote]').forEach(t => t.addEventListener('input', debounce(() => { Store.setBookmarkNote(t.dataset.bnote, t.value); flashSaved(t); }, 300)));
  }
  function studyCollections() {
    const cols = Store.get().collections;
    if (!cols.length) return empty('No collections yet', 'Collections group scriptures, talks, and articles for a lesson, a talk, or a personal study theme. Create one here, or use “Collect” on any resource.',
      `<button class="btn btn-primary" data-action="new-collection">${icon('plus')} Create a collection</button>`);
    return `<div class="col-grid">${cols.map(c => `<a class="col-card" href="#/study?c=${c.id}"><span>${icon('folder')}</span><h3>${esc(c.name)}</h3>
      <p>${plural(c.items.length, 'item')} · created ${new Date(c.created).toLocaleDateString()}</p>${c.desc ? `<p class="small">${esc(c.desc)}</p>` : ''}</a>`).join('')}</div>`;
  }
  function studyBookmarks(bms) {
    if (!bms.length) return empty('No bookmarks yet', 'Select <strong>Save</strong> on any scripture, talk, or article to bookmark it here and add your own notes.', `<a class="btn btn-primary" href="#/topics">Browse topics</a>`);
    return `<div class="study-actions"><button class="btn btn-ghost" data-action="export-bm" data-fmt="txt">${icon('download')} Export as text</button><button class="btn btn-ghost" data-action="export-bm" data-fmt="json">${icon('download')} Export as JSON</button></div>
      <ul class="study-list">${bms.map(([id, b]) => studyItem(RES[id], b.note, `data-bnote="${id}"`, `<button class="btn-icon danger" data-action="unbookmark" data-rid="${id}">${icon('trash')}<span>Remove</span></button>`)).join('')}</ul>`;
  }
  function studyItem(r, note, attr, extraBtn) {
    return `<li class="study-item">
      <div class="si-head"><span class="type-pill type-${r.type}">${icon(r.type)}${esc(typeLabel(r))}</span></div>
      <h3><button class="linklike" data-action="open" data-rid="${r.id}">${esc(r.title)}</button></h3>
      ${r.author ? `<p class="rmeta">${esc(r.author)}${r.date ? ' · ' + fmtDate(r.date) : ''}</p>` : ''}
      <p class="rsummary">${esc(r.summary)}</p>
      <label class="note-label" for="n-${attr.replace(/\W/g, '')}">${icon('note')} My notes</label>
      <textarea id="n-${attr.replace(/\W/g, '')}" class="note" rows="3" ${attr} placeholder="Write your impressions, questions, and cross-references…">${esc(note || '')}</textarea>
      <div class="rcard-actions"><a class="btn-icon src" href="${esc(r.url)}" target="_blank" rel="noopener" data-action="visit" data-rid="${r.id}">${icon('external')}<span>Open source</span></a>
        <button class="btn-icon" data-action="collect" data-rid="${r.id}">${icon('folder')}<span>Collections</span></button>${extraBtn}<span class="saved-flag" aria-live="polite"></span></div>
    </li>`;
  }
  function studyHistory() {
    const st = Store.get();
    const rs = st.recentResources.map(id => RES[id]).filter(Boolean);
    const ts = st.recentTopics.map(id => T[id]).filter(Boolean);
    if (!rs.length && !ts.length) return empty('Nothing here yet', 'Topics and resources you open will be listed here for quick return.');
    return `<div class="study-actions"><button class="btn btn-ghost" data-action="clear-history">${icon('trash')} Clear history</button></div>
      ${ts.length ? `<h2 class="h-sm">Topics</h2><div class="chips">${ts.map(t => `<a class="chip chip-lg" href="#/topic/${t.id}">${icon('clock')}${esc(t.name)}</a>`).join('')}</div>` : ''}
      ${rs.length ? `<h2 class="h-sm" style="margin-top:1.5rem">Resources</h2><div class="results ${Store.get().view}">${rs.map(r => card(r)).join('')}</div>` : ''}`;
  }
  function renderCollection(cid) {
    const c = Store.getCollection(cid);
    if (!c) { main().innerHTML = `<div class="page">${breadcrumbs([['Home', '#/'], ['My Study', '#/study'], ['Not found']])}${empty('Collection not found', 'It may have been deleted.', '<a class="btn btn-primary" href="#/study">Back to My Study</a>')}</div>`; return; }
    main().innerHTML = `<div class="page">
      ${breadcrumbs([['Home', '#/'], ['My Study', '#/study'], [c.name]])}
      <header class="col-head">
        <label class="sr" for="cname">Collection name</label><input id="cname" class="title-input" value="${esc(c.name)}" maxlength="80">
        <label class="sr" for="cdesc">Description</label><input id="cdesc" class="desc-input" value="${esc(c.desc || '')}" placeholder="Add a description (optional)" maxlength="160">
        <p class="small muted">${plural(c.items.length, 'item')} · created ${new Date(c.created).toLocaleDateString()} · changes save automatically</p>
      </header>
      <div class="study-actions">
        <button class="btn btn-ghost" data-action="export-col" data-cid="${c.id}" data-fmt="txt">${icon('download')} Export as text</button>
        <button class="btn btn-ghost" data-action="export-col" data-cid="${c.id}" data-fmt="json">${icon('download')} Export as JSON</button>
        <button class="btn btn-ghost danger" data-action="delete-col" data-cid="${c.id}">${icon('trash')} Delete collection</button>
      </div>
      ${c.items.length ? `<ul class="study-list">${c.items.filter(it => RES[it.rid]).map(it => studyItem(RES[it.rid], it.note, `data-cnote="${it.rid}"`,
        `<button class="btn-icon danger" data-action="uncollect" data-cid="${c.id}" data-rid="${it.rid}">${icon('trash')}<span>Remove</span></button>`)).join('')}</ul>`
        : empty('This collection is empty', 'Use <strong>Collect</strong> on any resource card to add it here.', '<a class="btn btn-primary" href="#/topics">Browse topics</a>')}
    </div>`;
    $('#cname').addEventListener('input', debounce(e => { Store.updateCollection(cid, { name: e.target.value.trim() || 'Untitled collection' }); }, 300));
    $('#cdesc').addEventListener('input', debounce(e => Store.updateCollection(cid, { desc: e.target.value }), 300));
    $$('textarea[data-cnote]').forEach(t => t.addEventListener('input', debounce(() => { Store.setItemNote(cid, t.dataset.cnote, t.value); flashSaved(t); }, 300)));
  }
  function flashSaved(el) { const f = el.closest('li').querySelector('.saved-flag'); if (f) { f.textContent = 'Saved'; clearTimeout(f._t); f._t = setTimeout(() => f.textContent = '', 1400); } }

  /* ---------- Export ---------- */
  function download(name, text, mime) {
    const blob = new Blob([text], { type: mime });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'collection';
  function exportItems(name, desc, items, fmt) {
    const rows = items.filter(i => RES[i.rid]).map(i => ({ r: RES[i.rid], note: i.note || '', added: i.added }));
    if (fmt === 'json') {
      const data = { app: 'LDS Topic Explorer', version: 1, exportedAt: new Date().toISOString(), collection: { name, description: desc || '',
        items: rows.map(x => ({ id: x.r.id, title: x.r.title, type: DATA.TYPES[x.r.type].single, author: x.r.author, date: x.r.date, url: x.r.url, summary: x.r.summary,
          topics: Object.fromEntries(Object.entries(x.r.topics).map(([k, v]) => [T[k].name, { classification: DATA.CLASSES[v.c].label, score: v.s }])), note: x.note, addedAt: new Date(x.added).toISOString() })) } };
      download(slug(name) + '.json', JSON.stringify(data, null, 2), 'application/json');
    } else {
      const lines = [`LDS Topic Explorer — Study Collection`, `Name: ${name}`, desc ? `Description: ${desc}` : null, `Exported: ${new Date().toLocaleString()}`, `Items: ${rows.length}`, '', '—'.repeat(40), ''].filter(l => l !== null);
      rows.forEach((x, i) => {
        lines.push(`${i + 1}. ${x.r.title}`, `   ${typeLabel(x.r)}${x.r.author ? ' · ' + x.r.author : ''}${x.r.date ? ' · ' + fmtDate(x.r.date) : ''}`, `   ${x.r.url}`, `   Summary: ${x.r.summary}`);
        if (x.note) lines.push(`   My notes: ${x.note.replace(/\n/g, '\n             ')}`);
        lines.push('');
      });
      lines.push('Independent study resource. Not an official publication of The Church of Jesus Christ of Latter-day Saints.');
      download(slug(name) + '.txt', lines.join('\n'), 'text/plain');
    }
    toast('Export downloaded');
  }

  /* ---------- About ---------- */
  function renderAbout() {
    const n = DATA.RESOURCES.length;
    const byType = TYPE_ORDER.map(t => `${DATA.RESOURCES.filter(r => r.type === t).length} ${DATA.TYPES[t].label.toLowerCase()}`).join(', ');
    main().innerHTML = `<div class="page prose-page">
      ${breadcrumbs([['Home', '#/'], ['About']])}
      <header class="page-head"><h1>About LDS Topic Explorer</h1><p class="lede">An independent study tool for discovering how scriptures and Church teachings connect—by meaning, not only by keyword.</p></header>
      <div class="notice">${icon('info')}<div><strong>Independent resource.</strong> LDS Topic Explorer is not an official product of, and is not endorsed by, The Church of Jesus Christ of Latter-day Saints. For authoritative doctrine, always consult original Church publications at <a href="https://www.churchofjesuschrist.org" target="_blank" rel="noopener">ChurchofJesusChrist.org</a>.</div></div>
      <div class="prose">
        <h2>Purpose</h2>
        <p>Traditional topical indexes are organized around words. This explorer organizes resources around <em>ideas</em>—so a search for forgiveness can surface the story of Joseph and his brothers, and a search for “second chances” can surface teachings on repentance, mercy, and the Atonement even when those words never appear.</p>
        <p>The aim is to help people <strong>explore existing Church teachings</strong>. It does not generate, interpret, or establish doctrine.</p>

        <h2>How resources are classified</h2>
        <ul class="cls-list">${CLASS_ORDER.map(c => `<li>${badge(c)}<span>${esc(DATA.CLASSES[c].desc)}</span></li>`).join('')}</ul>
        <p>Each resource–topic connection also carries a <strong>relevance score from 0–100</strong> reflecting the curated strength of the connection for search and sorting. <strong>Scores represent search relevance, not doctrinal authority or importance.</strong> A short scripture verse may score lower than a full sermon simply because it discusses the topic less extensively.</p>
        <p>Classifications are organizational tools prepared by the editors of this prototype. They are not authoritative interpretations of doctrine, and reasonable readers may classify a passage differently.</p>

        <h2>Sources and accuracy</h2>
        <p>The current library contains ${n} resources (${byType}). Every scripture reference, talk title, speaker, date, and link points to the original on ChurchofJesusChrist.org and was checked against the official site. Summaries are original, concise descriptions—not reproductions—and short scriptural phrases are quoted only where helpful. Please read the original sources for complete context.</p>
        <p><strong>Commitment:</strong> AI or automated tools must never fabricate scripture, prophetic statements, quotations, or doctrine. Any future AI-assisted classification will only organize and link to verified, existing publications, with human review.</p>

        <h2>Prototype search vs. future semantic search</h2>
        <p>This standalone version runs entirely in your browser. Its “concept search” combines curated keywords, synonym groups (e.g. <em>grudge → forgiveness</em>), topic relationships, scripture-reference parsing, and weighted field scoring. It does <strong>not</strong> call a live AI service.</p>
        <p>A future version is designed to replace this layer with AI-powered semantic search over vector embeddings, while keeping the same data shapes and user experience.</p>

        <h2>Privacy</h2>
        <p>Bookmarks, collections, notes, history, and preferences are stored only in this browser’s local storage. Nothing is sent to a server. Clearing your browser data will remove them—use <a href="#/study">Export</a> to keep a copy.</p>

        <h2>Roadmap & architecture</h2>
        <p>The code separates <strong>data</strong>, <strong>search</strong>, <strong>user state</strong>, and <strong>interface rendering</strong> so each can be moved to a production stack:</p>
        <div class="roadmap">${[
          ['Next.js frontend', 'Server-rendered topic pages, routes mirroring the current hash routes.'],
          ['PostgreSQL', 'Resources, topics, classifications, and relationships as relational tables.'],
          ['pgvector embeddings', 'Semantic similarity between queries, passages, and talks.'],
          ['Typesense / Meilisearch', 'Typo-tolerant keyword search fused with vector results.'],
          ['AI-assisted classification', 'Suggested classifications and scores, always human-reviewed.'],
          ['Permissioned ingestion', 'Automated resource intake only with appropriate permissions.'],
          ['User accounts', 'Authentication with cloud-synchronized study collections.'],
          ['Multilingual support', 'Interface and links for languages supported by Church publications.'],
          ['Expanded coverage', 'All planned topics, more conference sessions, manuals, and magazines.'],
          ['Relationship analysis', 'Data-driven discovery of how principles connect across sources.']
        ].map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div>
      </div>
    </div>`;
  }
  function renderNotFound() {
    main().innerHTML = `<div class="page">${empty('Page not found', 'That page doesn’t exist. Try searching or browsing topics.', '<a class="btn btn-primary" href="#/">Go home</a>')}</div>`;
  }

  /* =================== ROUTER =================== */
  function route() {
    const hash = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = hash.split('?');
    const params = new URLSearchParams(qs || '');
    const parts = path.split('/').filter(Boolean);
    closeModal(); closeMenu();
    const page = parts[0] || 'home';
    $$('.nav a').forEach(a => a.classList.toggle('active', a.dataset.nav === page || (page === 'topic' && a.dataset.nav === 'topics')));
    document.body.dataset.page = page;
    switch (page) {
      case 'home': renderHome(); break;
      case 'topics': renderTopics(params); break;
      case 'topic': renderTopic(parts[1]); break;
      case 'search': renderSearch(params); break;
      case 'scriptures': renderScriptures(); break;
      case 'conference': renderConference(); break;
      case 'map': renderMap(params); break;
      case 'study': renderStudy(params); break;
      case 'about': renderAbout(); break;
      default: renderNotFound();
    }
    const titles = { home: '', topics: 'Topics', topic: T[parts[1]] ? T[parts[1]].name : '', search: 'Search', scriptures: 'Scripture Explorer', conference: 'General Conference', map: 'Relationship Map', study: 'My Study', about: 'About' };
    document.title = (titles[page] ? titles[page] + ' · ' : '') + 'LDS Topic Explorer';
    if (!params.get('letter')) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    const h = $('#main h1'); if (h && route._moved) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    route._moved = true;
    updateBadge();
  }

  /* =================== GLOBAL EVENTS =================== */
  function refreshCards(rid) {
    $$(`.rcard[data-rid="${rid}"], .study-item`).forEach(el => {
      if (!el.classList.contains('rcard')) return;
      const r = RES[rid]; const saved = Store.isBookmarked(rid); const n = Store.collectionsWith(rid).length;
      const b = el.querySelector('[data-action="bookmark"]'); if (b) { b.classList.toggle('on', saved); b.setAttribute('aria-pressed', saved); b.querySelector('span').textContent = saved ? 'Saved' : 'Save'; }
      const c = el.querySelector('[data-action="collect"]'); if (c) { c.classList.toggle('on', !!n); c.querySelector('span').textContent = n ? `In ${n}` : 'Collect'; }
    });
    updateBadge();
  }
  function updateBadge() {
    const n = Object.keys(Store.get().bookmarks).length;
    $$('.study-count').forEach(b => { b.textContent = n; b.hidden = !n; });
  }
  function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

  function onClick(e) {
    const closer = e.target.closest('[data-close]');
    if (closer) { closeModal(); if (!closer.matches('a')) return; }
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action, rid = el.dataset.rid;
    switch (a) {
      case 'open': openResource(rid); break;
      case 'visit': Store.visitResource(rid); break;
      case 'bookmark': {
        const on = Store.toggleBookmark(rid); toast(on ? 'Bookmarked — find it in My Study' : 'Bookmark removed'); refreshCards(rid);
        if (el.dataset.refresh === 'modal') openResource(rid);
        break; }
      case 'collect': openCollect(rid); break;
      case 'view': Store.setView(el.dataset.view); $$('.results').forEach(r => { r.classList.toggle('grid', el.dataset.view === 'grid'); r.classList.toggle('list', el.dataset.view === 'list'); });
        $$('[data-action="view"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === el.dataset.view)); break;
      case 'ttype': tState.type = el.dataset.type; $$('[data-action="ttype"]').forEach(b => b.setAttribute('aria-selected', b === el)); drawTopicResults(); break;
      case 'treset': tState.q = ''; tState.type = 'all'; tState.classes = new Set(CLASS_ORDER); renderTopic(tState.id); break;
      case 'stype': sState.type = el.dataset.type; drawSearch(new URLSearchParams(location.hash.split('?')[1]).get('q') || ''); break;
      case 'scvol': scState.vol = el.dataset.vol; $$('[data-action="scvol"]').forEach(b => b.setAttribute('aria-selected', b === el)); drawScriptures(); break;
      case 'screset': scState = { vol: 'all', topic: 'all', q: '' }; renderScriptures(); break;
      case 'gcreset': gcState = { speaker: 'all', year: 'all', topic: 'all', cls: 'all', q: '', sort: 'newest' }; renderConference(); break;
      case 'concept': e.preventDefault(); openConcept(el.dataset.topic); break;
      case 'mapsel': selectNode(el.dataset.topic); break;
      case 'new-collection': newCollectionPrompt(); break;
      case 'unbookmark': Store.removeBookmark(rid); toast('Bookmark removed'); route(); break;
      case 'uncollect': Store.removeFromCollection(el.dataset.cid, rid); toast('Removed from collection'); route(); break;
      case 'delete-col': {
        const c = Store.getCollection(el.dataset.cid);
        openModal(`<h2 id="modal-title">Delete “${esc(c.name)}”?</h2><p>This removes the collection and its ${plural(c.items.length, 'note')}. Bookmarks are not affected. This cannot be undone.</p>
          <div class="modal-actions"><button class="btn btn-danger" data-action="confirm-delete" data-cid="${c.id}">${icon('trash')} Delete collection</button><button class="btn btn-ghost" data-close>Cancel</button></div>`);
        break; }
      case 'confirm-delete': Store.deleteCollection(el.dataset.cid); closeModal(); toast('Collection deleted'); location.hash = '#/study'; break;
      case 'export-col': { const c = Store.getCollection(el.dataset.cid); exportItems(c.name, c.desc, c.items, el.dataset.fmt); break; }
      case 'export-bm': exportItems('My Bookmarks', 'All bookmarked resources', Object.entries(Store.get().bookmarks).map(([rid, b]) => ({ rid, note: b.note, added: b.added })), el.dataset.fmt); break;
      case 'clear-history': Store.clearHistory(); toast('History cleared'); route(); break;
      case 'theme': toggleTheme(); break;
      case 'menu': toggleMenu(); break;
    }
  }
  function newCollectionPrompt() {
    openModal(`<h2 id="modal-title">New study collection</h2>
      <form id="ncform" class="stack"><label for="nc1">Name</label><input id="nc1" required maxlength="80" placeholder="e.g. Lesson: The Good Shepherd">
      <label for="nc2">Description <span class="muted">(optional)</span></label><input id="nc2" maxlength="160" placeholder="What is this collection for?">
      <div class="modal-actions"><button class="btn btn-primary" type="submit">${icon('plus')} Create collection</button><button type="button" class="btn btn-ghost" data-close>Cancel</button></div></form>`);
    $('#nc1').focus();
    $('#ncform').addEventListener('submit', e => { e.preventDefault(); const c = Store.createCollection($('#nc1').value, $('#nc2').value); toast(`Created “${c.name}”`); location.hash = '#/study?c=' + c.id; });
  }

  /* ---------- Theme & menu ---------- */
  function applyTheme() {
    const pref = Store.get().theme;
    const dark = pref ? pref === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $$('[data-action="theme"]').forEach(b => { b.innerHTML = icon(dark ? 'sun' : 'moon') + `<span class="sr">Switch to ${dark ? 'light' : 'dark'} mode</span>`; b.title = `Switch to ${dark ? 'light' : 'dark'} mode`; });
  }
  function toggleTheme() { Store.setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); applyTheme(); }
  function toggleMenu(force) {
    const open = force != null ? force : !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', open);
    $('#menuBtn').setAttribute('aria-expanded', open);
  }
  const closeMenu = () => toggleMenu(false);

  /* ---------- Suggestions ---------- */
  function bindSuggest() {
    document.addEventListener('input', e => {
      if (!e.target.matches || !e.target.matches('[data-search-input]')) return;
      const inp = e.target, list = inp.parentElement.querySelector('.suggest');
      const items = SearchEngine.suggest(inp.value);
      if (!items.length || !inp.value.trim()) { list.hidden = true; inp.setAttribute('aria-expanded', 'false'); return; }
      list.innerHTML = items.map((s, i) => `<li role="option" id="${list.id}-${i}" data-value="${esc(s.value)}" ${s.href ? `data-href="${s.href}"` : ''}><span>${highlight(s.label, [SearchEngine.norm(inp.value)])}</span><small>${esc(s.kind)}</small></li>`).join('');
      list.hidden = false; inp.setAttribute('aria-expanded', 'true'); list._i = -1;
    });
    document.addEventListener('keydown', e => {
      if (!e.target.matches || !e.target.matches('[data-search-input]')) return;
      const list = e.target.parentElement.querySelector('.suggest');
      if (list.hidden) return;
      const opts = $$('li', list);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        list._i = (list._i + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
        opts.forEach((o, i) => o.classList.toggle('active', i === list._i));
        e.target.setAttribute('aria-activedescendant', opts[list._i].id);
      } else if (e.key === 'Escape') { list.hidden = true; }
      else if (e.key === 'Enter' && list._i > -1) { e.preventDefault(); pickSuggestion(opts[list._i], e.target); }
    });
    document.addEventListener('mousedown', e => {
      const li = e.target.closest('.suggest li');
      if (li) { e.preventDefault(); pickSuggestion(li, li.closest('form').querySelector('input')); }
      else $$('.suggest').forEach(l => { if (!l.parentElement.contains(e.target)) l.hidden = true; });
    });
    document.addEventListener('submit', e => {
      if (!e.target.matches || !e.target.matches('[data-search-form]')) return;
      e.preventDefault();
      const q = e.target.querySelector('input').value.trim();
      e.target.querySelector('.suggest').hidden = true;
      if (q) { sState.type = 'all'; location.hash = '#/search?q=' + encodeURIComponent(q); }
    });
  }
  function pickSuggestion(li, inp) {
    li.parentElement.hidden = true;
    if (li.dataset.href) { location.hash = li.dataset.href; return; }
    inp.value = li.dataset.value; sState.type = 'all';
    location.hash = '#/search?q=' + encodeURIComponent(li.dataset.value);
  }

  function init() {
    applyTheme();
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!Store.get().theme) applyTheme(); });
    $('#header-search').innerHTML = searchBox('nav-q', { placeholder: 'Search topics, scriptures, talks…' });
    $('#mobile-search').innerHTML = searchBox('m-q', { placeholder: 'Search topics, scriptures, talks…' });
    document.addEventListener('click', onClick);
    bindSuggest();
    $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
    $('#modal-close').addEventListener('click', closeModal);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { if (!$('#modal').hidden) closeModal(); else closeMenu(); }
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) {
        e.preventDefault(); const inp = $('#hero-q') || $('#page-q') || $('#nav-q'); if (inp) { if (inp.id === 'nav-q') toggleMenu(true); inp.focus(); }
      }
      if (e.key === 'Tab' && !$('#modal').hidden) {   // focus trap
        const f = $$('#modal a[href], #modal button, #modal input, #modal textarea, #modal select').filter(x => !x.disabled && x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    $('#year').textContent = new Date().getFullYear();
    window.addEventListener('hashchange', route);
    route();
  }
  return { init };
})();

document.addEventListener('DOMContentLoaded', App.init);
