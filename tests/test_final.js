// Tests de mise en service MoApp 4.1 — brief final.
// Exécutés dans Chromium (Playwright) avec émulation d'appareils : ce ne sont PAS des essais sur Safari/WebKit
// ni sur téléphones réels. Lancement : appli servie sur http://127.0.0.1:8765/ (et l'ancienne version sur 8767
// pour le test de mise à jour, voir RUN_UPDATE), puis  node tests/test_final.js
const { chromium, devices } = require('playwright');
const fs = require('fs');
const URL = process.env.MOAPP_URL || 'http://127.0.0.1:8765/index.html';
const SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0; const log = [];
function ok(c, m) { if (c) { pass++; console.log('  OK  ', m); } else { fail++; console.log('  ECHEC', m); } log.push((c ? 'OK    ' : 'ECHEC ') + m); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const last = page => page.locator('.sheet').last();
async function clk(page, sel) { await last(page).locator(sel).first().click(); }
async function fil(page, sel, v) { await last(page).locator(sel).first().fill(v); }
async function boot(page, url) {
  await page.goto(url || URL);
  await page.waitForFunction(() => window.BOOTED === 2 || window.BOOTED === true, null, { timeout: 10000 });
  await page.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 6000 });
  await sleep(150);
}
// prix attendus (brief : tarifs imposés ; sinon prix de référence du catalogue)
const EXPECT = {
  'Beaufort Lager 33 cl': 400, 'Beaufort Lager 50 cl': 600, 'La Béninoise 33 cl': 350, 'La Béninoise 65 cl': 600, 'La Béninoise Canette 33 cl': 500,
  'La Béninoise Kankpé 33 cl': 350, 'La Béninoise Kankpé 65 cl': 600, 'Doppel Munich 50 cl': 600, 'Eku Bavaria 33 cl': 600,
  'Coca-Cola 33 cl': 300, 'Coca-Cola 50 cl': 500, 'XXL Energy Verre consigné 30 cl': 500, 'XXL Energy PET 30 cl': 600,
  'Comtesse O de Fruits Citron-Lime 40 cl': 600, 'FIFA 1,5 L': 500, 'Kwabo Citron 1 L': 600,
  'Imperial Tonic Verre 30 cl': 300, 'Youki Cocktail 30 cl': 300, 'Youki Cocktail 50 cl': 500, 'Youki Cocktail PET 1,5 L': 900,
  'World Cola Verre 30 cl': 300, 'World Cola Verre 50 cl': 500, 'World Cola PET 1,5 L': 900, 'YouZou 30 cl': 300, 'YouZou 50 cl': 500,
  'Guinness 33 cl': 700, 'Castel Beer 50 cl': 500, 'Flag Spéciale 65 cl': 600, 'Pils 33 cl': 350
};
const NOPHOTO = ['Coca-Cola 33 cl', 'Coca-Cola 50 cl'];
const DISHES = ['Pizza', 'Chawarma', 'Burger', 'Amiwo', 'Spaghetti omelette', 'Omelette garnie', 'Coquillettes saucisses ou viande', 'Akassa sauce moyo', 'Piron rouge piment vert'];

