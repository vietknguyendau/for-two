// Release gate: syntax-check every script the app ships, including the inline app script.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import os from 'node:os'; import path from 'node:path';
const files = ['api/state.js', 'api/photo.js', 'api/_auth.js', 'api/track.js', 'track-sw.js', 'guides.js', 'hospital.js', 'grow.js', 'sw.js'].filter(f => fs.existsSync(f));
const html = fs.readFileSync('index.html', 'utf8') + (fs.existsSync('track.html') ? fs.readFileSync('track.html', 'utf8') : '');
const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const tmp = path.join(os.tmpdir(), 'for-two-inline-check.js');
let failed = 0;
for(const [i, code] of inline.entries()){ fs.writeFileSync(tmp, code); try{ execFileSync('node', ['--check', tmp], {stdio:'pipe'}); }catch(e){ failed++; console.error(`inline script ${i}:`, String(e.stderr)); } }
for(const f of files){ try{ execFileSync('node', ['--check', f], {stdio:'pipe'}); }catch(e){ failed++; console.error(f, String(e.stderr)); } }
// Guard against shipping secrets or debug hooks.
for(const f of ['index.html', ...files]){ const s = fs.readFileSync(f, 'utf8'); if(/KV_REST_API_TOKEN\s*[:=]\s*['"][A-Za-z0-9]/.test(s) || /APP_PIN\s*=\s*['"]/.test(s)){ failed++; console.error(`${f}: looks like a hard-coded secret`); } }
console.log(failed ? `check failed (${failed})` : `check passed: ${inline.length} inline script(s), ${files.length} files`);
process.exit(failed ? 1 : 0);
