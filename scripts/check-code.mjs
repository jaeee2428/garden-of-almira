#!/usr/bin/env node
/* =====================================================================
   scripts/check-code.mjs: fast checks that need no browser (a few seconds). Runs on every commit (scripts/hooks/pre-commit)
   and on GitHub for every push and pull request. Exit code 1 when anything is wrong.

     1. every game script and every worker module parses
     2. no code hidden behind an end-of-line // comment (it parses fine but silently does nothing; it has bitten us twice)
     3. every module and flower listed in public/js/boot.js exists, and every file there is listed
     4. no secrets in tracked files (the MANGOs client secret, tokens, private keys)
     5. no single file over its size limit (what the player downloads)
   ===================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const rel = f => path.relative(ROOT, f);
const problems = [];
const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, out); else out.push(p); } return out; };

// 1. parse
const isModule = f => /rig-worker\.js$/.test(f);                                                // runs beside the game as an ES module (avatar/autorig.js starts it)
const gameJs = [...walk(path.join(ROOT, 'public/js')), ...walk(path.join(ROOT, 'public/flowers'))].filter(f => f.endsWith('.js') && !isModule(f));
for (const f of gameJs) { try { new vm.Script(fs.readFileSync(f, 'utf8'), { filename: f }); } catch (e) { problems.push(`${rel(f)}: does not parse: ${e.message}`); } }
const workerJs = [...walk(path.join(ROOT, 'src')).filter(f => f.endsWith('.js')), ...walk(path.join(ROOT, 'public/js')).filter(isModule)];
const toolJs = [...walk(path.join(ROOT, 'tests')), ...walk(path.join(ROOT, 'scripts'))].filter(f => /\.m?js$/.test(f));
// 2b. nothing an iPhone cannot load: one regular expression with a lookbehind makes Safari before iOS 16.4 refuse the whole file (docs/architecture/MOBILE.md)
for (const f of gameJs) { const src = fs.readFileSync(f, 'utf8'); src.split('\n').forEach((l, n) => { if (/\(\?<[=!]/.test(l)) problems.push(`${rel(f)}:${n + 1}: a regular expression with a lookbehind (?<= or (?<! : older iPhones cannot load this file at all. Match forward instead.`); }); }
for (const f of toolJs) { try { execSync(`node --check ${JSON.stringify(f)}`, { stdio: ['pipe', 'pipe', 'pipe'] }); } catch (e) { problems.push(`${rel(f)}: does not parse: ${String(e.stderr || e.message).split('\n').find(l => /Error/.test(l)) || 'syntax error'}`); } }
for (const f of workerJs) { try { execSync(`node --check --input-type=module`, { input: fs.readFileSync(f), stdio: ['pipe', 'pipe', 'pipe'] }); } catch (e) { problems.push(`${rel(f)}: does not parse: ${String(e.stderr || e.message).split('\n').find(l => /Error/.test(l)) || 'syntax error'}`); } }

// 2. code after a // comment on the same line
const codeAfter = /[\w\])]\s+[A-Za-z_$][\w$]*\.[\w$.]+ = [\w$.]+[^;]*;\s*$|[;}{)]\s*[}){]|;\s*(const |let |if \(|for \(|return\b|[A-Za-z_$.[\]]+\s*\(|[A-Za-z_$.]+\s*\+?=[^=])/;
for (const f of [...gameJs, ...workerJs, ...toolJs]) {
  fs.readFileSync(f, 'utf8').split('\n').forEach((l, n) => {
    let i = l.indexOf('//');
    while (i !== -1) {
      const before = l.slice(0, i);
      const inString = (before.split("'").length - 1) % 2 || (before.split('"').length - 1) % 2 || (before.split('`').length - 1) % 2;
      if (!inString && before.trim() && !before.trimEnd().endsWith(':') && !before.endsWith('\\') && !/\/\*[^*]*$/.test(before)) {   // (a \/ in a regex is not a comment)   // a real comment start (not in a string, not a URL, not inside /* */)
        if (codeAfter.test(l.slice(i + 2))) problems.push(`${rel(f)}:${n + 1}: code after a // comment (it will never run). Put the comment in /* */ or on its own line.`);
        break;
      }
      i = l.indexOf('//', i + 2);
    }
  });
}