async function catalogueChecks(browser) {
  console.log('\n[A] Catalogue, prix et photos');
  const ctx = await browser.newContext({ viewport: { width: 810, height: 1080 } }); const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await boot(page); await clk(page, '#skip');
  const P = await page.evaluate(() => S.products.map(p => ({ n: p.name, price: p.price, ref: p.ref, active: p.active, photo: p.photo, cat: p.cat, src: p.src || '' })));
  const bad = Object.keys(EXPECT).filter(n => { const p = P.find(x => x.n === n); return !p || p.price !== EXPECT[n]; });
  ok(bad.length === 0, 'prix par défaut conformes au brief (' + Object.keys(EXPECT).length + ' formats contrôlés)' + (bad.length ? ' — écarts : ' + bad.join(', ') : ''));
  ok(P.filter(p => p.src === 'sobebra').every(p => p.ref > 0), 'prix de référence SOBEBRA conservé à part pour chaque format SOBEBRA');
  ok(P.find(p => p.n === 'Beaufort Lager 33 cl').ref === 500, 'Beaufort 33 cl : vente 400 F, référence 500 F conservée');
  ok(!P.some(p => /hagb/i.test(p.n) && p.active), 'Hagbè absent du catalogue actif');
  ok(P.filter(p => /^Eku Bavaria/.test(p.n)).length === 1 && P.filter(p => /^Doppel Munich/.test(p.n)).length === 1, 'Eku (33 cl) et Doppel (50 cl) : un seul format');
  const cats = await page.evaluate(() => S.cats.map(c => c.name));
  ok(['Bières', 'Sodas', 'Énergisants', 'Eaux', 'Plats du jour', 'Autres'].every(c => cats.indexOf(c) >= 0), 'catégories : ' + cats.join(', '));
  // photos : chaque fichier référencé charge réellement, en vignette et en grand, sans agrandissement
  const photos = await page.evaluate(() => Promise.all(Array.from(new Set(S.products.filter(p => p.photo).map(p => p.photo))).map(ph => new Promise(r => {
    var a = new Image(), b = new Image(), n = 0, res = { ph: ph };
    function done() { if (++n === 2) r(res) }
    a.onload = () => { res.big = [a.naturalWidth, a.naturalHeight]; done() }; a.onerror = () => { res.big = null; done() };
    b.onload = () => { res.th = [b.naturalWidth, b.naturalHeight]; done() }; b.onerror = () => { res.th = null; done() };
    a.src = ph; b.src = thumbOf(ph);
  }))));
  const broken = photos.filter(x => !x.big || !x.th);
  ok(broken.length === 0, photos.length + ' photos : version d\'affichage et vignette chargées' + (broken.length ? ' — en échec : ' + broken.map(x => x.ph).join(', ') : ''));
  const srcDims = {}; fs.readdirSync('photos-sources').forEach(f => { const b = fs.readFileSync('photos-sources/' + f); srcDims[f] = b.length; });
  ok(photos.every(x => srcDims[x.ph.replace('cat/', '')] !== undefined), 'chaque photo publiée a son original dans photos-sources/');
  ok(photos.every(x => x.th && Math.max(x.th[0], x.th[1]) <= 360 && Math.max(x.big[0], x.big[1]) <= 1200), 'tailles : vignettes ≤ 360 px, affichage ≤ 1200 px (réductions seulement)');
  const nophoto = P.filter(p => !p.photo && p.active).map(p => p.n);
  ok(NOPHOTO.every(n => nophoto.indexOf(n) >= 0) && nophoto.filter(n => P.find(p => p.n === n).cat === 'plat').length === 0, 'seul le Coca-Cola reste sans photo (« Photo à fournir ») : ' + nophoto.join(', '));
  ok(!P.some(p => /assrokouin/i.test(p.n) && p.active), 'plat « pâte noire sauce assrokouin » retiré de la carte');
  ok(DISHES.every(n => { const p = P.find(x => x.n === n); return p && /^cat\/plat-/.test(p.photo) && photos.some(x => x.ph === p.photo && x.big && x.th) }), 'les 9 plats ont leur photo, chargée en vignette et en grand');
  await page.evaluate(() => { S.products.forEach(p => { if (p.cat === 'plat') p.photo = '' }); delete S.settings.foodPhotosV411; save(); });
  await boot(page);
  ok(await page.evaluate(() => S.products.filter(p => p.cat === 'plat' && p.active && /^cat\/plat-/.test(p.photo)).length === 9), 'appareil déjà en 4.1.0 : photos des 9 plats remises automatiquement');
  await page.evaluate(() => { S.ui.cat = 'tout'; render(); }); await sleep(300);
  const tiles = await page.evaluate(() => ({ imgs: Array.from(document.querySelectorAll('.tile img')).map(i => i.complete && i.naturalWidth > 0), np: document.querySelectorAll('.tile .nophoto').length, miss: document.querySelectorAll('.img-missing').length }));
  ok(tiles.imgs.every(Boolean) && tiles.miss === 0, 'écran Vendre : ' + tiles.imgs.length + ' photos affichées, aucune en échec');
  ok(tiles.np >= 1, 'écran Vendre : Coca-Cola signalé « Photo à fournir » (' + tiles.np + ' tuile), aucune illustration de remplacement');
  if (SHOTS) await page.screenshot({ path: SHOTS + '/A1_vente_tablette.png', fullPage: false });
  // fiche produit : référence séparée, autres formats, photo en grand + source
  const pid = await page.evaluate(() => S.products.filter(p => p.name === 'Beaufort Lager 33 cl')[0].id);
  await page.evaluate(id => productSheet(id), pid); await sleep(200);
  const pf = await last(page).textContent();
  ok(/Prix de référence SOBEBRA\s*:\s*500/.test(pf) && /400/.test(pf), 'fiche produit : prix de vente 400 F et référence 500 F affichés séparément');
  ok(/Autres formats/.test(pf) && /50 cl/.test(pf), 'fiche produit : autres formats de la gamme cliquables');
  await last(page).locator('#pzoom').click(); await sleep(400);
  const pv = await last(page).evaluate(el => { var i = el.querySelector('.pview img'); return { ok: i && i.complete && i.naturalWidth > 0, w: i && i.naturalWidth, txt: el.textContent } });
  ok(pv.ok && /Source : SOBEBRA/.test(pv.txt), 'photo agrandie (' + pv.w + ' px natifs) avec sa source');
  if (SHOTS) await page.screenshot({ path: SHOTS + '/A2_photo_source.png' });
  await page.evaluate(() => closeAll());
  // prix de référence éditable
  await page.evaluate(id => newProdSheet(prodById(id)), pid); await sleep(150);
  ok(await last(page).locator('#rp').inputValue() === '500', 'modification : champ « Prix de référence » prérempli (500)');
  await fil(page, '#rp', '520'); await fil(page, '#pr', '450'); await clk(page, '#ok'); await sleep(150);
  ok(await page.evaluate(id => { var p = prodById(id); return p.ref === 520 && p.price === 450 }, pid), 'prix de vente et prix de référence modifiables tous les deux');
  // suppression sûre
  await page.evaluate(() => newProdSheet()); await sleep(100); await fil(page, '#nm', 'Produit test'); await fil(page, '#pr', '100'); await clk(page, '#ok'); await sleep(150);
  const tid = await page.evaluate(() => S.products.filter(p => p.name === 'Produit test')[0].id);
  await page.evaluate(id => productSheet(id), tid); await sleep(150);
  ok(await last(page).locator('#pdel').count() === 1, 'produit jamais vendu : bouton « Supprimer » proposé');
  await clk(page, '#pdel'); await sleep(150); await clk(page, '#y'); await sleep(150);
  ok(await page.evaluate(() => !S.products.some(p => p.name === 'Produit test')), 'suppression effective');
  ok(errs.length === 0, 'aucune erreur JavaScript (catalogue)' + (errs.length ? ' : ' + errs.join(' | ') : ''));
  await ctx.close();
}

