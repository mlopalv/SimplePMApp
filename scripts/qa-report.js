#!/usr/bin/env node
/*
 * QA report generator.
 *   npm run qa:report -- F1
 * Runs every automated test (Vitest in each workspace, then Playwright E2E) and writes
 * docs/testing/<FEATURE>-qa-report.md listing each test, its result and the acceptance criteria it covers.
 * Test names mention criteria as "(F1-3)"; the criteria table is read from docs/features/<FEATURE>-*.md.
 * Exits with code 1 if any test failed (the report is written either way).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = path.join(ROOT, '.qa-tmp');
const feature = (process.argv[2] || '').toUpperCase();
if (!/^F\d+$/.test(feature)) {
  console.error('Usage: npm run qa:report -- F<number>   (e.g. npm run qa:report -- F1)');
  process.exit(2);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n) => String(n).padStart(2, '0');
const now = new Date();
const stamp = `${pad(now.getDate())}-${MONTHS[now.getMonth()]}, ${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', shell: true, ...opts, env: { ...process.env, FORCE_COLOR: '', NO_COLOR: '1', ...opts.env } });
  return { code: res.status, out: `${res.stdout || ''}${res.stderr || ''}` };
}
const git = (...args) => run('git', args).out.trim();
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const criteriaIn = (text) => [...new Set(text.match(new RegExp(`\\b${feature}-\\d+\\b`, 'g')) || [])];

// ---------- 1. Unit / API / component tests (Vitest, per workspace) ----------
rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });
const workspaces = [
  { dir: 'shared', level: 'Unit (shared)' },
  { dir: 'server', level: 'Server (unit + API)' },
  { dir: 'client', level: 'Client (components)' },
];
const results = []; // { level, file, name, status, criteria }
const levelSummary = [];

for (const ws of workspaces) {
  const out = path.join(TMP, `${ws.dir}.json`);
  console.log(`Running ${ws.level} tests…`);
  run('npx', ['vitest', 'run', '--reporter=json', `--outputFile="${out}"`], { cwd: path.join(ROOT, ws.dir) });
  if (!existsSync(out)) { levelSummary.push({ level: ws.level, error: 'test run did not produce results' }); continue; }
  const json = JSON.parse(readFileSync(out, 'utf8'));
  const counts = { passed: 0, failed: 0, skipped: 0 };
  for (const file of json.testResults) {
    for (const t of file.assertionResults) {
      const status = t.status === 'passed' ? 'passed' : t.status === 'failed' ? 'failed' : 'skipped';
      counts[status]++;
      const name = [...t.ancestorTitles, t.title].join(' › ');
      results.push({ level: ws.level, file: rel(file.name), name, status, criteria: criteriaIn(name) });
    }
  }
  levelSummary.push({ level: ws.level, ...counts });
}

// ---------- 2. End-to-end tests (Playwright, against a fresh build) ----------
console.log('Building client for E2E…');
const build = run('npm', ['run', 'build']);
if (build.code !== 0) {
  levelSummary.push({ level: 'End-to-end (browser)', error: 'client build failed' });
} else {
  console.log('Running End-to-end tests…');
  const out = path.join(TMP, 'e2e.json');
  run('npx', ['playwright', 'test', '--reporter=json'], { env: { PLAYWRIGHT_JSON_OUTPUT_NAME: out } });
  if (!existsSync(out)) {
    levelSummary.push({ level: 'End-to-end (browser)', error: 'test run did not produce results' });
  } else {
    const json = JSON.parse(readFileSync(out, 'utf8'));
    const counts = { passed: 0, failed: 0, skipped: 0 };
    const walk = (suite, titles) => {
      const here = suite.file && !suite.title.endsWith('.js') ? [...titles, suite.title] : titles;
      for (const spec of suite.specs || []) {
        const last = spec.tests?.[0]?.results?.at(-1)?.status;
        const status = spec.tests?.[0]?.status === 'skipped' ? 'skipped' : spec.ok && last === 'passed' ? 'passed' : 'failed';
        counts[status]++;
        const name = [...here, spec.title].join(' › ');
        results.push({ level: 'End-to-end (browser)', file: `e2e/${spec.file}`, name, status, criteria: criteriaIn(name) });
      }
      for (const child of suite.suites || []) walk(child, here);
    };
    for (const s of json.suites) walk(s, []);
    levelSummary.push({ level: 'End-to-end (browser)', ...counts });
  }
}
rmSync(TMP, { recursive: true, force: true });

// ---------- 3. Acceptance criteria coverage ----------
const featureDoc = readdirSync(path.join(ROOT, 'docs', 'features')).find((f) => f.startsWith(`${feature}-`));
const criteria = [];
if (featureDoc) {
  for (const line of readFileSync(path.join(ROOT, 'docs', 'features', featureDoc), 'utf8').split(/\r?\n/)) {
    const m = new RegExp(`^\\|\\s*(${feature}-\\d+)\\s*\\|(.*?)\\|(.*?)\\|`).exec(line);
    if (m) criteria.push({ id: m[1], text: m[2].trim(), how: m[3].trim() });
  }
}

// ---------- 4. Write the report ----------
const total = results.length;
const failed = results.filter((r) => r.status === 'failed').length;
const skipped = results.filter((r) => r.status === 'skipped').length;
const runErrors = levelSummary.filter((l) => l.error);
const verdict = failed === 0 && runErrors.length === 0 && total > 0 ? 'PASS' : 'FAIL';
const commit = git('rev-parse', '--short', 'HEAD') || '(no commit)';
const dirty = git('status', '--porcelain') !== '';
const version = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
const icon = { passed: '✅', failed: '❌', skipped: '⏭️' };
const esc = (s) => String(s).replace(/\|/g, '\\|');

const lines = [
  `# ${feature} QA report`,
  '',
  `**Result: ${verdict === 'PASS' ? '✅ PASS' : '❌ FAIL'}**: ${total - failed - skipped} of ${total} automated tests passed${failed ? `, ${failed} failed` : ''}${skipped ? `, ${skipped} skipped` : ''}.`,
  '',
  '| | |',
  '|---|---|',
  `| Generated | ${stamp} |`,
  `| App version | ${version} |`,
  `| Code tested | commit \`${commit}\`${dirty ? ' plus uncommitted changes' : ''} |`,
  `| Node.js | ${process.version} |`,
  `| Command | \`npm run qa:report -- ${feature}\` |`,
  '',
  '## Summary by level',
  '',
  '| Level | Passed | Failed | Skipped |',
  '|---|---|---|---|',
  ...levelSummary.map((l) => (l.error ? `| ${l.level} | ❌ ${l.error} | | |` : `| ${l.level} | ${l.passed} | ${l.failed} | ${l.skipped} |`)),
  '',
];

if (criteria.length) {
  lines.push('## Acceptance criteria coverage', '', '| Criterion | Description | Automated tests | Result |', '|---|---|---|---|');
  for (const c of criteria) {
    const covering = results.filter((r) => r.criteria.includes(c.id));
    const manual = /manual/i.test(c.how);
    const result = /qa run/i.test(c.how) ? (verdict === 'PASS' ? '✅ this report' : '❌ this report')
      : covering.length
      ? (covering.every((r) => r.status === 'passed') ? '✅' : '❌') + (manual ? ' + manual checklist' : '')
      : manual ? 'Manual checklist' : '⚠️ no test found';
    lines.push(`| ${c.id} | ${esc(c.text)} | ${covering.length} | ${result} |`);
  }
  lines.push('');
}

lines.push('## All automated tests', '');
for (const level of levelSummary.map((l) => l.level)) {
  const rows = results.filter((r) => r.level === level);
  if (!rows.length) continue;
  lines.push(`### ${level}`, '', '| # | Test | File | Criteria | Result |', '|---|---|---|---|---|');
  rows.forEach((r, i) => lines.push(`| ${i + 1} | ${esc(r.name)} | \`${r.file}\` | ${r.criteria.join(', ') || '-'} | ${icon[r.status]} |`));
  lines.push('');
}
lines.push('## Manual tests', '', `See [${feature}-manual-checklist.md](${feature}-manual-checklist.md) for the manual checks and the sign-off.`, '');

const reportPath = path.join(ROOT, 'docs', 'testing', `${feature}-qa-report.md`);
mkdirSync(path.dirname(reportPath), { recursive: true });
writeFileSync(reportPath, lines.join('\n'));
console.log(`\n${verdict}: ${total - failed - skipped}/${total} passed. Report written to ${rel(reportPath)}`);
process.exit(verdict === 'PASS' ? 0 : 1);