// 3. boot.js manifest
const boot = fs.readFileSync(path.join(ROOT, 'public/js/boot.js'), 'utf8');
const listed = [...boot.slice(boot.indexOf('const MODULES = ['), boot.indexOf('];', boot.indexOf('const MODULES = ['))).matchAll(/'([a-z0-9/_.-]+)'/gi)].map(m => m[1]);
const extra = [...boot.matchAll(/MODULES\.push\('([a-z0-9/_.-]+)'\)/gi)].map(m => m[1]);
for (const m of [...listed, ...extra]) if (!fs.existsSync(path.join(ROOT, 'public/js', m + '.js'))) problems.push(`public/js/boot.js lists '${m}' but public/js/${m}.js does not exist`);
const flowers = (boot.match(/const FLOWERS = \[(.*?)\];/) || ['', ''])[1].match(/'([a-z]+)'/g)?.map(s => s.slice(1, -1)) || [];
for (const id of flowers) for (const part of ['card.js', 'model.js']) if (!fs.existsSync(path.join(ROOT, 'public/flowers', id, part))) problems.push(`flower '${id}' is listed in boot.js but public/flowers/${id}/${part} is missing`);
const loadedElsewhere = new Set(['boot', 'landscape', 'trouble', 'cloud-save', 'avatar/rig-worker']);                                       // loaded straight from index.html
for (const f of walk(path.join(ROOT, 'public/js')).filter(f => f.endsWith('.js'))) {
  const id = rel(f).replace(/^public\/js\//, '').replace(/\.js$/, '');
  if (!listed.includes(id) && !extra.includes(id) && !loadedElsewhere.has(id) && !boot.includes(`'${id}'`)) problems.push(`public/js/${id}.js is never loaded (add it to MODULES in public/js/boot.js, or delete it)`);
}

// 4. secrets in tracked files
const tracked = execSync('git ls-files', { cwd: ROOT }).toString().split('\n').filter(Boolean).filter(f => !f.startsWith('public/vendor/') && !/\.(png|jpe?g|glb|gltf|bin|woff2?|ico|webp|gif|mp3|ogg|wav)$/i.test(f));
const SECRET = [
  // a written-out value, as in a .dev.vars line or a quoted value in code (not a variable name, not the placeholder)
  [/MANGOS_CLIENT_SECRET\s*(=\s*(?!put-the-secret-here|your-|<|\$)[^\s'"]{6,}|[:=]\s*["'](?!put-the-secret-here|your-)[^"']{6,}["'])/, 'a MANGOs client secret'],
  [/-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/, 'a private key'],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, 'a GitHub token'],
  [/\b(?:cf|CF)?_?API_?TOKEN\s*[=:]\s*["']?[A-Za-z0-9_-]{30,}/, 'an API token'],
  [/Authorization:\s*Basic\s+[A-Za-z0-9+/=]{24,}/, 'Basic client credentials'],
];
for (const f of tracked) {
  let text; try { text = fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { continue; }
  text.split('\n').forEach((line, n) => {
    if (/\/\/ fake secret/.test(line)) return;                                            // made-up values in tests say so on the line
    for (const [re, what] of SECRET) if (re.test(line)) problems.push(`${f}:${n + 1}: looks like it contains ${what}. Secrets go in Cloudflare (or .dev.vars, which git ignores), never in the repo.`);
  });
}
for (const f of ['.dev.vars', '.env']) if (tracked.includes(f)) problems.push(`${f} is tracked by git: remove it (git rm --cached ${f}); it holds secrets`);

// 5. file sizes (what a player downloads)
const LIMIT = { '.js': 400 * 1024, '.css': 120 * 1024, '.glb': 12 * 1024 * 1024, '.gltf': 4 * 1024 * 1024, '.png': 2.5 * 1024 * 1024, '.jpg': 1.5 * 1024 * 1024, '.woff2': 200 * 1024 };
for (const f of walk(path.join(ROOT, 'public'))) {
  const r = rel(f); if (r.startsWith('public/vendor/') || r.startsWith('public/__test/') || r.includes('/renders/')) continue;
  const lim = LIMIT[path.extname(f).toLowerCase()]; const size = fs.statSync(f).size;
  if (lim && size > lim) problems.push(`${r}: ${(size / 1024 / 1024).toFixed(2)} MB is over the ${(lim / 1024 / 1024).toFixed(2)} MB limit for ${path.extname(f)} files (players download it)`);
}

if (problems.length) { console.error(`✗ ${problems.length} problem(s):\n  ` + problems.join('\n  ')); process.exit(1); }
console.log(`✓ code checks pass (${gameJs.length} game scripts, ${workerJs.length} worker modules, ${listed.length} modules in boot.js, ${tracked.length} files scanned for secrets)`);