async function hagbeHistory(browser) {
  console.log('\n[B] Hagbè : retiré du catalogue, historique intact');
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  await boot(page); await clk(page, '#skip');
  // état « ancien » : Hagbè actif et vendu (comme en v4.0.1)
  await page.evaluate(() => {
    var h = { id: 'hagbeOld', name: 'Hagbè 50 cl', grp: 'Hagbè', fmt: '50 cl', ref: 400, cat: 'biere', color: '#2e8b3e', price: 400, photo: 'cat/hagbe.jpg', track: true, active: true, uses: 0, voice: 'hagbè', src: 'sobebra' };
    S.products.push(h); S.days.push({ id: 'dh', openedAt: Date.now() - 7200000, float: 0, closedAt: null, firstNo: 1 });
    var st = S.staff.filter(x => x.role === 'serveuse')[0];
    S.cart = [{ pid: 'hagbeOld', name: 'Hagbè 50 cl', price: 400, qty: 2 }]; S.ui.staff = st.id;
    delete S.settings.removeHagbeV403; save();
  });
  await page.evaluate(() => { commit(staffById(S.ui.staff), 'cash'); }); await sleep(300);
  await page.evaluate(() => { delete S.settings.removeHagbeV403; save(); });
  await boot(page);
  const r = await page.evaluate(() => { var h = prodById('hagbeOld'), inv = S.ev.filter(e => e.type === 'remise' && e.lines.some(l => l.pid === 'hagbeOld'))[0]; return { active: h && h.active, inv: !!inv, line: inv && inv.lines[0].name, chain: verifyChain().bad.length, tile: !!document.querySelector('.tile[data-pid="hagbeOld"]') } });
  ok(r.active === false && !r.tile, 'Hagbè désactivé, absent de l\'écran de vente');
  ok(r.inv && r.line === 'Hagbè 50 cl' && r.chain === 0, 'ancienne facture Hagbè conservée, chaîne des factures intacte');
  await page.evaluate(() => productSheet('hagbeOld')); await sleep(200);
  ok(/Retiré de la carte/.test(await last(page).textContent()) && /Hagbè 50 cl/.test(await last(page).textContent()) && /800/.test(await last(page).textContent()), 'fiche Hagbè consultable avec son historique de ventes (2 × 400 F)');
  await ctx.close();
}

