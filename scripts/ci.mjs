// Every quality check of the site in one run, with a report. The pull request workflow (.github/workflows/quality.yml) runs it, and so can you
// before you push: node scripts/ci.mjs (needs jsdom: npm install --no-save --no-package-lock jsdom@26)
// It rebuilds the site, so commit first: a file that differs from the commit afterwards means the pages were not rebuilt
// before the commit, or were edited by hand and the build overwrote it.
// Not covered: listing pages (listings/), which the hourly workflow builds from the listing sheet; their content is still checked.
// Options: --report <file> writes the report as Markdown, --diff <file> writes the full difference as a patch. Exit code 1 when a check fails.
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const opt = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const run = (cmd, args) => { const r = spawnSync(cmd, args, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 }); return { ok: r.status === 0, out: ((r.stdout || '') + (r.stderr || '')).trim() }; };
const node = (s, ...a) => run(process.execPath, [path.join('scripts', s), ...a]);
const git = (...a) => run('git', ['-c', 'core.quotepath=off', ...a]).out;
const lines = (t, re) => t.split('\n').filter(l => re.test(l));

const before = git('status', '--porcelain');
if (before) console.log('note: there are uncommitted changes, so they show up under "generated files" too\n');

const results = [];
/* detail = the lines worth reading in the report, warn = things to look at that do not fail the run */
const step = (name, r, { detail = lines(r.out, /ERROR|Error|failed/), warn = lines(r.out, /^warning/), note = r.out.split('\n').pop() } = {}) => {
  results.push({ name, ok: r.ok, detail: r.ok ? [] : detail.length ? detail : r.out.split('\n').slice(-15), warn, note });
  console.log(`${r.ok ? 'ok    ' : 'FAILED'} ${name}: ${note}`);
  for (const l of [...results.at(-1).detail, ...warn].slice(0, 200)) console.log('       ' + l);
};

step('JavaScript 語法', node('check-js.mjs'));
step('建案資料驗證', node('check-properties.mjs'), { note: '' });
step('電子書網頁與 PDF 版本', node('check-ebooks.mjs'));

const build = node('build-all.mjs', '--no-check');
step('完整網站建置', build, { detail: build.out.split('\n').slice(-15), warn: lines(build.out, /change it by hand|not in data\/properties/), note: (build.out.match(/^sitemap: .*$/m) || [''])[0] });

if (build.ok) {
  const missing = +(build.out.match(/\((\d+) texts without English in all\)/) || [0, NaN])[1];
  step('英文翻譯完整', { ok: missing === 0, out: '' }, { detail: lines(build.out, /text\(s\) without English/), warn: [], note: `${missing} texts without English` });

  const changed = git('status', '--porcelain').split('\n').filter(Boolean);
  const patch = git('diff', '--no-ext-diff', 'HEAD');
  if (opt('--diff')) fs.writeFileSync(opt('--diff'), patch + '\n');
  step('產生的檔案與提交版本一致', { ok: !changed.length, out: '' }, { warn: [], note: `${changed.length} files differ`,
    detail: changed.length ? ['重新建置後，下列檔案和提交的版本不同。請先合併最新的 main，執行 node scripts/build-all.mjs，再提交產生的檔案。', '如果是手動改了產生出來的頁面，請改到來源檔（data/、scripts/、js/i18n/src/），否則下次建置會被蓋掉。', '',
      ...changed.slice(0, 40), ...(changed.length > 40 ? [`... 還有 ${changed.length - 40} 個檔案`] : []), '',
      ...patch.split('\n').filter(l => /^(diff|[-+])/.test(l)).slice(0, 40).map(l => l.length > 220 ? l.slice(0, 220) + ' ...' : l)] : [] });

  step('Sitemap 與 llms.txt', node('check-sitemap.mjs'));
  step('GA4 事件與追蹤規格', node('check-tracking.mjs'));
  step('GA4 事件實際執行（模擬 CRM）', node('test-tracking.mjs'));
  step('資料、中英文、FAQ 與投報一致性', node('check-consistency.mjs'));
}

const failed = results.filter(r => !r.ok), warns = results.flatMap(r => r.warn);
const fence = a => '```text\n' + a.join('\n').replace(/```/g, "'''") + '\n```';
const md = ['<!-- site-quality -->', `## 網站品質檢查：${failed.length ? `${failed.length} 項未通過` : '全部通過'}`, '',
  '| 檢查項目 | 結果 | 說明 |', '|---|---|---|', ...results.map(r => `| ${r.name} | ${r.ok ? '通過' : '**未通過**'} | ${r.note.replace(/\|/g, '\\|').slice(0, 200)} |`), '',
  ...(build.ok ? [] : ['建置失敗，後面的檢查沒有執行。', '']),
  ...failed.flatMap(r => [`### ${r.name}`, '', fence([...r.detail.slice(0, 90), ...(r.detail.length > 90 ? [`... 還有 ${r.detail.length - 90} 行，完整內容在這次執行的紀錄裡`] : [])]), '']),
  ...(warns.length ? [`<details><summary>${warns.length} 則提醒（不影響通過，需要人工看過）</summary>`, '', fence(warns.slice(0, 80)), '', '</details>', ''] : [])].join('\n');
/* GitHub takes at most 65,536 characters in a comment */
if (opt('--report')) fs.writeFileSync(opt('--report'), md.length > 60000 ? md.slice(0, 60000) + '\n```\n\n（內容過長，其餘在這次執行的紀錄裡）\n' : md);
console.log(failed.length ? `\n${failed.length} of ${results.length} checks failed` : `\nall ${results.length} checks passed, ${warns.length} warnings`);
process.exit(failed.length ? 1 : 0);
