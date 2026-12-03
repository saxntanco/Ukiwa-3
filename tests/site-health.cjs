// 公開中のうきわメモを巡回して、エラーがないか点検するスクリプト
// 使い方: node tests/site-health.cjs [開始URL]
// 出力: test-results/site-health.json と test-results/site-health.md
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const START = process.argv[2] || process.env.SITE_URL || 'https://saxntanco.github.io/Ukiwa-3/';
const BASE = new URL(START);
const ROOT_PATH = BASE.pathname.endsWith('/') ? BASE.pathname : BASE.pathname.replace(/[^/]*$/, '');
const MAX_PAGES = Number(process.env.MAX_PAGES || 400);
const MAX_EXTERNAL = Number(process.env.MAX_EXTERNAL || 800);
const CHECK_EXTERNAL = process.env.CHECK_EXTERNAL !== '0';
const OUT_DIR = path.join(process.cwd(), 'test-results');

// 調査対象から外すもの（必要に応じて追加）
const IGNORE_CONSOLE = [
  /favicon\.ico/i,
  /googletagmanager|google-analytics|gtag/i,
  /Failed to load resource: net::ERR_BLOCKED_BY_CLIENT/i,
];
const PAGE_EXT = /\.html?$|\/$/i;

function normalize(u) {
  const url = new URL(u);
  url.hash = '';
  url.search = '';
  return url.href;
}
function isInternal(u) {
  try {
    const url = new URL(u);
    return url.origin === BASE.origin && url.pathname.startsWith(ROOT_PATH);
  } catch { return false; }
}
function isPage(u) {
  const p = new URL(u).pathname;
  return PAGE_EXT.test(p) || !/\.[a-z0-9]{1,5}$/i.test(p);
}
const ignored = (text) => IGNORE_CONSOLE.some((re) => re.test(text));

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Mobile Safari/537.36 ukiwa-site-health',
  });

  const queue = [normalize(START)];
  // リポジトリ内のHTMLも全部巡回対象にする（どこからもリンクされていないページも点検するため）
  if (process.env.SEED_FROM_REPO !== '0') {
    const skip = new Set(['.git', 'node_modules', 'archive', 'tests', 'test-results', '.github', 'src']);
    const walk = (dir) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (e.name.startsWith('.') && e.name !== '.') continue;
        const full = path.join(dir, e.name);
        if (e.isDirectory()) { if (!skip.has(e.name)) walk(full); }
        else if (/\.html?$/i.test(e.name)) {
          const rel = path.relative(process.cwd(), full).split(path.sep).map(encodeURIComponent).join('/');
          queue.push(normalize(new URL(rel, BASE.origin + ROOT_PATH).href));
        }
      }
    };
    try { walk(process.cwd()); } catch {}
  }
  for (let i = queue.length - 1; i > 0; i--) if (queue.indexOf(queue[i]) !== i) queue.splice(i, 1);
  const seen = new Set(queue);
  const externalLinks = new Map(); // url -> 見つかったページ
  const assets = new Map(); // サイト内の画像・JS・PDFなど -> 見つかったページ
  const pages = [];
  const errors = [];   // 直すべきもの
  const warnings = []; // 気にしておくもの

  while (queue.length && pages.length < MAX_PAGES) {
    const url = queue.shift();
    const page = await ctx.newPage();
    const rec = { url, status: null, consoleErrors: [], pageErrors: [], failedRequests: [], overflow: null };
    page.on('console', (m) => {
      if (m.type() === 'error' && !ignored(m.text())) rec.consoleErrors.push(m.text().slice(0, 300));
    });
    page.on('pageerror', (e) => rec.pageErrors.push(String(e && e.message || e).slice(0, 300)));
    page.on('response', (r) => {
      const ru = r.url();
      if (r.status() >= 400 && ru !== url && !ignored(ru)) rec.failedRequests.push(`${r.status()} ${ru}`);
    });
    page.on('requestfailed', (r) => {
      const t = r.failure() && r.failure().errorText;
      if (t && !/ERR_ABORTED/.test(t) && !ignored(r.url())) rec.failedRequests.push(`${t} ${r.url()}`);
    });

    try {
      const resp = await page.goto(url, { waitUntil: 'load', timeout: 45000 });
      rec.status = resp ? resp.status() : null;
      await page.waitForTimeout(1500); // 遅れて動くスクリプトのエラーも拾う
      rec.overflow = await page.evaluate(() => {
        const w = document.documentElement.clientWidth;
        const sw = document.documentElement.scrollWidth;
        return sw > w + 4 ? { viewport: w, scrollWidth: sw } : null;
      });
      const links = await page.$$eval('a[href], link[rel=stylesheet][href], script[src], img[src], iframe[src]', (els) =>
        els.map((e) => e.href || e.src).filter(Boolean));
      for (const l of links) {
        if (!/^https?:/i.test(l)) continue;
        if (isInternal(l)) {
          const n = normalize(l);
          if (seen.has(n)) continue;
          seen.add(n);
          if (isPage(n)) queue.push(n); else assets.set(n, url);
        } else if (!externalLinks.has(l)) {
          externalLinks.set(l, url);
        }
      }
    } catch (e) {
      rec.pageErrors.push(`読み込み失敗: ${String(e.message).split('\n')[0]}`);
    }
    await page.close();
    pages.push(rec);

    if (rec.status && rec.status >= 400) errors.push({ kind: 'ページ切れ', url, detail: `HTTP ${rec.status}` });
    for (const d of rec.pageErrors) errors.push({ kind: 'JSエラー', url, detail: d });
    for (const d of rec.consoleErrors) {
      if (/Failed to load resource/.test(d)) continue; // failedRequests 側で詳しく出す
      errors.push({ kind: 'コンソールエラー', url, detail: d });
    }
    for (const d of [...new Set(rec.failedRequests)]) {
      const target = d.replace(/^\S+\s/, '');
      (isInternal(target) ? errors : warnings).push({ kind: '読み込み失敗', url, detail: d });
    }
    if (rec.overflow) warnings.push({ kind: 'スマホ幅のはみ出し', url, detail: `画面幅${rec.overflow.viewport}px → 横幅${rec.overflow.scrollWidth}px` });
  }

  // サイト内のファイル（画像・PDF・JSONなど）
  await Promise.all([...assets.entries()].map(async ([a, from]) => {
    try {
      let r = await ctx.request.head(a, { timeout: 20000 });
      if (r.status() === 405) r = await ctx.request.get(a, { timeout: 30000 });
      if (r.status() >= 400) errors.push({ kind: 'ファイル切れ', url: from, detail: `${r.status()} ${a}` });
    } catch (e) {
      errors.push({ kind: 'ファイル応答なし', url: from, detail: a });
    }
  }));

  // 外部リンク（相手のサイトの都合で落ちることもあるので「注意」扱い）
  if (CHECK_EXTERNAL) {
    const ext = [...externalLinks.entries()].slice(0, MAX_EXTERNAL);
    const req = ctx.request;
    const noResponse = new Map(); // ドメイン -> 件数
    const check = async (l) => {
      try {
        let r = await req.head(l, { timeout: 25000, maxRedirects: 5 });
        if (r.status() >= 400) r = await req.get(l, { timeout: 30000, maxRedirects: 5 });
        return r.status();
      } catch { return null; }
    };
    let i = 0;
    const worker = async () => {
      while (i < ext.length) {
        const [l, from] = ext[i++];
        let st = await check(l);
        if (st === null) st = await check(l); // 1回だけやり直す
        if (st === 404 || st === 410) warnings.push({ kind: '外部リンク切れ', url: from, detail: `${st} ${l}` });
        else if (st === null) { const h = new URL(l).hostname; noResponse.set(h, (noResponse.get(h) || 0) + 1); }
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker)); // 相手サイトに負担をかけないよう同時6件まで
    for (const [h, n] of [...noResponse.entries()].sort((a, b) => b[1] - a[1])) {
      warnings.push({ kind: '外部サイト応答なし', url: '(複数ページ)', detail: `${h}（${n}リンク）※海外からの接続を断るサイトもあるので、実際に開けるかは手元で確認` });
    }
  }
  await browser.close();

  const pageCount = pages.length;
  const result = {
    checkedAt: new Date().toISOString(),
    start: START,
    pagesChecked: pageCount,
    filesChecked: assets.size,
    externalLinksChecked: CHECK_EXTERNAL ? Math.min(externalLinks.size, MAX_EXTERNAL) : 0,
    truncated: queue.length > 0,
    errors,
    warnings,
  };
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'site-health.json'), JSON.stringify(result, null, 2));

  const short = (u) => { try { return decodeURI(u.replace(BASE.origin + ROOT_PATH, '/')); } catch { return u; } };
  const jst = new Date(Date.now() + 9 * 3600e3).toISOString().replace('T', ' ').slice(0, 16);
  let md = `## うきわメモ 点検レポート（${jst} JST）\n\n`;
  md += errors.length ? `**🔴 エラー ${errors.length}件**` : '**🟢 エラーなし**';
  md += ` ／ 注意 ${warnings.length}件 ／ ページ ${result.pagesChecked}・ファイル ${result.filesChecked}・外部リンク ${result.externalLinksChecked} を確認\n`;
  if (result.truncated) md += `\n※ 上限 ${MAX_PAGES} 件に達したため、一部のページは未確認です。\n`;
  const table = (title, list) => {
    if (!list.length) return '';
    let s = `\n### ${title}\n\n| 種類 | ページ | 内容 |\n|---|---|---|\n`;
    for (const x of list.slice(0, 150)) s += `| ${x.kind} | ${short(x.url)} | ${String(x.detail).replace(/\|/g, '\\|').replace(/\n/g, ' ')} |\n`;
    if (list.length > 150) s += `\n…ほか ${list.length - 150} 件（JSONを参照）\n`;
    return s;
  };
  md += table('エラー（直すべきもの）', errors);
  md += table('注意（念のため確認）', warnings);
  fs.writeFileSync(path.join(OUT_DIR, 'site-health.md'), md);
  console.log(md);
  process.exitCode = errors.length ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(2); });