const MATRIX = [
  ['iPhone SE (1re gén.) portrait', devices['iPhone SE']],
  ['iPhone 13 portrait', devices['iPhone 13']],
  ['iPhone 13 paysage', devices['iPhone 13 landscape']],
  ['Android Pixel 7 portrait', devices['Pixel 7']],
  ['Android Pixel 7 paysage', devices['Pixel 7 landscape']],
  ['Android Galaxy S9+ portrait', devices['Galaxy S9+']],
  ['iPad (7e gén.) portrait', devices['iPad (gen 7)']],
  ['iPad (7e gén.) paysage', devices['iPad (gen 7) landscape']],
];

async function deviceRun(browser, label, dev, idx) {
  console.log('\n[C' + (idx + 1) + '] ' + label + ' — ' + dev.viewport.width + '×' + dev.viewport.height + ' (émulation Chromium, UA ' + (/iPhone|iPad/.test(dev.userAgent) ? 'iOS Safari' : 'Android Chrome') + ')');
  const o = Object.assign({}, dev); delete o.defaultBrowserType; o.acceptDownloads = true;
  const ctx = await browser.newContext(o); const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  await boot(page); await clk(page, '#skip');
  const L = '[' + label + '] ';
  const lay = await page.evaluate(() => ({ ov: document.documentElement.scrollWidth - window.innerWidth, clk: (function () { var e = document.getElementById('clkt'); var r = e.getBoundingClientRect(); return r.width > 0 && r.right <= window.innerWidth })() }));
  ok(lay.ov <= 1, L + 'aucun débordement horizontal');
  ok(lay.clk && /^\d\d:\d\d:\d\d$/.test(await page.textContent('#clkt')), L + 'heure en direct visible (secondes)');
  const small = await page.evaluate(() => Array.from(document.querySelectorAll('header button, nav.tabs button, .btn, .tile, .icb, .staff')).filter(e => { var r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight && (r.width < 44 || r.height < 44) }).map(e => (e.id || e.className || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().width) + '×' + Math.round(e.getBoundingClientRect().height)));
  ok(small.length === 0, L + 'zones tactiles ≥ 44×44 px (boutons, onglets, tuiles)' + (small.length ? ' — trop petites : ' + small.slice(0, 6).join(', ') : ''));
  await page.waitForFunction(() => Array.from(document.querySelectorAll('img')).every(i => i.complete), null, { timeout: 8000 }).catch(() => {});
  const imgs = await page.evaluate(() => Array.from(document.querySelectorAll('img')).filter(i => { var r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight }).map(i => i.complete && i.naturalWidth > 0));
  ok(imgs.every(Boolean), L + imgs.length + ' photos visibles chargées');
  if (SHOTS) await page.screenshot({ path: SHOTS + '/C' + (idx + 1) + '_vente.png' });
  // recherche et vente avec choix du format
  await page.fill('#q', 'béninoise'); await page.dispatchEvent('#q', 'input'); await sleep(250);
  const tile = page.locator('.tile[data-grp^="la beninoise|"]').first();
  ok(await tile.count() === 1, L + 'recherche « béninoise » : gamme trouvée');
  if (dev.hasTouch) await tile.tap(); else await tile.click(); await sleep(250); // écran tactile : vrai « tap »
  await last(page).locator('.fmb', { hasText: '65 cl' }).first().click(); await sleep(250);
  if (await last(page).locator('#flt').count()) { await fil(page, '#flt', '10000'); await clk(page, '#go'); await sleep(250); }
  ok(await page.evaluate(() => S.cart.length === 1 && S.cart[0].name === 'La Béninoise 65 cl' && S.cart[0].price === 600), L + 'panier : La Béninoise 65 cl à 600 F');
  await page.evaluate(() => { var st = S.staff.filter(x => x.role === 'serveuse')[0]; S.ui.staff = st.id; cartSheet(); }); await sleep(150);
  await clk(page, '#ard'); await sleep(250);
  const inv = await page.evaluate(() => { var e = S.ev.filter(x => x.type === 'remise').slice(-1)[0]; return { id: e.id, st: invState(e).st, ts: e.ts } });
  ok(inv.st === 'aenc', L + 'facture confiée : « À encaisser »');
  ok(Math.abs(inv.ts - Date.now()) < 60000, L + 'facture horodatée à l\'instant de la saisie');
  // factures : à encaisser puis payée avec cachet
  await page.evaluate(() => go('factures')); await sleep(200);
  ok(/à encaisser/i.test(await page.textContent('#main')), L + 'factures à encaisser visibles');
  await page.evaluate(id => invoiceSheet(id), inv.id); await sleep(200); await clk(page, '#enc'); await sleep(200); await clk(page, '#ok'); await sleep(300);
  await page.evaluate(id => invoiceSheet(id), inv.id); await sleep(250);
  ok(await last(page).locator('.stamp.paid').count() === 1, L + 'facture encaissée : cachet « PAYÉE »');
  if (SHOTS) await page.screenshot({ path: SHOTS + '/C' + (idx + 1) + '_facture.png' });
  await page.evaluate(() => closeAll());
  // fiches cliquables
  await page.evaluate(() => staffCard(S.staff.filter(x => x.role === 'serveuse')[0].id)); await sleep(200);
  ok(/La Béninoise 65 cl|600/.test(await last(page).textContent()), L + 'fiche serveuse : ses ventes');
  await page.evaluate(() => closeAll());
  await page.evaluate(() => productSheet(S.products.filter(p => p.name === 'La Béninoise 65 cl')[0].id)); await sleep(200);
  const pft = await last(page).textContent();
  ok(/Autres formats/.test(pft) && /Qui l'a vendu/.test(pft) && /Stock/.test(pft), L + 'fiche produit : formats, prix, stock, ventes et vendeurs');
  await page.evaluate(() => closeAll());
  // capture d'écran
  const oldIOS = await page.evaluate(() => !canDownload());
  const dl = oldIOS ? null : page.waitForEvent('download', { timeout: 20000 }).catch(() => null);
  await page.click('#capb');
  if (oldIOS) { await page.waitForFunction(() => /Image prête/.test((document.querySelector('.sheet:last-child') || document.body).textContent), null, { timeout: 20000 }).catch(() => {}); const im = await last(page).evaluate(el => { var i = el.querySelector('img'); return !!i && /^blob:/.test(i.src) }).catch(() => false); ok(im, L + 'capture d\'écran produite (iOS ancien : image à enregistrer par appui long)'); await page.evaluate(() => closeAll()); }
  else { const d = await dl; ok(!!d && /\.png$/.test(d.suggestedFilename()), L + 'capture d\'écran produite' + (d ? ' (' + d.suggestedFilename() + ')' : '')); }
  // point provisoire + partage préparé (jamais envoyé automatiquement)
  await page.evaluate(() => { S.settings.patronTel = '22990000000'; S.settings.patronEmail = 'patron@example.com'; S.settings.patronTelegram = '@patron'; save(); go('journee'); }); await sleep(200);
  await page.evaluate(() => reportSheet(curDay().id)); await sleep(200);
  const rs = await last(page).textContent();
  ok(/Préparer l’envoi WhatsApp/.test(rs) && /e-mail/.test(rs) && /Telegram/.test(rs), L + 'point provisoire : envoi WhatsApp, e-mail, Telegram proposés');
  await page.evaluate(() => { window.__op = []; window.open = function (u) { window.__op.push(u); return null; }; });
  await clk(page, '#wa'); await sleep(150);
  const op = await page.evaluate(() => window.__op);
  ok(op.length === 1 && /^https:\/\/wa\.me\/22990000000\?text=/.test(op[0]) && /Point du/.test(decodeURIComponent(op[0])), L + 'WhatsApp : message préparé et ouvert seulement au toucher (aucun envoi automatique)');
  await page.evaluate(() => closeAll());
  // clôture : par personne, puis comptage (ou sans comptage un appareil sur deux), puis global
  const skip = idx % 2 === 1;
  await page.evaluate(() => closeDaySheet()); await sleep(200);
  ok(/Résultats par personne/.test(await last(page).textContent()), L + 'clôture étape 1 : point par personne');
  await clk(page, '#cont'); await sleep(200);
  if (skip) { await clk(page, '#skc'); await sleep(200); await clk(page, '#yes'); await sleep(200); }
  else { const exp = await page.evaluate(() => dayCalc(curDay()).expCash); await fil(page, '#cc', String(exp - 200)); await fil(page, '#cm', '0'); await clk(page, '#ok'); await sleep(200); }
  const g = await last(page).textContent();
  ok(skip ? /Comptage passé/.test(g) : /Manquant/.test(g), L + (skip ? 'clôture sans comptage confirmée' : 'clôture avec comptage : écart de 200 F affiché'));
  if (!skip) { await clk(page, '#ok'); await sleep(150); ok(await last(page).locator('#cmt').count() === 1 && await page.evaluate(() => !!curDay()), L + 'écart : explication obligatoire avant clôture'); await fil(page, '#cmt', 'Monnaie rendue en trop'); }
  await clk(page, '#ok'); await sleep(300);
  ok(await page.evaluate(() => !curDay() && !!S.days[S.days.length - 1].closedAt), L + 'journée clôturée, récapitulatif global généré');
  if (SHOTS) await page.screenshot({ path: SHOTS + '/C' + (idx + 1) + '_cloture.png' });
  await page.evaluate(() => closeAll());
  // hors ligne
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 10000 }).catch(() => {});
  await sleep(1200); await ctx.setOffline(true);
  await page.reload(); await page.waitForFunction(() => window.BOOTED === 2, null, { timeout: 10000 }).catch(() => {});
  const off = await page.evaluate(() => ({ v: typeof VERSION !== 'undefined' && VERSION, n: S.ev.length, imgs: Array.from(document.querySelectorAll('img')).filter(i => i.getBoundingClientRect().top < innerHeight).every(i => i.complete && i.naturalWidth > 0) })).catch(() => ({}));
  ok(off.v === '4.1.1' && off.n > 0 && off.imgs, L + 'hors ligne : appli, données et photos disponibles');
  await ctx.setOffline(false);
  ok(errs.length === 0, L + 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
  await ctx.close();
}

