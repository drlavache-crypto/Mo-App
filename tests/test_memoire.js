// Tests MoApp v3.3 — mémoire fiable + parcours principaux (Chrome réel)
const { chromium } = require('playwright');
const URL = process.env.MOAPP_URL || 'http://127.0.0.1:8765/index.html';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  OK  ', m); } else { fail++; console.log('  ECHEC', m); } }
async function clk(page, sel) { await page.locator('.sheet').last().locator(sel).click(); }
async function fil(page, sel, v) { await page.locator('.sheet').last().locator(sel).fill(v); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function boot(page) { await page.goto(URL); await page.waitForFunction(() => window.BOOTED === 2 || window.BOOTED === true, null, { timeout: 8000 }); await sleep(150); }
async function copies(page) {
  return page.evaluate(() => new Promise(res => {
    var ls = null; try { var r = localStorage.getItem('moapp.v1'); ls = r ? JSON.parse(r) : null } catch (e) {}
    var rq = indexedDB.open('moapp', 1); rq.onsuccess = function () { var g = rq.result.transaction('kv').objectStore('kv').get('state'); g.onsuccess = function () { var i = g.result ? JSON.parse(g.result) : null; rq.result.close(); res({ lsWn: ls ? ls.wn : null, idbWn: i ? i.wn : null, lsEv: ls ? ls.ev.length : null, idbEv: i ? i.ev.length : null, big: localStorage.getItem('moapp.v1.big') }) } };
  }));
}
async function sell(page, qty, mode) {
  // vend `qty` fois le 1er produit à Nathalie ; mode : null (confié), 'cash', 'momo'
  await page.evaluate(() => { var s = S.staff.filter(x => x.name === 'Nathalie')[0]; S.ui.staff = s.id; });
  for (let i = 0; i < qty; i++) {
    await page.evaluate(() => tapProd(S.products.filter(p => p.name === 'Amiwo')[0].id));
    if (await page.$('.sheet #pp')) { await fil(page, '#pp', '600'); await clk(page, '#ok'); }
    if (await page.$('.sheet #flt')) { await fil(page, '#flt', '5000'); await clk(page, '#go'); await sleep(50); }
  }
  await page.evaluate(() => cartSheet());
  await clk(page, mode ? '#' + mode : '#ard');
  await sleep(50);
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });

  console.log('\n[1] Premier lancement, vente, boucle, rechargement');
  let ctx = await browser.newContext({ viewport: { width: 768, height: 1024 } });
  let page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  await boot(page);
  ok(await page.$('.sheet #skip'), 'écran de bienvenue affiché');
  await fil(page, '#bar', 'Test'); await clk(page, '#skip');
  await sell(page, 2, null);
  let st = await page.evaluate(() => ({ n: S.ev.filter(e => e.type === 'remise').length, bal: balances()[S.staff.filter(x => x.name === 'Nathalie')[0].id].bal, wn: S.wn }));
  ok(st.n === 1 && st.bal === 1200, 'facture émise, Nathalie doit 1 200 F');
  await page.evaluate(() => versSheet(S.staff.filter(x => x.name === 'Nathalie')[0].id)); await clk(page, '#ok'); await sleep(50);
  ok(await page.evaluate(() => balances()[S.staff.filter(x => x.name === 'Nathalie')[0].id].bal === 0), 'argent rapporté : solde 0');
  await sell(page, 1, 'cash');
  await sleep(500);
  let c = await copies(page);
  ok(c.lsWn && c.lsWn === c.idbWn, 'deux copies au même numéro (' + c.lsWn + ')');
  const evBefore = await page.evaluate(() => S.ev.length);
  await boot(page);
  ok(await page.evaluate(() => S.ev.length) === evBefore, 'rechargement : toutes les opérations présentes');
  ok(!(await page.$('.sheet #skip')), 'pas de bienvenue au rechargement');
  ok(await page.evaluate(() => verifyChain().bad.length === 0), 'chaîne des factures intacte');

  console.log('\n[2] Saturation de la mémoire rapide (le défaut de la v3.2)');
  // remplit localStorage avec un bourrage jusqu'à ne laisser presque plus de place
  const filled = await page.evaluate(() => { var chunk = 'x'.repeat(100000), i = 0; try { for (i = 0; i < 200; i++) localStorage.setItem('bourrage' + i, chunk); } catch (e) {} [10000, 1000, 100, 10].forEach(function (sz) { var t = 'x'.repeat(sz); try { for (var k = 0; k < 2000; k++) localStorage.setItem('b' + sz + '_' + k, t) } catch (e) {} }); return i; });
  ok(filled > 0, 'mémoire rapide remplie');
  for (let k = 0; k < 6; k++) await sell(page, 3, null);
  await sleep(800);
  c = await copies(page);
  const evSat = await page.evaluate(() => S.ev.length);
  ok(c.big === '1' && c.lsWn === null, 'bascule : copie rapide libérée, marqueur posé');
  ok(c.idbEv === evSat, 'grande mémoire à jour (' + c.idbEv + ' opérations)');
  ok(await page.evaluate(() => LSOFF === true), 'mode « grande mémoire seule » actif');
  await sell(page, 1, 'momo'); await sleep(600);
  const evSat2 = await page.evaluate(() => S.ev.length);
  await boot(page);
  ok(await page.evaluate(() => S.ev.length) === evSat2, 'rechargement après saturation : AUCUNE perte (' + evSat2 + ')');
  ok(!(await page.$('.sheet #skip')), 'pas de démarrage à vide');
  await page.evaluate(() => go('plus')); await sleep(100);
  ok(/Mémoire/.test(await page.textContent('#main')), 'jauge Mémoire visible dans Réglages');
  // libère la place : la copie rapide doit revenir
  await page.evaluate(() => { Object.keys(localStorage).filter(k => (k.indexOf('bourrage') === 0 || /^b\d+_/.test(k))).forEach(k => localStorage.removeItem(k)) });
  await boot(page); await sleep(500);
  c = await copies(page);
  ok(c.lsWn === c.idbWn && c.big === null, 'place libérée : deux copies de nouveau, marqueur retiré');
  await ctx.close();

  console.log('\n[3] Copie rapide en retard → la plus récente gagne');
  ctx = await browser.newContext(); page = await ctx.newPage();
  await boot(page); await clk(page, '#skip'); await sell(page, 1, 'cash'); await sleep(500);
  const old = await page.evaluate(() => localStorage.getItem('moapp.v1'));
  await sell(page, 1, 'cash'); await sell(page, 1, 'cash'); await sleep(500);
  const n3 = await page.evaluate(() => S.ev.length);
  await page.evaluate(o => localStorage.setItem('moapp.v1', o), old);
  await boot(page);
  ok(await page.evaluate(() => S.ev.length) === n3, 'copie rapide périmée ignorée, rien perdu');

  console.log('\n[4] Effacement puis rechargement immédiat : pas de résurrection');
  await page.evaluate(() => { S = fresh(); S.settings.welcomed = true; save(); });
  await page.reload(); await page.waitForFunction(() => window.BOOTED === 2 || window.BOOTED === true); await sleep(200);
  ok(await page.evaluate(() => S.ev.length) === 0, 'données effacées restent effacées');
  await ctx.close();

  console.log('\n[5] Données v3.2 (sans numéro) : reprise sans perte');
  ctx = await browser.newContext(); page = await ctx.newPage();
  await boot(page); await clk(page, '#skip'); await sell(page, 2, null); await sleep(400);
  const legacy = await page.evaluate(() => { var s = JSON.parse(localStorage.getItem('moapp.v1')); delete s.wn; return JSON.stringify(s) });
  await page.evaluate(l => new Promise(r => { localStorage.setItem('moapp.v1', l); var rq = indexedDB.open('moapp', 1); rq.onsuccess = () => { var t = rq.result.transaction('kv', 'readwrite'); t.objectStore('kv').put(l, 'state'); t.oncomplete = () => { rq.result.close(); r() } } }), legacy);
  await boot(page);
  ok(await page.evaluate(() => S.ev.length === 1 && S.wn >= 1), 'v3.2 → v3.3 : facture conservée, numérotation démarrée');

  console.log('\n[6] Données seulement en grande mémoire + grande mémoire muette : pas de démarrage à vide');
  await page.evaluate(() => { localStorage.removeItem('moapp.v1'); localStorage.setItem('moapp.v1.big', '1') });
  await page.addInitScript(() => { window.indexedDB.open = function () { return {} } }); // IDB ne répond jamais
  await page.goto(URL); await sleep(4600);
  ok(/Ouverture de la mémoire/.test(await page.textContent('#main')) && !(await page.$('.sheet #skip')), 'écran d\'attente, aucune saisie possible sur une caisse vide');
  await ctx.close();

  console.log('\n[7] Clôture en 3 étapes + rapport');
  ctx = await browser.newContext({ viewport: { width: 768, height: 1024 } }); page = await ctx.newPage(); page.on('pageerror', e => errs.push(e.message));
  await boot(page); await clk(page, '#skip'); await sell(page, 2, 'cash');
  await page.evaluate(() => closeDaySheet()); await sleep(100);
  await clk(page, '#cont'); await sleep(100);
  await fil(page, '#cc', '6200'); await fil(page, '#cm', '0'); await clk(page, '#ok'); await sleep(100);
  await clk(page, '#ok'); await sleep(200);
  ok(await page.evaluate(() => S.days.length === 1 && !!S.days[0].closedAt && S.days[0].countedCash === 6200), 'journée clôturée, comptage enregistré');
  await boot(page);
  ok(await page.evaluate(() => !!S.days[0].closedAt), 'clôture conservée au rechargement');

  console.log('\n[8] Hors ligne (service worker de la version en cours)');
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 8000 }).catch(() => {});
  await boot(page); await sleep(500);
  ok(await page.evaluate(() => caches.keys().then(k => k.indexOf('moapp-v' + VERSION) >= 0)), 'cache de la version en cours en place');
  await ctx.setOffline(true);
  await page.reload(); await page.waitForFunction(() => window.BOOTED === 2, null, { timeout: 8000 });
  ok(await page.evaluate(() => S.days.length === 1 && !!VERSION), 'appli ouverte sans réseau avec ses données');
  await ctx.close();

  ok(errs.length === 0, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
  await browser.close();
  console.log('\nRésultat : ' + pass + ' réussis, ' + fail + ' échoués');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('PLANTAGE', e); process.exit(2); });
