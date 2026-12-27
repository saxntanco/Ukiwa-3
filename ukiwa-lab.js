import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  signInWithPopup,
  signOut
} from 'https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js';

const cfg = window.UKIWA_LAB_CONFIG || {};
const $ = (id) => document.getElementById(id);
const panels = ['setupPanel', 'loginPanel', 'deniedPanel', 'appPanel'];

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 899px)');

function show(id) {
  $('waitPanel').classList.add('hidden');
  panels.forEach((p) => $(p)?.classList.toggle('hidden', p !== id));
  document.body.dataset.state = id.replace('Panel', '');
}
// ログインした直後だけ、ガラスの研究室へ近づいてから中を見せる
async function enterRoom(animate) {
  if (animate && !calm.matches) {
    document.body.classList.add('dive');
    await new Promise((done) => setTimeout(done, 850));
  }
  show('appPanel');
  document.body.classList.remove('dive');
  scrollTo(0, 0);
}
function status(el, text, isError = false) {
  if (!el) return;
  el.textContent = text;
  el.classList.toggle('bad', isError);
  el.classList.remove('hidden');
}
function hideStatus(el) { el?.classList.add('hidden'); }
function configured() {
  const c = cfg.firebaseConfig;
  return !!(c && c.apiKey && c.authDomain && c.projectId && c.appId && cfg.ownerEmailHash);
}
function tagsFromText(text) {
  return [...new Set(String(text || '').split(',').map(v => v.trim()).filter(Boolean))].slice(0, 20);
}
function tsMillis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === 'function') return value.toMillis();
  return 0;
}
function formatDate(value) {
  const ms = tsMillis(value);
  if (!ms) return '';
  return new Intl.DateTimeFormat('ja-JP', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ms));
}
async function sha256(text) {
  const bytes = new TextEncoder().encode(String(text || '').trim().toLowerCase());
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function isOwner(u) {
  if (!u?.email || !cfg.ownerEmailHash) return false;
  return (await sha256(u.email)) === cfg.ownerEmailHash;
}
function friendlyAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/unauthorized-domain') {
    return 'このドメインがFirebaseで許可されていません。Authentication → 設定 → 承認済みドメインに saxntanco.github.io を追加してください。';
  }
  if (code === 'auth/popup-closed-by-user') return 'ログイン画面が閉じられました。';
  if (code === 'auth/popup-blocked') return 'ログイン画面がブロックされました。ブラウザのポップアップを許可して、もう一度押してください。';
  return `ログインできませんでした: ${code || err?.message || 'unknown error'}`;
}

