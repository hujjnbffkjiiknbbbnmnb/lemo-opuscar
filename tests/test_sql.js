// Test delle regole del server: ogni riga "OK" è una regola verificata su Postgres vero.
const { createClient } = require('@supabase/supabase-js');
const URL = 'http://localhost:54321', KEY = 'sb_publishable_test';
let fails = 0, n = 0;
const ok = (c, msg) => { n++; if (c) console.log('  ok  ' + msg); else { fails++; console.log('  FAIL ' + msg) } };
const rid = () => Math.random().toString(36).slice(2, 12);
async function mk(email, role, extra = {}) {
  const c = createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  await c.auth.signUp({ email, password: 'Password-123' });
  await fetch(URL + '/test/confirm', { method: 'POST', body: JSON.stringify({ email }) });
  const { data, error } = await c.auth.signInWithPassword({ email, password: 'Password-123' }); if (error) throw error;
  c.id = data.user.id;
  const r = await push(c, [{ t: 'dd_profiles', op: 'up', row: { id: c.id, role, data: Object.assign({ first: email.split('@')[0], last: 'Test' }, extra) } },
    { t: 'dd_private', op: 'up', row: { id: c.id, data: { login: email, phone: '3331234567', age: role === 'allievo' ? '14-17' : '18+' } } }]);
  if (r.err.length) throw new Error(JSON.stringify(r.err));
  return c;
}
async function push(c, items) { const { data, error } = await c.rpc('dd_push', { p: items }); if (error) throw error; return data }
const up = (t, row) => ({ t, op: 'up', row });
async function sync(c, since) { const { data, error } = await c.rpc('dd_sync', since ? { p_since: since } : {}); if (error) throw error; return data }
const ids = (d, t) => d[t].map(x => x.id);
(async () => {
  const sfx = rid();
  const T = await mk(`tit${sfx}@t.it`, 'titolare'), I = await mk(`ist${sfx}@t.it`, 'istruttore'), A = await mk(`all${sfx}@t.it`, 'allievo', { step: 2 }),
    B = await mk(`bb${sfx}@t.it`, 'allievo'), O = await mk(`osp${sfx}@t.it`, 'ospite'), X = await mk(`x${sfx}@t.it`, 'allievo'), T2 = await mk(`t2${sfx}@t.it`, 'titolare');
  console.log('Autoscuole e iscrizioni');
  const S1 = 's1' + sfx, S2 = 's2' + sfx;
  let r = await push(T, [up('dd_schools', { id: S1, owner: T.id, verified: true, data: { name: 'Valenti', city: 'Marsala', verify: { status: 'ok' }, policy: { hours: 24, late: 'pagata' } } }),
    up('dd_members', { id: 'm' + rid(), user_id: T.id, school_id: S1, role: 'titolare', status: 'ok' })]);
  ok(!r.err.length, 'il titolare crea la sua autoscuola');
  let d = await sync(T); const s1 = d.dd_schools.find(x => x.id === S1);
  ok(s1 && s1.verified === false && s1.data.verify.status === 'none', 'la spunta non se la può dare da solo');
  r = await push(X, [up('dd_schools', { id: 'sx' + sfx, owner: X.id, data: { name: 'Finta' } })]); ok(r.err.length === 1, 'un allievo non può creare autoscuole');
  r = await push(X, [up('dd_members', { id: 'm' + rid(), user_id: X.id, school_id: S1, status: 'ok' })]); ok(r.err.length === 1, 'nessuno si iscrive da solo come "confermato"');
  r = await push(X, [up('dd_members', { id: 'm' + rid(), user_id: T.id, school_id: S1, status: 'pending' })]); ok(r.err.length === 1, 'non si iscrive un altro al posto suo');
  await push(T2, [up('dd_schools', { id: S2, owner: T2.id, data: { name: 'Altra', city: 'Trapani' } }), up('dd_members', { id: 'm' + rid(), user_id: T2.id, school_id: S2, role: 'titolare', status: 'ok' })]);
  const mA = 'ma' + sfx, mI = 'mi' + sfx, mB = 'mb' + sfx;
  r = await push(A, [up('dd_members', { id: mA, user_id: A.id, school_id: S1, status: 'pending', role: 'titolare' })]); ok(!r.err.length, 'l\'allievo chiede di entrare');
  d = await sync(A); ok(d.dd_members.find(x => x.id === mA).role === 'allievo', 'il ruolo dell\'iscrizione lo decide il server (non "titolare")');
  r = await push(A, [up('dd_members', { id: mA, status: 'ok' })]); ok(r.err.length === 1, 'l\'allievo non si approva da solo');
  await push(I, [up('dd_members', { id: mI, user_id: I.id, school_id: S1, status: 'pending' })]);
  await push(B, [up('dd_members', { id: mB, user_id: B.id, school_id: S2, status: 'pending' })]);
  r = await push(T, [up('dd_members', { id: mA, status: 'ok' }), up('dd_members', { id: mI, status: 'ok' })]); ok(!r.err.length, 'il titolare approva allievo e istruttore');
  r = await push(T, [up('dd_members', { id: mB, status: 'ok' })]); ok(r.err.length === 1, 'un titolare non approva gli iscritti di un\'altra autoscuola');
  await push(T2, [up('dd_members', { id: mB, status: 'ok' })]);

  console.log('Chi vede chi (minorenni)');
  const see = async (c, who) => (await sync(c)).dd_profiles.some(p => p.id === who.id);
  ok(await see(I, A), 'l\'istruttore vede il suo allievo');
  ok(!(await see(O, A)), 'uno sconosciuto NON vede il profilo dell\'allievo');
  ok(!(await see(B, A)), 'un allievo di un\'altra autoscuola NON lo vede');
  ok(!(await see(T2, A)), 'il titolare di un\'altra autoscuola NON lo vede');
  ok(await see(O, T), 'lo staff è visibile a tutti (si può contattare)');
  d = await sync(I); ok(d.dd_private.some(p => p.id === A.id && p.data.phone), 'lo staff vede il telefono dell\'allievo');
  d = await sync(B); ok(!d.dd_private.some(p => p.id === A.id), 'gli altri non vedono email e telefono');
  d = await sync(O); ok(!d.dd_members.some(m => m.status !== 'ok' && m.user_id !== O.id), 'le richieste in attesa non sono pubbliche');

  console.log('Messaggi');
  const msg = (c, to, text, kind = 'text') => push(c, [up('dd_msgs', { id: 'g' + rid(), sender: c.id, recipient: to.id, kind, data: { text, ts: Date.now() } })]);
  ok((await msg(O, A, 'ciao')).err.length === 1, 'uno sconosciuto non può scrivere a un allievo');
  ok((await msg(B, A, 'ciao')).err.length === 1, 'un allievo di un\'altra autoscuola nemmeno');
  ok((await msg(T2, A, 'ciao')).err.length === 1, 'lo staff di un\'altra autoscuola nemmeno');
  ok(!(await msg(O, T, 'info?')).err.length, 'chiunque può chiedere informazioni all\'autoscuola');
  ok(!(await msg(I, A, 'domani guida')).err.length, 'l\'istruttore scrive al suo allievo');
  ok(!(await msg(A, I, 'ok!')).err.length, 'l\'allievo risponde');
  r = await push(X, [up('dd_msgs', { id: 'g' + rid(), sender: I.id, recipient: A.id, data: { text: 'falso' } })]); ok(r.err.length === 1, 'non si scrive a nome di un altro');
  d = await sync(B); ok(!d.dd_msgs.some(m => m.recipient === A.id || m.sender === A.id), 'i messaggi li leggono solo i due interessati');
  d = await sync(A); const m1 = d.dd_msgs.find(m => m.sender === I.id);
  r = await push(A, [up('dd_msgs', { id: m1.id, read: true, data: { text: 'modificato' } })]); d = await sync(A);
  const m1b = d.dd_msgs.find(m => m.id === m1.id); ok(m1b.read === true && m1b.data.text === 'domani guida', 'chi riceve segna "letto" ma non cambia il testo');

  console.log('Guide');
  const tomorrow = new Date(Date.now() + 36 * 3600e3), soon = new Date(Date.now() + 3 * 3600e3);
  const day = d => d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' }), hm = d => d.toLocaleTimeString('it-IT', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit' });
  const L1 = 'l1' + sfx, L2 = 'l2' + sfx;
  r = await push(I, [up('dd_lessons', { id: L1, school_id: S1, student: A.id, instructor: I.id, type: 'guida', data: { date: day(tomorrow), time: hm(tomorrow), dur: 60, status: 'prog', paid: false } }),
    up('dd_lessons', { id: L2, school_id: S1, student: A.id, instructor: I.id, type: 'guida', data: { date: day(soon), time: hm(soon), dur: 60, status: 'prog', paid: false } })]);
  ok(!r.err.length, 'l\'istruttore fissa due guide');
  r = await push(I, [up('dd_lessons', { id: 'l3' + sfx, school_id: S1, student: B.id, instructor: I.id, type: 'guida', data: {} })]); ok(r.err.length === 1, 'non si fissa una guida a un allievo di altri');
  r = await push(T2, [up('dd_lessons', { id: 'l4' + sfx, school_id: S1, student: A.id, type: 'guida', data: {} })]); ok(r.err.length === 1, 'un\'altra autoscuola non scrive nella tua agenda');
  d = await sync(B); ok(!d.dd_lessons.length, 'le guide non sono visibili ad altri');
  d = await sync(A); ok(d.dd_lessons.filter(l => l.student === A.id).length === 2, 'l\'allievo vede le sue guide');
  // allievo senza app: guida con solo nome e telefono, visibile solo allo staff della sua autoscuola
  const G1 = 'g1' + sfx;
  r = await push(I, [up('dd_lessons', { id: G1, school_id: S1, student: null, instructor: I.id, type: 'guida', data: { date: day(tomorrow), time: hm(tomorrow), dur: 60, status: 'prog', paid: false, lic: 'B', guest: { n: 'Mario Rossi', p: '3331112222' } } })]);
  ok(r.err.length === 0, 'lo staff fissa una guida per un allievo senza app');
  let dg = await sync(I); ok(dg.dd_lessons.some(l => l.id === G1 && l.data.guest.n === 'Mario Rossi'), 'lo staff la rivede dopo la sincronizzazione');
  dg = await sync(A); ok(!dg.dd_lessons.some(l => l.id === G1), 'gli allievi non vedono le guide degli allievi senza app');
  dg = await sync(B); ok(!dg.dd_lessons.some(l => l.id === G1), 'nemmeno chi è di un\'altra autoscuola vede nome e telefono');
  dg = await sync(T2); ok(!dg.dd_lessons.some(l => l.id === G1), 'né lo staff di un\'altra autoscuola');
  r = await push(T2, [up('dd_lessons', { id: 'g2' + sfx, school_id: S1, student: null, type: 'guida', data: { guest: { n: 'Intruso' } } })]); ok(r.err.length === 1, 'un\'altra autoscuola non può scrivere guide nella tua agenda');
  r = await push(A, [up('dd_lessons', { id: 'g3' + sfx, school_id: S1, student: null, type: 'guida', data: { guest: { n: 'Io' } } })]); ok(r.err.length === 1, 'un allievo non può fissare guide, nemmeno senza allievo');
  r = await push(I, [up('dd_lessons', { id: G1, data: { date: day(tomorrow), time: hm(tomorrow), dur: 90, status: 'prog', paid: true, lic: 'B', guest: { n: 'Mario Rossi', p: '3331112222' } } })]); ok(r.err.length === 0, 'lo staff sposta e segna pagata la guida senza app');
  r = await push(I, [{ t: 'dd_lessons', op: 'del', row: { id: G1 } }]); ok(r.err.length === 0, 'lo staff può eliminarla');
  r = await push(A, [up('dd_lessons', { id: L1, data: Object.assign({}, d.dd_lessons.find(l => l.id === L1).data, { paid: true }) })]); ok(r.err.length === 1, 'l\'allievo non può segnarsi "pagata"');
  r = await push(A, [up('dd_lessons', { id: L1, data: Object.assign({}, d.dd_lessons.find(l => l.id === L1).data, { status: 'disdetta', charged: true }) }),
    up('dd_lessons', { id: L2, data: Object.assign({}, d.dd_lessons.find(l => l.id === L2).data, { status: 'disdetta', charged: false }) })]);
  ok(!r.err.length, 'l\'allievo disdice');
  d = await sync(A); ok(d.dd_lessons.find(l => l.id === L1).data.charged === false && d.dd_lessons.find(l => l.id === L2).data.charged === true, 'gratis o a pagamento lo calcola il server (24 ore)');

  console.log('Bacheca, commenti, bip');
  const P1 = 'p1' + sfx, P2 = 'p2' + sfx, P3 = 'p3' + sfx;
  ok(!(await push(T, [up('dd_posts', { id: P1, school_id: S1, author: T.id, kind: 'foto', data: { text: 'Benvenuti', ts: Date.now() } })])).err.length, 'lo staff pubblica');
  ok(!(await push(A, [up('dd_posts', { id: P2, school_id: S1, author: A.id, kind: 'foto', data: { text: 'mio post' } })])).err.length, 'l\'allievo pubblica nella sua autoscuola');
  ok((await push(A, [up('dd_posts', { id: 'px' + sfx, school_id: S1, author: A.id, kind: 'promo', data: {} })])).err.length === 1, 'l\'allievo non pubblica offerte');
  ok((await push(O, [up('dd_posts', { id: 'py' + sfx, school_id: S1, author: O.id, kind: 'foto', data: {} })])).err.length === 1, 'chi non è iscritto non pubblica');
  await push(T, [up('dd_posts', { id: P3, school_id: S1, author: T.id, kind: 'patentato', data: { student: A.id } })]);
  d = await sync(O); ok(ids(d, 'dd_posts').includes(P1) && !ids(d, 'dd_posts').includes(P2) && !ids(d, 'dd_posts').includes(P3), 'fuori dall\'autoscuola si vedono solo i post dello staff (non quelli dei ragazzi)');
  ok(!(await push(O, [up('dd_comments', { id: 'c1' + sfx, post_id: P1, author: O.id, st: 'ok', data: { text: 'bello' } })])).err.length, 'si commenta un post visibile');
  ok((await push(O, [up('dd_comments', { id: 'c2' + sfx, post_id: P2, author: O.id, st: 'ok', data: { text: 'x' } })])).err.length === 1, 'non si commenta un post che non si vede');
  await push(A, [up('dd_comments', { id: 'c3' + sfx, post_id: P1, author: A.id, st: 'ok', data: { text: 'sei uno stronzo' } }), up('dd_comments', { id: 'c4' + sfx, post_id: P1, author: A.id, st: 'ok', data: { text: 'chiamami 333 123 4567' } })]);
  d = await sync(A); ok(d.dd_comments.find(c => c.id === 'c3' + sfx).st === 'no' && d.dd_comments.find(c => c.id === 'c4' + sfx).st === 'rev', 'parolacce e numeri di telefono fermati dal server');
  d = await sync(O); ok(!d.dd_comments.some(c => c.author === A.id), 'i commenti dei ragazzi non si vedono da fuori');
  await push(A, [up('dd_comments', { id: 'c3' + sfx, st: 'ok' })]); d = await sync(A); ok(d.dd_comments.find(c => c.id === 'c3' + sfx).st === 'no', 'un commento bloccato non si sblocca da solo');
  ok(!(await push(A, [up('dd_bips', { id: P1 + ':' + A.id, post_id: P1, user_id: A.id })])).err.length, 'bip al post');
  ok((await push(A, [up('dd_bips', { id: P1 + ':' + I.id, post_id: P1, user_id: I.id })])).err.length === 1, 'non si mette il bip a nome di altri');

  console.log('Ruoli, blocchi, spunta');
  ok((await push(A, [up('dd_profiles', { id: A.id, role: 'titolare' })])).err.length === 1, 'l\'allievo non si promuove titolare');
  await push(A, [up('dd_profiles', { id: A.id, blocked: false, data: { first: 'Anna', last: 'Test', step: 2 } })]);
  r = await push(I, [up('dd_profiles', { id: A.id, data: { first: 'Hacker', last: 'X', step: 5, light: 'g' } })]);
  d = await sync(A); const pa = d.dd_profiles.find(p => p.id === A.id); ok(pa.data.first === 'Anna' && pa.data.step === 5 && pa.data.light === 'g', 'lo staff cambia solo stato patente e semaforo, non il nome');
  r = await push(B, [up('dd_profiles', { id: A.id, data: { step: 7 } })]); ok(r.err.length === 1, 'nessun altro tocca il profilo');
  r = await push(T, [up('dd_schools', { id: S1, data: Object.assign({}, s1.data, { verify: { status: 'ok' } }), verified: true })]); d = await sync(T);
  ok(d.dd_schools.find(x => x.id === S1).verified === false, 'il titolare non si mette la spunta blu');

  console.log('Amici e chiamate');
  ok((await push(O, [up('dd_friends', { id: 'f1' + sfx, a: O.id, b: A.id, status: 'pending' })])).err.length === 1, 'uno sconosciuto non può chiedere l\'amicizia a un minorenne');
  const AF = await mk(`af${sfx}@t.it`, 'allievo'); await push(AF, [up('dd_members', { id: 'maf' + sfx, user_id: AF.id, school_id: S1, status: 'pending' })]); await push(T, [up('dd_members', { id: 'maf' + sfx, status: 'ok' })]);
  ok(!(await push(AF, [up('dd_friends', { id: 'f2' + sfx, a: AF.id, b: A.id, status: 'ok' })])).err.length === false, 'l\'amicizia non si auto-accetta');
  ok(!(await push(AF, [up('dd_friends', { id: 'f3' + sfx, a: AF.id, b: A.id, status: 'pending' })])).err.length, 'compagno di autoscuola: richiesta di amicizia');
  ok((await push(AF, [up('dd_friends', { id: 'f3' + sfx, status: 'ok' })])).err.length === 1, 'chi chiede non accetta al posto dell\'altro');
  ok(!(await push(A, [up('dd_friends', { id: 'f3' + sfx, status: 'ok' })])).err.length, 'chi riceve accetta');
  ok(!(await msg(AF, A, 'ciao amico')).err.length, 'tra amici ci si scrive');
  const C1 = 'k1' + sfx;
  ok((await push(O, [up('dd_calls', { id: 'k0' + sfx, caller: O.id, callee: A.id, status: 'ringing' })])).err.length === 1, 'uno sconosciuto non chiama un allievo');
  ok(!(await push(A, [up('dd_calls', { id: C1, caller: A.id, callee: I.id, status: 'ringing', data: { ts: Date.now() } })])).err.length, 'l\'allievo chiama l\'istruttore');
  ok(!(await push(I, [up('dd_calls', { id: C1, status: 'answered' }), up('dd_msgs', { id: 'c_' + C1, sender: A.id, recipient: I.id, kind: 'call', read: true, data: { st: 'answered' } })])).err.length, 'l\'istruttore risponde e la chiamata finisce in chat');
  ok((await push(I, [up('dd_msgs', { id: 'c_zzz' + sfx, sender: A.id, recipient: I.id, kind: 'call', data: {} })])).err.length === 1, 'niente messaggi finti a nome di altri anche con le chiamate');

  console.log('Foto (Storage privato)');
  const img = Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAA//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AN//Z', 'base64');
  const upl = async (c, p) => (await c.storage.from('drivedar').upload(p, img, { contentType: 'image/jpeg' })).error;
  ok(!(await upl(A, `u/${A.id}/a.jpg`)), 'foto profilo nella propria cartella');
  ok(!!(await upl(A, `u/${T.id}/a.jpg`)), 'non nella cartella di un altro');
  ok(!(await upl(A, `s/${S1}/p.jpg`)), 'foto nella bacheca della sua autoscuola');
  ok(!!(await upl(A, `s/${S2}/p.jpg`)), 'non nella bacheca di un\'altra');
  const pair = [A.id, I.id].sort().join('_'); ok(!(await upl(A, `m/${pair}/x.jpg`)), 'foto in chat con l\'istruttore');
  ok(!!(await upl(O, `m/${[O.id, A.id].sort().join('_')}/x.jpg`)), 'uno sconosciuto non manda foto a un allievo');
  const sg = async (c, p) => (await c.storage.from('drivedar').createSignedUrls([p], 60)).data[0].signedUrl;
  ok(!!(await sg(I, `u/${A.id}/a.jpg`)), 'l\'istruttore vede la foto profilo dell\'allievo');
  ok(!(await sg(O, `u/${A.id}/a.jpg`)), 'uno sconosciuto NO');
  ok(!(await sg(B, `m/${pair}/x.jpg`)), 'le foto in chat le vedono solo i due');
  ok((await A.storage.from('drivedar').upload(`u/${A.id}/big.jpg`, Buffer.alloc(700000), { contentType: 'image/jpeg' })).error, 'foto troppo grandi rifiutate');

  console.log('Sincronizzazione');
  d = await sync(A); const since = d.now; await new Promise(r => setTimeout(r, 50));
  await msg(I, A, 'nuovo'); await push(I, [{ t: 'dd_lessons', op: 'del', row: { id: L2 } }]);
  const inc = await sync(A, since); ok(inc.dd_msgs.length === 1 && inc.dd_profiles.length === 0 && inc.deleted.some(x => x.id === L2), 'scarica solo le novità e le cancellazioni');

  console.log('Management');
  const ADM = await mk(`boss${sfx}@t.it`, 'ospite');
  ok(!!(await ADM.rpc('dd_admin_stats')).error, 'senza essere admin: niente numeri');
  const { Client } = require('pg'); const pg = new Client({ host: '/tmp/pg', port: 5433, user: 'postgres', database: 'sb' }); await pg.connect();
  await pg.query('insert into dd_admins values ($1)', [`boss${sfx}@t.it`]);
  ok(!!(await ADM.rpc('dd_admin_stats')).error, 'con email admin ma senza codice dal telefono: niente');
  const { data: f } = await ADM.auth.mfa.enroll({ factorType: 'totp' }); const { data: v, error: ve } = await ADM.auth.mfa.challengeAndVerify({ factorId: f.id, code: '123456' });
  const st = await ADM.rpc('dd_admin_stats'); ok(!st.error && st.data.msgs >= 4 && st.data.lessons >= 1, 'admin con codice: numeri veri (' + (st.data && st.data.msgs) + ' messaggi, ' + (st.data && st.data.lessons) + ' guide)');
  d = await sync(ADM); ok(!d.dd_msgs.length, 'nemmeno il Management legge i messaggi privati');
  ok(d.dd_profiles.some(p => p.id === A.id), 'il Management vede gli account (per bloccarli)');
  r = await push(ADM, [up('dd_schools', { id: S1, verified: true })]); d = await sync(T); ok(d.dd_schools.find(x => x.id === S1).verified === true, 'il Management dà la spunta blu');
  r = await push(ADM, [up('dd_profiles', { id: X.id, blocked: true })]);
  ok((await msg(X, T, 'spam')).err.length === 1, 'un account bloccato non scrive più');
  await pg.query('delete from dd_admins where email=$1', [`boss${sfx}@t.it`]); await pg.end();

  console.log('Cancellazione account');
  ok(!(await AF.rpc('dd_delete_me')).error, 'l\'allievo cancella il suo account');
  d = await sync(A); ok(!d.dd_profiles.some(p => p.id === AF.id) && !d.dd_msgs.some(m => m.sender === AF.id), 'spariscono profilo e messaggi');
  ok(!!(await T.rpc('dd_delete_me')).error, 'il titolare prima deve chiudere l\'autoscuola');
  const anon = createClient(URL, KEY, { auth: { persistSession: false } }); ok(!!(await anon.rpc('dd_sync')).error, 'senza accesso non si legge nulla');

  console.log(`\n${n - fails}/${n} regole verificate` + (fails ? `  ·  ${fails} FALLITE` : ''));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('ERRORE', e); process.exit(2) });
