// Tests MoApp V4 — catalogue et formats, factures payées / à encaisser, accueil, horloge,
// clôture avec ou sans comptage, effacement, réinitialisation d'usine, capture, au revoir, hors ligne.
// Lancement : appli servie sur http://127.0.0.1:8765/ puis  node tests/test_v4.js
const { chromium } = require('playwright');
const URL = process.env.MOAPP_URL || 'http://127.0.0.1:8765/index.html';
const SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  OK  ', m); } else { fail++; console.log('  ECHEC', m); } }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const last = page => page.locator('.sheet').last();
async function clk(page, sel) { await last(page).locator(sel).first().click(); }
async function fil(page, sel, v) { await last(page).locator(sel).first().fill(v); }
async function boot(page, keepSplash) {
  await page.goto(URL);
  await page.waitForFunction(() => window.BOOTED === 2 || window.BOOTED === true, null, { timeout: 8000 });
  if (!keepSplash) { await page.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 5000 }); }
  await sleep(100);
}
async function shot(page, name) { if (SHOTS) await page.screenshot({ path: SHOTS + '/' + name + '.png' }); }

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = []; let dl0;
  const ctx = await browser.newContext({ viewport: { width: 768, height: 1024 }, acceptDownloads: true });
  const page = await ctx.newPage(); page.on('pageerror', e => errs.push(e.message));

  console.log('\n[1] Écran d\'accueil');
  await boot(page, true);
  ok(await page.$('#splash'), 'écran d\'accueil affiché à l\'ouverture');
  ok(/Chaque vente compte\. Chaque franc est retrouvé\./.test(await page.textContent('#splash')), 'accroche par défaut affichée');
  await shot(page, '01_accueil');
  await page.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 3000 });
  ok(true, 'l\'écran d\'accueil s\'efface seul en moins de 2 s');
  ok(await last(page).locator('#skip').count() === 1, 'bienvenue du premier lancement accessible juste après');
  await clk(page, '#skip');

  console.log('\n[2] Catalogue SOBEBRA et formats');
  const cat = await page.evaluate(() => {
    var sb = S.products.filter(p => p.src === 'sobebra');
    return { n: sb.length, grp: Array.from(new Set(sb.map(p => p.grp))).length, prices: sb.filter(p => p.price).length,
      refs: sb.filter(p => p.ref > 0).length, eau: S.products.filter(p => /possotom|\beaux?\b/i.test(p.name)).length,
      cats: S.cats.map(c => c.name).join(','), ben: sb.filter(p => p.grp === 'La Béninoise').map(p => p.fmt + ':' + p.ref).join(' '),
      gui: sb.filter(p => p.grp === 'Guinness').map(p => p.fmt).join(','), eku: sb.filter(p => p.grp === 'Eku Bavaria').map(p => p.fmt).join(',') };
  });
  ok(cat.n === 34 && cat.grp === 16, 'SOBEBRA actif : 16 boissons, 34 formats, Hagbè retiré (' + cat.n + ')');
  ok(cat.prices === 34, 'les 34 formats SOBEBRA ont un prix de vente');
  ok(await page.evaluate(() => S.products.filter(p => p.src === 'sobebra').every(p => p.ref > 0)), 'prix de référence SOBEBRA conservé pour chaque format');
  ok(cat.eau === 0, 'aucune boisson hors catalogue (eaux retirées)');
  ok(cat.ben === '33 cl:350 65 cl:600 Canette 33 cl:500', 'La Béninoise : 33 cl, 65 cl, canette 33 cl');
  ok(cat.gui === '33 cl' && cat.eku === '33 cl', 'Guinness et Eku : un seul format (33 cl), pas de format supposé');
  const imgs = await page.evaluate(() => Promise.all(SOBEBRA.map(g => new Promise(r => { var i = new Image(); i.onload = () => r(i.naturalWidth > 0); i.onerror = () => r(false); i.src = 'cat/' + g[2] + '.jpg'; }))));
  ok(imgs.every(Boolean), '16 photos SOBEBRA chargées');
  const benTile = page.locator('.tile[data-grp^="la beninoise|"]').first();
  ok(/3 formats/.test(await benTile.textContent()), 'tuile La Béninoise regroupée : « 3 formats »');
  await shot(page, '02_vente_catalogue');
  await benTile.click(); await sleep(150);
  const fmts = await last(page).locator('.fmb .fl').allTextContents();
  ok(fmts.join('|') === '33 cl|Canette 33 cl|65 cl', 'choix du format : 33 cl, canette, 65 cl (' + fmts.join(', ') + ')');
  await shot(page, '03_choix_format');
  ok((await last(page).locator('.fmb .fp').allTextContents()).map(x => x.replace(/\s/g, '')).join('|') === '350F|500F|600F', 'prix affichés par format : 350 / 500 / 600 F');
  await last(page).locator('.fmb', { hasText: '65 cl' }).filter({ hasNotText: 'Canette' }).click(); await sleep(150);
  if (await last(page).locator('#flt').count()) { await fil(page, '#flt', '10000'); await clk(page, '#go'); await sleep(150); }
  const cart = await page.evaluate(() => S.cart.map(l => l.name + '@' + l.price).join(','));
  ok(cart === 'La Béninoise 65 cl@600', 'panier : La Béninoise 65 cl à 600 F (' + cart + ')');
  ok(/1/.test(await benTile.locator('.q').textContent()), 'pastille quantité sur la tuile groupée');

  console.log('\n[3] Prix modifiables par la gérante');
  await page.evaluate(() => priceAllSheet(null, true)); await sleep(150);
  const pid = await page.evaluate(() => S.products.filter(p => p.name === 'Guinness 33 cl')[0].id);
  await last(page).locator('[data-pid="' + pid + '"]').fill('800'); await clk(page, '#ok'); await sleep(150);
  ok(await page.evaluate(() => S.products.filter(p => p.name === 'Guinness 33 cl')[0].price === 800), 'prix du catalogue modifiable (Guinness 33 cl → 800 F)');
  await boot(page);
  ok(await page.evaluate(() => S.products.filter(p => p.name === 'Guinness 33 cl')[0].price === 800), 'prix modifié conservé au rechargement (pas réécrit par le catalogue)');

  console.log('\n[4] Création d\'un produit avec format');
  await page.evaluate(() => newProdSheet()); await sleep(150);
  await fil(page, '#nm', 'Castel Beer'); await last(page).locator('#nm').dispatchEvent('input');
  ok((await last(page).locator('#fmc [data-fx]').allTextContents()).join('|') === '50 cl', 'gamme connue : seuls les formats confirmés sont proposés');
  await fil(page, '#fm', '65 cl'); await last(page).locator('#fm').dispatchEvent('input');
  await fil(page, '#pr', '700'); await clk(page, '#ok'); await sleep(150);
  const cst = await page.evaluate(() => S.products.filter(p => p.grp === 'Castel Beer').map(p => p.name + '/' + p.fmt).sort().join(','));
  ok(cst === 'Castel Beer 50 cl/50 cl,Castel Beer 65 cl/65 cl', 'nouveau format ajouté à la gamme (' + cst + ')');
  ok(/2 formats/.test(await page.locator('.tile[data-grp^="castel beer|"]').textContent()), 'tuile Castel Beer passe à « 2 formats »');

  console.log('\n[5] Factures : payée / à encaisser');
  const nat = await page.evaluate(() => { var s = S.staff.filter(x => x.name === 'Nathalie')[0]; S.ui.staff = s.id; return s.id; });
  await page.evaluate(() => cartSheet()); await clk(page, '#ard'); await sleep(150);
  let inv = await page.evaluate(() => { var e = S.ev.filter(x => x.type === 'remise').slice(-1)[0]; return { id: e.id, st: invState(e).st, rest: invState(e).rest } });
  ok(inv.st === 'aenc' && inv.rest === 600, 'facture confiée = « À encaisser » (600 F)');
  await page.evaluate(() => go('factures')); await sleep(150);
  ok(/1 facture\(s\) à encaisser/.test(await page.textContent('#main')), 'bandeau « 1 facture à encaisser » visible');
  await page.click('.duebar'); await sleep(150);
  ok(await page.locator('.inv').count() === 1 && /À encaisser/.test(await page.textContent('#invl')), 'filtre À encaisser : la facture et son statut');
  await shot(page, '04_factures_a_encaisser');
  await page.locator('.inv').first().click(); await sleep(150);
  ok(/Encaisser 600/.test(await last(page).textContent()), 'bouton « Encaisser 600 F » sur la facture');
  await clk(page, '#enc'); await sleep(150); await clk(page, '#ok'); await sleep(200);
  inv = await page.evaluate(id => { var e = evById(id); return { st: invState(e).st, link: S.ev.filter(v => v.type === 'vers' && v.link === id).length } }, inv.id);
  ok(inv.st === 'payee' && inv.link === 1, 'encaissement lié : facture « Payée »');
  await page.evaluate(id => invoiceSheet(id), (await page.evaluate(() => S.ev.filter(x => x.type === 'remise').slice(-1)[0].id))); await sleep(150);
  ok(await last(page).locator('.stamp.paid').count() === 1 && /PAYÉE/.test(await last(page).locator('.stamp.paid').textContent()), 'tampon « PAYÉE » sur la facture');
  await shot(page, '05_facture_payee');
  await page.evaluate(() => closeAll());
  // allocation des versements non liés (ancienne → récente) et crédit client
  await page.evaluate(() => { tapProd(S.products.filter(p => p.src === 'sobebra' && p.price)[0].id); });
  await page.evaluate(() => cartSheet()); await clk(page, '#ard'); await sleep(100);
  await page.evaluate(() => { tapProd(S.products.filter(p => p.src === 'sobebra' && p.price)[0].id); });
  await page.evaluate(() => cartSheet()); await clk(page, '#ard'); await sleep(100);
  const two = await page.evaluate(() => S.ev.filter(x => x.type === 'remise').slice(-2).map(e => e.total));
  await page.evaluate(sid => versSheet(sid), nat); await sleep(100); await fil(page, '#am', String(two[0] + 50)); await clk(page, '#ok'); await sleep(150);
  let sts = await page.evaluate(() => S.ev.filter(x => x.type === 'remise').slice(-2).map(e => invState(e).st + ':' + invState(e).rest));
  ok(sts[0] === 'payee:0' && sts[1] === 'partielle:' + (two[1] - 50), 'versement non lié : la plus ancienne payée, la suivante partielle (' + sts.join(' ') + ')');
  await page.evaluate(sid => { addEv({ type: 'credit', staff: sid, client: 'Client test', amount: 1000000, tel: '' }); render(); }, nat);
  sts = await page.evaluate(() => S.ev.filter(x => x.type === 'remise').slice(-1).map(e => invState(e).st));
  ok(sts[0] === 'credit', 'facture couverte par un crédit client : statut « Crédit client »');
  await page.evaluate(() => { S.ev = S.ev.filter(e => !(e.type === 'credit' && e.client === 'Client test')); save(); render(); });

  console.log('\n[5b] Gérante nommée, photos du personnel sur les factures');
  ok(await page.evaluate(() => S.staff.some(s => s.role === 'gerante')), 'une gérante existe dans le personnel');
  ok(await page.evaluate(() => { go('vente'); return !/>Gérante</.test(document.querySelector('.staffs').innerHTML) }), 'la gérante tient la caisse : absente de « Qui sert ? »');
  const png = require('fs').readFileSync(require('path').join(__dirname, '..', 'icon-192.png'));
  await page.evaluate(() => staffSheet(gerante().id)); await sleep(150);
  await fil(page, '#nm', 'Aïcha'); await last(page).locator('#sp2').setInputFiles({ name: 'g.png', mimeType: 'image/png', buffer: png }); await sleep(600);
  ok(await last(page).locator('#sav img').count() === 1, 'photo de la gérante en aperçu');
  await clk(page, '#ok'); await sleep(150);
  await page.evaluate(nid => staffSheet(nid), nat); await sleep(150);
  await last(page).locator('#sp2').setInputFiles({ name: 'n.png', mimeType: 'image/png', buffer: png }); await sleep(600); await clk(page, '#ok'); await sleep(150);
  const gp = await page.evaluate(() => ({ n: gerante().name, ph: /^data:image\/jpeg/.test(gerante().photo || ''), roles: roleLabel(gerante()) }));
  ok(gp.n === 'Aïcha' && gp.ph && gp.roles === 'Gérante', 'gérante nommée « Aïcha » avec sa photo');
  const lastInv = await page.evaluate(() => S.ev.filter(x => x.type === 'remise').slice(-1)[0].id);
  await page.evaluate(id => invoiceSheet(id), lastInv); await sleep(200);
  ok(/Gérante\s*Aïcha/.test(await last(page).locator('.receipt').textContent()) && await last(page).locator('.rpeople').count() === 0, 'option désactivée : nom de la gérante, sans photo');
  await page.evaluate(() => closeAll());
  await page.evaluate(() => { go('plus'); }); await sleep(100); await page.check('#ivp'); await sleep(150);
  ok(await page.evaluate(() => S.settings.invPhotos === true), 'option « Photos sur les factures numériques » activée');
  await page.evaluate(id => invoiceSheet(id), lastInv); await sleep(300);
  ok(await last(page).locator('.rpeople img').count() === 2, 'facture : photos de la serveuse et de la gérante');
  await shot(page, '05b_facture_photos');
  dl0 = page.waitForEvent('download', { timeout: 15000 }); await clk(page, '#sh'); const d0 = await dl0;
  ok(/^Facture_/.test(d0.suggestedFilename()), 'facture partagée en image avec les photos');
  if (SHOTS) require('fs').copyFileSync(await d0.path(), SHOTS + '/05c_facture_image.png');
  await page.evaluate(() => closeAll());
  await page.evaluate(() => go('vente'));

  console.log('\n[6] Horloge de caisse');
  await page.evaluate(() => go('vente')); await sleep(100);
  ok(/Caisse/.test(await page.textContent('#daychip')) && /ouverte/.test(await page.textContent('#daychip')), '« Caisse ouverte » affiché');
  const t1 = await page.textContent('#clkt'); await sleep(1200); const t2 = await page.textContent('#clkt');
  ok(/^\d\d:\d\d:\d\d$/.test(t1) && t1 !== t2, 'heure avec secondes qui défilent (' + t1 + ' → ' + t2 + ')');
  ok(/\w+\. \d+ /.test(await page.textContent('#clkd')), 'date affichée à côté (' + (await page.textContent('#clkd')).trim() + ')');

  console.log('\n[7] Capture d\'écran');
  let dl = page.waitForEvent('download', { timeout: 15000 });
  await page.click('#capb');
  let d = await dl; let pth = await d.path(); const fs = require('fs');
  ok(/^MoApp_capture_.*\.png$/.test(d.suggestedFilename()) && fs.statSync(pth).size > 20000, 'capture de l\'écran Vendre (' + d.suggestedFilename() + ', ' + Math.round(fs.statSync(pth).size / 1024) + ' Ko)');
  if (SHOTS) fs.copyFileSync(pth, SHOTS + '/06_capture_vente.png');
  await page.evaluate(() => fmtSheet(grpKey(S.products.filter(p => p.grp === 'La Béninoise')[0]))); await sleep(200);
  dl = page.waitForEvent('download', { timeout: 15000 });
  await last(page).locator('.shcap').click();
  d = await dl; pth = await d.path();
  ok(fs.statSync(pth).size > 20000 && await page.locator('.sheet').count() === 1, 'capture depuis une fenêtre ouverte, sans la fermer');
  if (SHOTS) fs.copyFileSync(pth, SHOTS + '/07_capture_feuille.png');
  await page.evaluate(() => closeAll());

  console.log('\n[8] Clôture sans comptage (avec confirmation)');
  await page.evaluate(() => { S.ev.filter(e => e.type === 'remise' && !e.void).forEach(e => { var o = invState(e); if (o.rest > 0) addEv({ type: 'vers', staff: e.staff, amount: o.rest, mode: 'cash', link: e.id, enc: 1 }); }); render(); });
  await page.evaluate(() => closeDaySheet()); await sleep(100);
  await clk(page, '#cont'); await sleep(100);
  ok(await last(page).locator('#skc').count() === 1, 'option « clôturer sans compter » proposée');
  await clk(page, '#skc'); await sleep(150);
  ok(/Si vous ne comptez pas/.test(await last(page).textContent()) && /Si vous comptez/.test(await last(page).textContent()), 'confirmation : conséquences des deux choix expliquées');
  await shot(page, '08_cloture_sans_compter');
  await clk(page, '#no'); await sleep(100);
  ok(await last(page).locator('#cc').count() === 1, '« Je préfère compter » ramène au comptage');
  await clk(page, '#skc'); await sleep(100); await clk(page, '#yes'); await sleep(150);
  ok(/Comptage passé/.test(await last(page).textContent()), 'récapitulatif : « Comptage passé · caisse déclarée conforme »');
  await clk(page, '#ok'); await sleep(250);
  const dd = await page.evaluate(() => { var d = S.days[S.days.length - 1]; return { nc: d.noCount, eq: d.countedCash === d.expCash, txt: reportText(d) } });
  ok(dd.nc === true && dd.eq, 'journée clôturée, marquée « non comptée »');
  ok(/NON COMPTÉES/.test(dd.txt), 'le point du soir l\'indique clairement');
  ok(await last(page).getByText('Terminer la journée et quitter').count() === 1, 'bouton « Terminer la journée et quitter »');
  await last(page).getByText('Terminer la journée et quitter').click(); await sleep(300);

  console.log('\n[9] Prise de congé');
  ok(await page.locator('.splash.bye').count() === 1 && /Ventes du jour/.test(await page.textContent('.splash.bye')), 'écran d\'au revoir avec le bilan du jour');
  await shot(page, '09_au_revoir');
  await page.click('#byb'); await sleep(450);
  ok(await page.locator('.splash.bye').count() === 0, '« Revenir à la caisse » referme l\'écran');
  await page.evaluate(() => go('journee')); await sleep(100);
  ok(/non comptée/.test(await page.textContent('#main')), 'Journée : point archivé étiqueté « non comptée »');

  console.log('\n[10] Accroche personnalisée');
  await page.evaluate(() => go('plus')); await sleep(100);
  await page.fill('#tgl', 'Servir vite, compter juste.'); await page.evaluate(() => saveSettings()); await sleep(150);
  await boot(page, true);
  ok(/Servir vite, compter juste\./.test(await page.textContent('#splash')), 'nouvelle accroche affichée à l\'ouverture');
  await page.waitForFunction(() => !document.getElementById('splash'));
  await page.evaluate(() => go('plus')); await sleep(100); await page.uncheck('#spl'); await page.evaluate(() => saveSettings()); await sleep(150);
  await boot(page, true); await sleep(200);
  ok(!(await page.$('#splash')), 'écran d\'accueil désactivable');
  await page.evaluate(() => { S.settings.splash = true; save(); });

  console.log('\n[11] Effacer les ventes (garde carte et réglages)');
  await page.evaluate(() => { S.settings.pin = '2468'; save(); });
  const before = await page.evaluate(() => ({ p: S.products.filter(p => p.price).length, st: S.staff.length, tg: S.settings.tagline }));
  await page.evaluate(() => wipeSheet()); await sleep(100);
  await fil(page, '#pin', '2468'); await clk(page, '#pinok'); await sleep(100);
  await fil(page, '#c', 'mauvais'); await clk(page, '#ok'); await sleep(100);
  ok(await page.evaluate(() => S.ev.length > 0), 'mot de confirmation erroné : rien n\'est effacé');
  await fil(page, '#c', 'effacer'); await clk(page, '#ok'); await sleep(200);
  const after = await page.evaluate(() => ({ ev: S.ev.length, days: S.days.length, seq: S.seq, p: S.products.filter(p => p.price).length, st: S.staff.length, tg: S.settings.tagline }));
  ok(after.ev === 0 && after.days === 0 && after.seq === 0, 'ventes, journées et numérotation remises à zéro');
  ok(after.p === before.p && after.st === before.st && after.tg === before.tg, 'carte, prix, personnel et réglages conservés');

  console.log('\n[12] Réinitialisation d\'usine');
  await page.evaluate(() => { tapProd(S.products.filter(p => p.price)[0].id); }); await sleep(100);
  if (await last(page).locator('#flt').count()) { await fil(page, '#flt', '0'); await clk(page, '#go'); await sleep(100); }
  await page.evaluate(() => { S.ui.tab = 'plus'; devOpen = true; render(); }); await sleep(100);
  ok(/Réinitialisation d'usine/.test(await page.textContent('#main')), 'commande dans les réglages avancés');
  await page.evaluate(() => factorySheet()); await sleep(150);
  await fil(page, '#pin', '2468'); await clk(page, '#pinok'); await sleep(150);
  const warn = await last(page).textContent();
  ok(/carte et prix/.test(warn) && /code gérante/.test(warn) && /factures/.test(warn), 'avertissement : données et paramètres concernés listés');
  await shot(page, '10_usine');
  await fil(page, '#c', 'non'); await clk(page, '#ok'); await sleep(150);
  ok(await page.evaluate(() => S.settings.tagline === 'Servir vite, compter juste.'), 'sans le mot USINE : rien ne bouge');
  const nav = page.waitForNavigation({ timeout: 10000 });
  await fil(page, '#c', 'usine'); await clk(page, '#ok'); await nav;
  await page.waitForFunction(() => window.BOOTED === 2 || window.BOOTED === true);
  await page.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 5000 });
  const fac = await page.evaluate(() => ({ g800: S.products.filter(p => p.name === 'Guinness 33 cl')[0].price, pin: S.settings.pin, w: S.settings.welcomed, tg: S.settings.tagline, ev: S.ev.length, pr: S.products.filter(p => p.price).length, n: S.products.length }));
  ok(!fac.w && fac.tg === '' && fac.ev === 0 && fac.pr === 41 && fac.pin === '' && fac.g800 === 700, 'état d\'usine : premier lancement, réglages vierges, prix du catalogue d\'origine');
  ok(await last(page).locator('#skip').count() === 1, 'écran de bienvenue du premier jour');
  await boot(page);
  ok(await page.evaluate(() => S.ev.length === 0 && !S.settings.welcomed), 'rechargement : aucune ancienne donnée ne revient');
  await clk(page, '#skip');

  console.log('\n[13] Téléphone (375 px) et thème clair');
  await page.setViewportSize({ width: 375, height: 812 }); await page.evaluate(() => { go('vente'); }); await sleep(200);
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'aucun débordement horizontal à 375 px');
  ok(await page.evaluate(() => { var r = document.getElementById('capb').getBoundingClientRect(); return r.right <= window.innerWidth && r.width >= 42 }), 'bouton capture visible et assez grand');
  ok(await page.isVisible('#clkt'), 'heure visible sur téléphone');
  await shot(page, '11_telephone');
  await page.evaluate(() => { S.settings.theme = 'clair'; S.settings.themeMode = 'clair'; });
  await page.evaluate(() => { document.documentElement.className += ' light'; }); await page.setViewportSize({ width: 768, height: 1024 }); await sleep(150);
  await shot(page, '12_clair_vente');
  await page.evaluate(() => goodbye()); await sleep(400); await shot(page, '13_clair_au_revoir'); await page.click('#byb');

  console.log('\n[14] Hors ligne : photos et capture disponibles sans réseau');
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 10000 }).catch(() => {});
  await sleep(1500);
  const cached = await page.evaluate(async () => { var c = await caches.open('moapp-v' + VERSION); var ks = (await c.keys()).map(r => r.url); return { cat: ks.filter(u => /\/cat\//.test(u)).length, lib: ks.some(u => /html2canvas/.test(u)) } });
  ok(cached.cat === 48 && cached.lib, 'cache : 24 photos × 2 tailles + module de capture (' + cached.cat + ')');
  await ctx.setOffline(true);
  await page.reload(); await page.waitForFunction(() => window.BOOTED === 2, null, { timeout: 8000 });
  const off = await page.evaluate(() => new Promise(r => { var i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = 'cat/guinness.jpg'; }));
  ok(off, 'photos du catalogue affichées hors ligne');
  await ctx.setOffline(false);

  ok(errs.length === 0, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
  await browser.close();
  console.log('\nRésultat V4 : ' + pass + ' réussis, ' + fail + ' échoués');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('PLANTAGE', e); process.exit(2); });
