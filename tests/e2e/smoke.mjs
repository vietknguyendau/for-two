// End-to-end smoke test of the critical family workflows. Run: npm run test:e2e
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');   // installed globally where the test runs
import { startServer } from './server.mjs';
const srv = await startServer();
const results = []; let failed = 0;
const check = (name, ok) => { results.push(`${ok ? '✓' : '✗'} ${name}`); if(!ok) failed++; };
const seed = (who, extra = {}) => JSON.stringify({meta:{settings:{name:'Christina', dueDate: new Date(Date.now() + 86400000).toISOString().slice(0,10)}, hospital:{done:{}, custom:[], prefs:{}, prefNotes:'', info:{}}, ...extra}, days:{}});
const browser = await chromium.launch();
async function phone(who, extra){
  const ctx = await browser.newContext({ viewport: {width: 390, height: 900} });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e))); pg.on('dialog', d => d.accept(d.type() === 'prompt' ? 'DELETE' : undefined));
  await pg.addInitScript(([s, w]) => { if(!localStorage.getItem('for-two-v2')){ localStorage.setItem('for-two-v2', s); localStorage.setItem('for-two-who', w); } }, [seed(who, extra), who]);
  await pg.goto(srv.url); await pg.waitForTimeout(400);
  return { pg, errors, ctx };
}
try{
  const V = await phone('Viet', { hospital:{done:{'c:baby:carseat':'x'}, custom:[], prefs:{}, prefNotes:'', info:{hospital:'Southdale'}} });
  const C = await phone('Christina', { questions:[{id:'q1', text:'Christina question', done:false}] });
  for(const P of [V, C]){ await P.pg.fill('#pin-in', srv.pin); await P.pg.click('#pin-go'); await P.pg.waitForTimeout(1200); }
  check('sync pill shows Synced only after the server confirms', /Synced/.test(await V.pg.textContent('#syncpill')));
  await V.pg.evaluate('pull()'); await V.pg.waitForTimeout(600);
  check('first sync merges data from both phones', await V.pg.evaluate("state.meta.questions.some(q => q.text === 'Christina question') && H().done['c:baby:carseat']"));
  check('go time readiness card is on Today', await V.pg.isVisible('[data-laborstart="water"]'));
  await V.pg.click('[data-jump="instr"]'); await V.pg.waitForTimeout(200);
  check('readiness row jumps to the OB instructions field', await V.pg.evaluate("document.activeElement === document.querySelector('[data-hinfo=\"provInstr\"]')"));
  await V.pg.fill('[data-hinfo="provInstr"]', 'Call when water breaks'); await V.pg.press('[data-hinfo="provInstr"]', 'Tab');
  await V.pg.click('nav [data-tab="today"]'); await V.pg.click('[data-laborstart="contractions"]'); await V.pg.waitForTimeout(1500);
  check('OB instructions show first in go time', (await V.pg.textContent('#app')).includes('Your OB’s instructions: Call when water breaks'));
  await C.pg.evaluate('pull()'); await C.pg.waitForTimeout(800);
  check('labor mode appears on the other phone', (await C.pg.textContent('#app')).includes('Labor started'));
  await V.pg.click('[data-lbundo]'); await V.pg.waitForTimeout(200);
  check('undo clears go time', await V.pg.evaluate('state.meta.labor === null'));
  await V.pg.click('[data-laborstart="water"]'); await V.pg.click('[data-lbborn]'); await V.pg.waitForTimeout(200);
  check('Xander is here opens the birth form', await V.pg.isVisible('#birth-form'));
  await V.pg.fill('[data-bf="lb"]', '7'); await V.pg.fill('[data-bf="oz"]', '9'); await V.pg.click('[data-bfdel="vaginal"]');
  await V.pg.fill('[data-bf="story"]', 'Born after a long night'); await V.pg.click('[data-bfsave]'); await V.pg.waitForTimeout(300);
  const born = await V.pg.evaluate("({b: bornKey(), w: birthWeight(), labor: state.meta.labor, log: !!state.meta.laborLog, d: H().info.birthDelivery})");
  check('birth saves date, weight and delivery, and keeps labor history', !!born.b && Math.abs(born.w - (7 + 9/16)) < 0.01 && born.labor === null && born.log && born.d === 'vaginal');
  await V.pg.click('[data-bfedit]'); await V.pg.fill('[data-bf="oz"]', '10'); await V.pg.click('[data-bfsave]');
  check('birth details can be corrected', Math.abs(await V.pg.evaluate('birthWeight()') - (7 + 10/16)) < 0.01);
  await V.pg.click('[data-feedstart="L"]'); await V.pg.waitForTimeout(1200); await V.pg.click('[data-feedstop]'); await V.pg.waitForTimeout(1500);
  await C.pg.evaluate('pull()'); await C.pg.waitForTimeout(800);
  check('a feed logged on one phone shows on the other', await C.pg.evaluate("recentFeeds().length === 1"));
  // P1: help request, handoff, household, visitors
  await C.pg.evaluate('pull()'); await C.pg.waitForTimeout(600); await C.pg.click('nav [data-tab="today"]');
  await C.pg.evaluate("lsSet(LS_WHO,'Christina')"); await C.pg.click('[data-reqask="water"]'); await C.pg.waitForTimeout(1500);
  await V.pg.evaluate('pull()'); await V.pg.waitForTimeout(800); await V.pg.click('nav [data-tab="today"]');
  check('Christina’s request shows on Viet’s phone', (await V.pg.textContent('#app')).includes('Christina needs'));
  await V.pg.click('[data-reqack]'); await V.pg.click('[data-reqdone]'); await V.pg.waitForTimeout(1500);
  await C.pg.evaluate('pull()'); await C.pg.waitForTimeout(800);
  check('request marked done on both phones', await C.pg.evaluate('openRequests().length === 0'));
  await V.pg.click('[data-hotake]'); await V.pg.click('[data-hostart]'); await V.pg.fill('#ho-note', 'Fed at 2, he likes the swaddle'); await V.pg.click('[data-hogo]'); await V.pg.waitForTimeout(1500);
  await C.pg.evaluate('pull()'); await C.pg.waitForTimeout(800);
  check('handoff with note reaches the other phone', await C.pg.evaluate("state.meta.caregiver && state.meta.caregiver.who === 'Christina' && state.meta.caregiver.note.includes('swaddle')"));
  await V.pg.click('[data-hhdone="water"]');
  check('household task checks off', await V.pg.evaluate("hhDoneNow(hhTasks().find(t => t.id === 'water'))"));
  await V.pg.click('nav [data-tab="more"]'); await V.pg.click('nav [data-tab="more"]'); await V.pg.fill('#v-name', 'Grandma'); await V.pg.click('[data-vadd]');
  check('visitor added', await V.pg.evaluate("state.meta.visitors.some(v => v.name === 'Grandma')"));
  // P1b: night mode, recovery privacy, dogs
  await V.pg.click('nav [data-tab="today"]'); await V.pg.click('[data-night="1"]');
  await V.pg.click('[data-ntcare="wet"]'); await V.pg.click('[data-feedstart="L"]'); await V.pg.click('[data-feedstop]');
  check('night mode logs a diaper and a feed', await V.pg.evaluate("nightOn && recentFeeds(1).length >= 2 && day(todayKey()).care.some(c => c.type === 'wet')"));
  await V.pg.click('[data-night="0"]');
  await C.pg.click('nav [data-tab="today"]'); await C.pg.click('[data-recnew]'); await C.pg.click('[data-recfeel="ok"]'); await C.pg.click('[data-recneed="Sleep"]');
  await C.pg.fill('#rec-pain', '4'); await C.pg.fill('#rec-note', 'private note xyz'); await C.pg.click('[data-recsave]'); await C.pg.waitForTimeout(1500);
  await V.pg.evaluate('pull()'); await V.pg.waitForTimeout(800);
  const vState = await V.pg.evaluate('JSON.stringify(state)');
  check('Viet sees only what Christina shared', vState.includes('"Sleep"') && !vState.includes('private note xyz') && (await V.pg.textContent('#app')).includes('checked in'));
  const server = await fetch(srv.url.replace(/\/$/, '') + '/api/state', {headers: {'x-app-pin': srv.pin}}).then(r => r.text());
  check('private recovery notes never reach the server', server.includes('"Sleep"') && !server.includes('private note xyz'));
  await V.pg.click('nav [data-tab="more"]'); await V.pg.click('[data-dogprep="never"]');
  check('dog checklist saves', await V.pg.evaluate('state.meta.dogs.done.never === true'));
  // P2/P3: admin, calendar, records, memories, fund
  await V.pg.fill('#lv-cs', new Date().toISOString().slice(0,10)); await V.pg.press('#lv-cs', 'Tab'); await V.pg.waitForTimeout(150);
  await V.pg.fill('#ins-days', '31'); await V.pg.press('#ins-days', 'Tab'); await V.pg.waitForTimeout(150);
  check('leave date and plan days save', await V.pg.evaluate("!!state.meta.admin.leave.cStart && state.meta.admin.insDays === 31"));
  const ics = await V.pg.evaluate('buildIcs()');
  check('calendar file includes the insurance deadline', ics.text.includes('BEGIN:VCALENDAR') && ics.text.includes('health insurance'));
  await V.pg.click('[data-recform="shot"]'); await V.pg.fill('#hr-title', 'Hep B'); await V.pg.click('[data-recadd]');
  await V.pg.click('[data-memnew]'); await V.pg.fill('#mm-title', 'First bath'); await V.pg.fill('#mm-text', 'He hated it'); await V.pg.click('[data-memsave]');
  await V.pg.fill('#fd-name', 'MN 529'); await V.pg.click('[data-fundadd]'); await V.pg.click('[data-fundm="500"]');
  await V.pg.waitForTimeout(1500); await C.pg.evaluate('pull()'); await C.pg.waitForTimeout(800);
  check('records, memories and fund sync to the other phone', await C.pg.evaluate("state.meta.records.some(r => r.title === 'Hep B') && state.meta.memories.some(m => m.title === 'First bath') && state.meta.fund.monthly === 500"));
  check('fund math matches the formula', await V.pg.evaluate("Math.abs(fv(1000, 250, 6, 12) - (1000*Math.pow(1.005,12) + 250*(Math.pow(1.005,12)-1)/0.005)) < 0.01 && fv(0, 100, 0, 12) === 1200"));
  await V.pg.click('[data-book="1"]');
  check('memory book opens', (await V.pg.textContent('#app')).includes('He hated it')); await V.pg.click('[data-book="0"]');
  check('birth text asks family to keep it private', await V.pg.evaluate("familyTexts().find(t => t.id === 'born').text.includes('hold off on posting') && familyTexts().find(t => t.id === 'born').text.includes('no calls or texts')"));
  // Family tracker
  await V.pg.evaluate("trackApi({action:'new', mom: momName(), baby:'Xander'}).then(() => trackSet(3, true))"); await V.pg.waitForTimeout(800);
  const link = await V.pg.evaluate('trackUrl()');
  const fam = await V.ctx.newPage(); await fam.goto(link); await fam.waitForTimeout(800);
  const famText = await fam.textContent('body');
  check('family tracker link shows the stage', famText.includes('Xander Tracker') && famText.includes('In the delivery room'));
  // Headless Chromium always reports notifications as blocked; stand in for the phone's permission and push service.
  await fam.addInitScript(() => {
    let perm = 'default';
    Object.defineProperty(Notification, 'permission', {get: () => perm});
    Notification.requestPermission = async () => (perm = 'granted');
    Object.defineProperty(PushManager.prototype, 'subscribe', {value: async () => ({endpoint:'https://push.example/test-phone', toJSON(){ return {endpoint:this.endpoint, keys:{p256dh:'BPk', auth:'au'}}; }})});
    Object.defineProperty(PushManager.prototype, 'getSubscription', {value: async () => null});
  });
  await fam.reload(); await fam.waitForTimeout(800);
  await fam.click('[data-bell="on"]', {timeout: 5000}); await fam.waitForTimeout(1500);
  check('family can turn on alerts', (await fam.textContent('body')).includes('Alerts are on'));
  await V.pg.evaluate("trkAt = 0; trackApi({action:'get'})"); await V.pg.waitForTimeout(400);
  check('app shows how many phones get alerts', await V.pg.evaluate('trk.alerts === 1'));
  check('tracker never mentions labor starting', !famText.includes('in labor') && !famText.includes('Prep') && !famText.includes('Order placed') && !famText.includes('Any day now'));
  check('tracker page shows nothing private', !famText.includes('private note') && !famText.includes('Hep B'));
  await V.pg.evaluate("trk.on = true; tab='today'; render()");
  await V.pg.evaluate("trackApi({action:'post', text:'6 cm and doing great', photo:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ'})"); await V.pg.waitForTimeout(400);
  await V.pg.evaluate("trackApi({action:'album', url:'https://photos.app.goo.gl/example'})"); await V.pg.waitForTimeout(400);
  await fam.reload(); await fam.waitForTimeout(1200);
  check('family sees the posted update and album button', (await fam.textContent('body')).includes('6 cm and doing great') && (await fam.textContent('body')).includes('See the photos'));
  await fam.click('.post [data-react$="|💙"]'); await fam.waitForTimeout(600);
  check('family can react to an update', (await fam.textContent('.post .reacts')).includes('1'));
  await V.pg.evaluate("trkAt = 0; trackApi({action:'get'}).then(() => render())"); await V.pg.waitForTimeout(500);
  check('parents see the reaction count', await V.pg.evaluate("Object.values(trk.reactions || {}).some(r => r['💙'] === 1)"));
  check('update photo loads for family', await fam.evaluate("!!document.querySelector('img[data-ph]') && (document.querySelector('img[data-ph]').getAttribute('src') || '').startsWith('data:image/')"));
  await V.pg.evaluate('trackSet(4, true)'); await fam.reload(); await fam.waitForTimeout(800);
  check('tracker shows he’s here', (await fam.textContent('body')).includes('Xander is here'));
  await V.pg.evaluate('trackSet(6, true)'); await fam.reload(); await fam.waitForTimeout(800);
  check('ready for visitors shows the health asks', (await fam.textContent('body')).includes('Ready for visitors') && (await fam.textContent('body')).includes('wear a mask'));
  await V.pg.evaluate("trackApi({action:'off'})"); await V.pg.waitForTimeout(300); await fam.reload(); await fam.waitForTimeout(800);
  check('turned-off link stops working', (await fam.textContent('body')).includes('isn’t active'));
  // Contractions: add a missed one, edit one
  await V.pg.click('nav [data-tab="body"]'); await V.pg.waitForTimeout(200);
  const ctBefore = await V.pg.evaluate('state.meta.contractions.length');
  await V.pg.click('[data-ctadd]'); await V.pg.fill('#ct-min', '1'); await V.pg.fill('#ct-sec', '10'); await V.pg.click('[data-ctsave="new"]');
  check('missed contraction added with its length', await V.pg.evaluate(`state.meta.contractions.length === ${ctBefore} + 1 && state.meta.contractions.some(c => c.added && c.end - c.start === 70000)`));
  await V.pg.click('[data-ctedit]'); await V.pg.fill('#ct-min', '0'); await V.pg.fill('#ct-sec', '45'); await V.pg.click('[data-ctsave]:not([data-ctsave="new"])');
  check('contraction length edited', await V.pg.evaluate('state.meta.contractions.some(c => c.end && c.end - c.start === 45000)'));
  // Contraction sessions
  await V.pg.evaluate("const n = Date.now(); state.meta.contractions = [{id:'s1a', start:n-900000, end:n-840000}, {id:'s1b', start:n-600000, end:n-540000}]; state.meta.ctBreaks = []; touchMeta(); tab='body'; render()");
  await V.pg.click('[data-ctend]'); await V.pg.waitForTimeout(150);
  check('ended session moves to past sessions', await V.pg.evaluate("!ctActive() && ctSessions().length === 1") && (await V.pg.textContent('#app')).includes('Past sessions'));
  await V.pg.click('#ct-btn'); await V.pg.waitForTimeout(100); await V.pg.click('#ct-btn');
  check('next tap starts a new session and keeps the old one', await V.pg.evaluate("ctSessions().length === 2 && ctSession().length === 1 && ctActive()"));
  await V.pg.click('[data-ctopen="s1a"]'); await V.pg.fill('#ct-note', 'Sent home from triage'); await V.pg.press('#ct-note', 'Tab'); await V.pg.waitForTimeout(1500);
  await C.pg.evaluate('pull()'); await C.pg.waitForTimeout(800);
  check('session note and split sync to the other phone', await C.pg.evaluate("(state.meta.ctNotes || {}).s1a === 'Sent home from triage' && ctSessions().length === 2"));
  await V.pg.evaluate("window.confirm = () => true; ctOpen='s1a'; render()");
  await V.pg.click('[data-ctsessdel="s1a"]', {timeout: 5000}); await V.pg.waitForTimeout(150);
  check('a past session can be deleted', await V.pg.evaluate("ctSessions().length === 1 && !state.meta.contractions.some(c => c.id === 's1a')"));
  check('a local snapshot exists for today', await V.pg.evaluate("snapshots().length >= 1"));
  await V.pg.evaluate("sync.mode = 'offline'; updateSyncPill()");
  check('offline is shown honestly', /Offline/.test(await V.pg.textContent('#syncpill')));
  for(const P of [V, C]) check(`no page errors on ${P === V ? 'Viet' : 'Christina'}’s phone`, P.errors.length === 0) || null;
  if(V.errors.length || C.errors.length) console.log(V.errors, C.errors);
}catch(e){ failed++; results.push('✗ crashed: ' + e.message); }
await browser.close(); srv.close();
console.log(results.join('\n')); console.log(failed ? `\n${failed} failed` : `\nall ${results.length} passed`);
process.exit(failed ? 1 : 0);