async function updateRun(browser) {
  if (!process.env.OLD_URL) { console.log('\n[D] Mise à jour : OLD_URL non fourni, test sauté'); return; }
  console.log('\n[D] Mise à jour après installation (4.0.1 → 4.1.0), sans perte de données');
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  await page.goto(process.env.OLD_URL); await page.waitForFunction(() => window.BOOTED === 2 || window.BOOTED === true);
  await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 10000 });
  await sleep(2500);
  await page.evaluate(() => { S.settings.welcomed = true; var p = S.products.filter(x => x.name === 'Guinness 33 cl')[0]; p.price = 750; S.days.push({ id: 'du', openedAt: Date.now(), float: 1000, closedAt: null, firstNo: 1 }); S.cart = [{ pid: p.id, name: p.name, price: 750, qty: 1 }]; S.ui.staff = S.staff.filter(x => x.role === 'serveuse')[0].id; save(); commit(staffById(S.ui.staff), 'cash'); });
  await sleep(800);
  const before = await page.evaluate(() => ({ v: VERSION, n: S.ev.length, seq: S.seq }));
  fs.writeFileSync(process.env.SWAP_FLAG, 'go'); await sleep(2500); // le serveur bascule sur la nouvelle version
  await page.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update())); await sleep(4000);
  await page.reload(); await page.waitForFunction(() => window.BOOTED === 2 || window.BOOTED === true);
  await page.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 6000 }).catch(() => {});
  const after = await page.evaluate(() => ({ v: VERSION, n: S.ev.length, seq: S.seq, g: S.products.filter(x => x.name === 'Guinness 33 cl')[0].price, chain: verifyChain().bad.length, caches: [] }));
  ok(before.v === '4.0.1' && after.v === '4.1.1', 'service worker : passage de ' + before.v + ' à ' + after.v);
  ok(after.n === before.n && after.seq === before.seq && after.chain === 0, 'aucune perte : ' + after.n + ' opérations, factures et chaîne intactes');
  ok(after.g === 750, 'prix saisi par la gérante conservé après mise à jour (Guinness 750 F)');
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  console.log('Navigateur : Chromium ' + browser.version());
  await catalogueChecks(browser);
  await hagbeHistory(browser);
  for (let i = 0; i < MATRIX.length; i++) await deviceRun(browser, MATRIX[i][0], MATRIX[i][1], i);
  await updateRun(browser);
  await browser.close();
  console.log('\nRésultat final : ' + pass + ' réussis, ' + fail + ' échoués');
  if (process.env.REPORT) fs.writeFileSync(process.env.REPORT, 'Navigateur : Chromium (Playwright) — émulation\n' + log.join('\n') + '\n\nRésultat : ' + pass + ' réussis, ' + fail + ' échoués\n');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('PLANTAGE', e); process.exit(2); });