if (!configured()) {
  show('setupPanel');
} else {
  const app = initializeApp(cfg.firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  let user = null;
  let unsubscribe = null;
  let articles = [];
  let selectedId = '';
  let loaded = false;
  let category = '';
  let justLoggedIn = false;
  let view = 'list';
  let pushed = false;
  let listY = 0;
  let before = null;

  // 書きかけの確認
  const draft = () => ['titleInput', 'categoryInput', 'tagsInput', 'bodyInput'].map((id) => $(id).value).join('\u0000');
  const leaveOk = () => before === null || draft() === before || confirm('書きかけの内容は保存されていません。閉じますか？');

  // スマホでは「一覧」「読む」「書く」を一枚ずつ見せる。端末の「戻る」でも一覧へ帰れる
  function setView(next) {
    if (next === view) return;
    if (view === 'list') listY = scrollY;
    view = next;
    $('appPanel').dataset.view = next;
    document.body.dataset.view = next;
    if (!narrow.matches) return;
    if (next !== 'list' && !pushed) { history.pushState({ lab: next }, ''); pushed = true; }
    scrollTo(0, next === 'list' ? listY : 0);
  }
  function goList() {
    if (pushed) history.back(); else setView('list');
  }
  addEventListener('popstate', () => {
    if (!pushed) return;
    if (!leaveOk()) { history.pushState({ lab: view }, ''); return; }
    pushed = false;
    before = null;
    $('editor').classList.add('hidden');
    $('articleView').classList.remove('hidden');
    setView('list');
  });

  async function login() {
    hideStatus($('loginStatus'));
    try {
      await setPersistence(auth, browserLocalPersistence);
      justLoggedIn = true;
      await signInWithPopup(auth, provider);
    } catch (err) {
      justLoggedIn = false;
      status($('loginStatus'), friendlyAuthError(err), true);
    }
  }

  async function logout() {
    if (unsubscribe) { unsubscribe(); unsubscribe = null; }
    await signOut(auth);
  }

  function openEditor(article = null) {
    $('articleView').classList.add('hidden');
    $('editor').classList.remove('hidden');
    hideStatus($('saveStatus'));
    $('docId').value = article?.id || '';
    $('titleInput').value = article?.title || '';
    $('categoryInput').value = article?.category || '⚡ 電気';
    $('tagsInput').value = (article?.tags || []).join(', ');
    $('bodyInput').value = article?.body || '';
    $('deleteBtn').classList.toggle('hidden', !article?.id);
    before = draft();
    setView('edit');
    setTimeout(() => $('titleInput').focus(), 0);
  }

  function closeEditor() {
    before = null;
    $('editor').classList.add('hidden');
    $('articleView').classList.remove('hidden');
    const a = selectedId && articles.find(x => x.id === selectedId);
    if (a) { renderArticle(a); setView('read'); } else { renderWelcome(); goList(); }
  }

  function openArticle(article) {
    if (!leaveOk()) return;
    before = null;
    renderArticle(article);
    setView('read');
  }

  function renderWelcome() {
    $('articleView').replaceChildren();
    const div = document.createElement('div');
    div.className = 'empty';
    div.textContent = '一覧から記事を選ぶか、「＋ 新しい記事」から書けます。';
    $('articleView').appendChild(div);
  }

  function renderArticle(article) {
    selectedId = article.id;
    $('editor').classList.add('hidden');
    $('articleView').classList.remove('hidden');
    const root = $('articleView');
    root.replaceChildren();

    const h = document.createElement('h2'); h.textContent = article.title || '無題';
    const meta = document.createElement('div'); meta.className = 'meta';
    meta.textContent = [article.category, formatDate(article.updatedAt)].filter(Boolean).join(' ・ ');
    const tags = document.createElement('div'); tags.className = 'tags';
    (article.tags || []).forEach(t => {
      const s = document.createElement('span'); s.className = 'tag'; s.textContent = t; tags.appendChild(s);
    });
    const body = document.createElement('div'); body.className = 'body'; body.textContent = article.body || '';
    const actions = document.createElement('div'); actions.className = 'actions';
    const edit = document.createElement('button'); edit.className = 'btn'; edit.type = 'button'; edit.textContent = '編集';
    edit.addEventListener('click', () => openEditor(article));
    actions.appendChild(edit);
    root.append(h, meta, tags, body, actions);
    renderList();
  }

  function filteredArticles() {
    const q = $('searchInput').value.trim().toLowerCase();
    return articles.filter(a => (!category || a.category === category) &&
      (!q || [a.title, a.category, (a.tags || []).join(' '), a.body].join(' ').toLowerCase().includes(q)));
  }

  // 「⚡ 電気」を、絵と名前に分ける
  function splitCategory(text) {
    const m = String(text || '').match(/^(\S+)\s+(.+)$/);
    return m ? [m[1], m[2]] : ['📄', String(text || '')];
  }

  function renderChips() {
    const counts = new Map([...$('categoryInput').options].map(o => [o.value, 0]));
    articles.forEach(a => { if (a.category) counts.set(a.category, (counts.get(a.category) || 0) + 1); });
    if (category && !counts.get(category)) category = '';
    const used = [...counts].filter(([, n]) => n);
    $('chips').classList.toggle('hidden', used.length < 2);
    $('chips').replaceChildren(...[['', articles.length], ...used].map(([value, n]) => {
      const b = document.createElement('button'); b.type = 'button';
      b.setAttribute('aria-pressed', String(value === category));
      const small = document.createElement('small'); small.textContent = n;
      b.append(value || 'すべて', small);
      b.addEventListener('click', () => { category = value; renderList(); });
      return b;
    }));
  }

  function renderList() {
    renderChips();
    const root = $('articleList');
    root.replaceChildren();
    const items = filteredArticles();
    $('listCount').textContent = !loaded || !articles.length ? '' : items.length === articles.length ? `${items.length}件` : `${articles.length}件のうち ${items.length}件`;
    if (!items.length) {
      const e = document.createElement('div'); e.className = 'empty';
      e.textContent = !loaded ? '読み込んでいます…' : articles.length ? '見つかりませんでした。言葉を変えるか、「すべて」に戻してください。' : 'まだ記事がありません。「＋ 新しい記事」から書けます。';
      root.appendChild(e); return;
    }
    items.forEach(a => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'articleItem' + (a.id === selectedId ? ' active' : '');
      const [icon, name] = splitCategory(a.category);
      const mark = document.createElement('i'); mark.textContent = icon; mark.setAttribute('aria-hidden', 'true');
      const text = document.createElement('span');
      const title = document.createElement('b'); title.textContent = a.title || '無題';
      const small = document.createElement('small'); small.textContent = [name, formatDate(a.updatedAt)].filter(Boolean).join(' ・ ');
      text.append(title, small);
      b.append(mark, text);
      b.addEventListener('click', () => openArticle(a));
      root.appendChild(b);
    });
  }

  function subscribeArticles() {
    if (unsubscribe) unsubscribe();
    const col = collection(db, 'users', user.uid, 'articles');
    const q = query(col, orderBy('updatedAt', 'desc'));
    unsubscribe = onSnapshot(q, (snap) => {
      loaded = true;
      articles = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      renderList();
      if (selectedId) {
        const selected = articles.find(a => a.id === selectedId);
        if (selected && $('editor').classList.contains('hidden')) renderArticle(selected);
      }
    }, (err) => {
      const root = $('articleList');
      root.replaceChildren();
      const e = document.createElement('div'); e.className = 'status bad';
      e.textContent = `Firestoreを読めません: ${err.code || err.message}`;
      root.appendChild(e);
    });
  }

  $('loginBtn').addEventListener('click', login);
  $('logoutBtn').addEventListener('click', logout);
  $('deniedLogoutBtn').addEventListener('click', logout);
  $('newBtn').addEventListener('click', () => { if (!leaveOk()) return; selectedId = ''; renderList(); openEditor(); });
  $('cancelBtn').addEventListener('click', () => { if (leaveOk()) closeEditor(); });
  $('backBtn').addEventListener('click', goList);
  $('searchInput').addEventListener('input', renderList);

  const templates = {
    learning: '【学ぶテーマ】\n\n【親公式・記号・単位】\n\n【成立条件】\n\n【条件を固定して式を変形】\n1. \n2. \n3. \n\n【数値例・桁と単位の確認】\n\n【見ずに復元して分からなかった所】\n\n【出典・ページ・確認日】\n',
    field: '【日時・対象機器・型式】\n\n【観測した事実（測定条件・単位）】\n\n【予想と違った点】\n\n【考えられる原因（仮説）】\n\n【確認した根拠・図面・記録】\n\n【未確認事項と次回確認すること】\n\n【振り返り・改善】\n',
    question: '【今日の疑問】\n\n【いまの予想とその理由】\n\n【調べた一次資料・ページ・確認日】\n\n【確認できた答え】\n\n【適用できる条件・まだ不明な点】\n\n【一文で説明すると】\n'
  };
  document.querySelectorAll('[data-template]').forEach(button => {
    button.addEventListener('click', () => {
      if (!user || $('appPanel').classList.contains('hidden') || $('editor').classList.contains('hidden')) return;
      const template = templates[button.dataset.template];
      if (!template) return;
      const input = $('bodyInput');
      input.value += (input.value ? '\n\n' : '') + template;
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
      status($('saveStatus'), '本文の末尾に追加しました。まだ保存されていません。');
    });
  });

  $('editor').addEventListener('submit', async (e) => {
    e.preventDefault();
    hideStatus($('saveStatus'));
    const id = $('docId').value;
    const data = {
      title: $('titleInput').value.trim(),
      category: $('categoryInput').value,
      tags: tagsFromText($('tagsInput').value),
      body: $('bodyInput').value,
      updatedAt: serverTimestamp()
    };
    try {
      if (id) {
        await setDoc(doc(db, 'users', user.uid, 'articles', id), data, { merge: true });
        selectedId = id;
      } else {
        data.createdAt = serverTimestamp();
        const ref = await addDoc(collection(db, 'users', user.uid, 'articles'), data);
        selectedId = ref.id;
      }
      before = null;
      status($('saveStatus'), '保存しました');
      setTimeout(closeEditor, 300);
    } catch (err) {
      status($('saveStatus'), `保存できません: ${err.code || err.message}`, true);
    }
  });

  $('deleteBtn').addEventListener('click', async () => {
    const id = $('docId').value;
    if (!id) return;
    if (!confirm('この記事を削除しますか？')) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'articles', id));
      selectedId = '';
      closeEditor();
    } catch (err) {
      status($('saveStatus'), `削除できません: ${err.code || err.message}`, true);
    }
  });

  onAuthStateChanged(auth, async (u) => {
    user = u;
    if (!u) {
      if (unsubscribe) { unsubscribe(); unsubscribe = null; }
      // 前の人の記事を画面に残さない
      articles = []; selectedId = ''; loaded = false; category = ''; before = null; $('searchInput').value = '';
      $('editor').reset(); $('editor').classList.add('hidden'); $('articleView').classList.remove('hidden');
      renderWelcome(); renderList(); setView('list');
      show('loginPanel');
      return;
    }

    let allowed = false;
    try { allowed = await isOwner(u); } catch (_) { allowed = false; }
    if (!allowed) {
      show('deniedPanel');
      return;
    }

    const chip = $('ownerChip');
    chip.replaceChildren();
    if (u.photoURL) {
      const img = document.createElement('img'); img.src = u.photoURL; img.alt = ''; chip.appendChild(img);
    }
    const span = document.createElement('span'); span.textContent = u.displayName || 'OWNER'; chip.appendChild(span);
    renderList();
    subscribeArticles();
    await enterRoom(justLoggedIn);
    justLoggedIn = false;
  });
}
