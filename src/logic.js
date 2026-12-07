/* =====================================================================
   SEARCH ENGINE — prototype concept search
   Curated keywords + synonym/concept expansion + topic relationships
   + weighted field scoring. Designed to be swapped for a server-side
   hybrid search (Typesense/Meilisearch + pgvector embeddings) that
   returns the same { resources, topics, concepts, terms } shape.
   ===================================================================== */
const SearchEngine = (() => {
  const STOP = new Set(('a an and are as at be by for from has have how i in is it its me my of on or our that the their them they this to was what when where who why will with about into can do does did am im ive you your we us')
    .split(' '));

  const norm = s => String(s || '').toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[’'`]/g, '').replace(/[—–]/g, ' ')
    .replace(/[^a-z0-9&:\- ]+/g, ' ').replace(/\s+/g, ' ').trim();

  const stem = w => {
    w = norm(w);
    for (const suf of ['ingly', 'ness', 'ings', 'ing', 'ful', 'ed', 'es', 's']) {
      if (w.length > suf.length + 3 && w.endsWith(suf)) return w.slice(0, -suf.length);
    }
    return w;
  };
  const topicById = Object.fromEntries(DATA.TOPICS.map(t => [t.id, t]));

  /* Pre-built index */
  const INDEX = DATA.RESOURCES.map(r => {
    const topicNames = Object.keys(r.topics).map(t => topicById[t].name + ' ' + (topicById[t].keywords || []).slice(0, 4).join(' '));
    return {
      r,
      fields: [
        [' ' + norm(r.title) + ' ', 10],
        [' ' + norm(r.ref || '') + ' ', 10],
        [' ' + norm(r.author || '') + ' ', 9],
        [' ' + norm((r.keywords || []).join(' ')) + ' ', 6],
        [' ' + norm(topicNames.join(' ')) + ' ', 4],
        [' ' + norm(r.summary) + ' ', 3],
        [' ' + norm(Object.values(r.topics).map(x => x.why).join(' ')) + ' ', 2],
        [' ' + norm(r.source || '') + ' ', 2]
      ]
    };
  });

  function parseRef(nq) {
    const m = nq.match(/^((?:[1-4] )?[a-z&\- ]+?)\s*(\d+)(?::(\d+))?/);
    if (!m) return null;
    const book = DATA.BOOK_ALIASES[m[1].trim()];
    if (!book) return null;
    return { book, ch: +m[2], v: m[3] ? +m[3] : null };
  }
  function parseBookOnly(nq) {
    const b = DATA.BOOK_ALIASES[nq];
    return b ? { book: b } : null;
  }

  const hasWord = (text, term) => text.includes(' ' + term + ' ');

  /* Expand query into weighted terms + topic boosts */
  function expand(q) {
    const nq = norm(q);
    const padded = ' ' + nq + ' ';
    const tokens = nq.split(' ').filter(t => t.length > 1 && !STOP.has(t));
    const terms = new Map();
    const setT = (t, w) => { t = norm(t); if (t && (!terms.has(t) || terms.get(t) < w)) terms.set(t, w); };
    tokens.forEach(t => setT(t, 1));
    if (tokens.length > 1) setT(tokens.join(' '), 1.6);
    const tokenStems = tokens.map(stem);

    const boost = {};
    const setB = (t, w) => { if (!boost[t] || boost[t] < w) boost[t] = w; };
    const concepts = [];

    for (const c of DATA.CONCEPTS) {
      const hit = c.terms.some(term => {
        const nt = norm(term);
        if (padded.includes(' ' + nt + ' ')) return true;
        return !nt.includes(' ') && tokenStems.includes(stem(nt));
      });
      if (hit) {
        concepts.push(c.label);
        c.keywords.forEach(k => setT(k, 0.45));
        for (const t in c.topics) setB(t, c.topics[t]);
      }
    }
    // Direct topic matches (names + curated keywords)
    for (const t of DATA.TOPICS) {
      const names = [t.name, ...(t.keywords || [])].map(norm);
      const hit = names.some(n => padded.includes(' ' + n + ' ') || (!n.includes(' ') && tokenStems.includes(stem(n))));
      if (!hit) continue;
      if (t.complete) setB(t.id, 1);
      else (t.related || []).forEach(rid => { if (topicById[rid] && topicById[rid].complete) setB(rid, 0.6); });
    }
    // Relationship spreading: a strongly matched topic lightly boosts its neighbours
    const firstPass = { ...boost };
    for (const t in firstPass) {
      if (firstPass[t] < 0.9) continue;
      for (const [a, b] of DATA.EDGES) {
        const other = a === t ? b : b === t ? a : null;
        if (other && topicById[other] && topicById[other].complete) setB(other, 0.25);
      }
    }
    return { nq, tokens, terms, boost, concepts };
  }

  function scoreResource(entry, ex, ref, bookOnly) {
    let s = 0;
    const matched = new Set();
    for (const [term, w] of ex.terms) {
      for (const [text, fw] of entry.fields) {
        if (hasWord(text, term)) { s += fw * w; matched.add(term); }
        else if (term.length >= 3 && text.includes(term)) { s += fw * w * 0.55; matched.add(term); }
      }
    }
    const r = entry.r;
    if (ref && r.type === 'scripture' && r.book === ref.book) {
      s += 15;
      if (r.chapter === ref.ch) {
        s += 45;
        if (ref.v && ref.v >= r.verseStart && ref.v <= r.verseEnd) s += 25;
      }
    } else if (bookOnly && r.book === bookOnly.book) s += 30;
    let boostPart = 0;
    for (const t in ex.boost) {
      if (!r.topics[t]) continue;
      const strength = ex.boost[t] * r.topics[t].s / 100;
      if (strength >= 0.5) boostPart = Math.max(boostPart, strength * 16);
    }
    s += boostPart;
    return { s, matched, boostPart };
  }

  function search(q) {
    const ex = expand(q);
    if (!ex.nq) return { resources: [], topics: [], concepts: [], terms: [], query: q, ex };
    const ref = parseRef(ex.nq), bookOnly = parseBookOnly(ex.nq);
    const results = [];
    for (const e of INDEX) {
      const { s, matched, boostPart } = scoreResource(e, ex, ref, bookOnly);
      if (s >= 4) results.push({ r: e.r, score: s, matched: [...matched], viaConcept: matched.size === 0 && boostPart > 0 });
    }
    results.sort((a, b) => b.score - a.score);
    const max = results.length ? results[0].score : 1;
    results.forEach(x => x.match = Math.max(5, Math.round(x.score / max * 100)));

    // Topics
    const topics = DATA.TOPICS.map(t => {
      const text = ' ' + norm([t.name, t.intro, (t.principles || []).join(' '), (t.keywords || []).join(' ')].join(' ')) + ' ';
      let s = 0;
      for (const [term, w] of ex.terms) {
        if (norm(t.name) === term) s += 40 * w;
        else if (hasWord(text, term)) s += 5 * w;
        else if (term.length >= 3 && text.includes(term)) s += 2 * w;
      }
      if (ex.boost[t.id]) s += ex.boost[t.id] * 20;
      return { t, s };
    }).filter(x => x.s >= (ref ? 30 : 5)).sort((a, b) => b.s - a.s).slice(0, 6).map(x => x.t);

    const hlTerms = [...new Set([...ex.terms.keys()].filter(t => t.length > 1))];
    return { resources: results, topics, concepts: ex.concepts, terms: hlTerms, query: q, ex };
  }

  /* Search inside one topic's resource set (simple weighted text filter) */
  function filterText(resources, q) {
    const nq = norm(q);
    if (!nq) return resources;
    const ex = expand(q);
    const ref = parseRef(nq);
    const ids = new Set(DATA.RESOURCES.map(r => r.id));
    return resources.filter(r => {
      const e = INDEX.find(x => x.r === r);
      if (!e || !ids.has(r.id)) return false;
      let hit = false;
      for (const [term] of ex.terms) for (const [text] of e.fields) if (text.includes(term)) hit = true;
      if (ref && r.book === ref.book && r.chapter === ref.ch) hit = true;
      return hit;
    });
  }

  /* Autocomplete suggestions */
  const SUGGEST_PHRASES = ['second chances', 'feeling alone', 'trusting God', 'letting go of a grudge', 'healing a family rift',
    'strength in weakness', 'eternal families', 'loving my neighbor', 'doubts and questions', 'peace of conscience',
    'mercy and justice', 'teaching children', 'grace', 'never too late'];
  function suggest(q) {
    const nq = norm(q);
    if (!nq) return [];
    const out = [];
    const push = (label, kind, value, href) => { if (!out.some(o => o.label === label)) out.push({ label, kind, value, href }); };
    for (const t of DATA.TOPICS) if (norm(t.name).includes(nq) || (t.keywords || []).some(k => norm(k).startsWith(nq)))
      push(t.name, t.complete ? 'Topic' : 'Planned topic', t.name, t.complete ? '#/topic/' + t.id : null);
    for (const p of SUGGEST_PHRASES) if (norm(p).includes(nq)) push(p, 'Concept', p);
    const speakers = [...new Set(DATA.RESOURCES.filter(r => r.type === 'conference').map(r => r.author))];
    for (const s of speakers) if (norm(s).split(' ').some(w => w.startsWith(nq)) || norm(s).startsWith(nq)) push(s, 'Speaker', s);
    for (const r of DATA.RESOURCES) {
      if (out.length >= 9) break;
      const nt = norm(r.title);
      if (nt.startsWith(nq) || (nq.length >= 3 && nt.includes(nq))) push(r.title, DATA.TYPES[r.type].single, r.title);
    }
    return out.slice(0, 8);
  }

  return { search, suggest, filterText, norm, expand };
})();

/* =====================================================================
   STATE — user preferences & personal study data (localStorage)
   In production: synced to a user account via authenticated API.
   ===================================================================== */
const Store = (() => {
  const KEY = 'lds-topic-explorer.v1';
  const defaults = () => ({ theme: null, view: 'list', bookmarks: {}, collections: [], recentTopics: [], recentResources: [], recentSearches: [] });
  let state = load();
  const listeners = new Set();

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      return Object.assign(defaults(), raw || {});
    } catch (e) { return defaults(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
    listeners.forEach(fn => fn(state));
  }
  const uid = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const pushRecent = (arr, id, max) => { const i = arr.indexOf(id); if (i > -1) arr.splice(i, 1); arr.unshift(id); arr.length = Math.min(arr.length, max); };

  return {
    get: () => state,
    on: fn => listeners.add(fn),
    setTheme(t) { state.theme = t; save(); },
    setView(v) { state.view = v; save(); },
    isBookmarked: id => !!state.bookmarks[id],
    toggleBookmark(id) {
      if (state.bookmarks[id]) delete state.bookmarks[id];
      else state.bookmarks[id] = { added: Date.now(), note: '' };
      save(); return !!state.bookmarks[id];
    },
    removeBookmark(id) { delete state.bookmarks[id]; save(); },
    setBookmarkNote(id, note) { if (!state.bookmarks[id]) state.bookmarks[id] = { added: Date.now(), note: '' }; state.bookmarks[id].note = note; save(); },
    createCollection(name, desc = '') { const c = { id: uid(), name: name.trim() || 'Untitled collection', desc, created: Date.now(), items: [] }; state.collections.unshift(c); save(); return c; },
    getCollection: id => state.collections.find(c => c.id === id),
    updateCollection(id, patch) { const c = state.collections.find(x => x.id === id); if (c) { Object.assign(c, patch); save(); } },
    deleteCollection(id) { state.collections = state.collections.filter(c => c.id !== id); save(); },
    toggleInCollection(cid, rid) {
      const c = state.collections.find(x => x.id === cid); if (!c) return false;
      const i = c.items.findIndex(it => it.rid === rid);
      if (i > -1) c.items.splice(i, 1); else c.items.push({ rid, note: '', added: Date.now() });
      save(); return i === -1;
    },
    removeFromCollection(cid, rid) { const c = state.collections.find(x => x.id === cid); if (c) { c.items = c.items.filter(it => it.rid !== rid); save(); } },
    setItemNote(cid, rid, note) { const c = state.collections.find(x => x.id === cid); const it = c && c.items.find(i => i.rid === rid); if (it) { it.note = note; save(); } },
    collectionsWith: rid => state.collections.filter(c => c.items.some(i => i.rid === rid)),
    visitTopic(id) { pushRecent(state.recentTopics, id, 8); save(); },
    visitResource(id) { pushRecent(state.recentResources, id, 20); save(); },
    addSearch(q) { q = q.trim(); if (!q) return; const i = state.recentSearches.indexOf(q); if (i > -1) state.recentSearches.splice(i, 1); state.recentSearches.unshift(q); state.recentSearches.length = Math.min(state.recentSearches.length, 6); save(); },
    clearHistory() { state.recentTopics = []; state.recentResources = []; state.recentSearches = []; save(); },
    saveQuiet() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  };
})();
