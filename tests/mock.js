// Finto Supabase per i test: HTTP finto, ma Postgres VERO con le regole RLS vere.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { Pool } = require('pg'); const jwt = require('jsonwebtoken');
const SECRET = 'test-secret-test-secret-test-secret-123';
const pool = new Pool({ host: '/tmp/pg', port: 5433, user: 'postgres', database: 'sb', max: 20 });
const PORT = +process.env.PORT || 54321; const STATIC = process.env.STATIC || '/home/claude/drivedar/out';
const FILES = '/tmp/sbfiles'; fs.mkdirSync(FILES, { recursive: true });
let AUTOCONFIRM = false; const refresh = new Map(); const signed = new Map(); const factors = new Map(); let LOG = [];
const tok = (u, aal = 'aal1') => {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const access_token = jwt.sign({ sub: u.id, email: u.email, role: 'authenticated', aal, amr: [{ method: aal === 'aal2' ? 'totp' : 'password', timestamp: Math.floor(Date.now() / 1000) }], session_id: 's' + u.id, exp }, SECRET);
  const rt = crypto.randomBytes(12).toString('hex'); refresh.set(rt, { id: u.id, aal });
  return { access_token, token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: rt, user: userJson(u) };
};
const userJson = u => ({ id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, email_confirmed_at: u.email_confirmed_at, created_at: u.created_at, app_metadata: { provider: 'email' }, user_metadata: u.raw_user_meta_data || {}, factors: (factors.get(u.id) || []).map(f => ({ id: f.id, factor_type: 'totp', status: f.status, friendly_name: f.name, created_at: new Date().toISOString(), updated_at: new Date().toISOString() })) });
const send = (res, code, obj, hdr = {}) => { res.writeHead(code, Object.assign({ 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, hdr)); res.end(obj === undefined ? '' : JSON.stringify(obj)); };
const err = (res, code, msg, ecode) => send(res, code, { code: ecode || code, error_code: ecode, msg, message: msg, error: ecode || 'error', error_description: msg });
const claims = req => { const h = req.headers.authorization || ''; const t = h.replace(/^Bearer /, ''); try { return jwt.verify(t, SECRET) } catch (e) { return null } };
async function asUser(c, fn) {
  const cl = await pool.connect();
  try { await cl.query('begin'); await cl.query(`set local role ${c ? 'authenticated' : 'anon'}`); await cl.query(`select set_config('request.jwt.claims',$1,true)`, [JSON.stringify(c || { role: 'anon' })]); const r = await fn(cl); await cl.query('commit'); return r }
  catch (e) { await cl.query('rollback').catch(() => {}); throw e } finally { cl.release() }
}
const body = req => new Promise(r => { const b = []; req.on('data', d => b.push(d)); req.on('end', () => r(Buffer.concat(b))) });
const getUser = async id => (await pool.query('select * from auth.users where id=$1', [id])).rows[0];
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'); const p = u.pathname;
  if (req.method === 'OPTIONS') return send(res, 204);
  try {
    // ---- statici (l'app)
    if (p.startsWith('/app/')) { const f = path.join(STATIC, p.slice(5) || 'index.html'); const ff = fs.existsSync(f) && fs.statSync(f).isDirectory() ? path.join(f, 'index.html') : f; if (!fs.existsSync(ff)) return err(res, 404, 'nf');
      const ext = path.extname(ff); res.writeHead(200, { 'content-type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }[ext] || 'application/octet-stream' }); return res.end(fs.readFileSync(ff)) }
    const b = await body(req); const j = (() => { try { return JSON.parse(b.toString() || '{}') } catch (e) { return {} } })();
    LOG.push(req.method + ' ' + p);
    // ---- auth
    if (p === '/test/autoconfirm') { AUTOCONFIRM = !!j.on; return send(res, 200, { ok: 1, on: AUTOCONFIRM }) }
    if (p === '/test/confirm') { await pool.query('update auth.users set email_confirmed_at=now() where lower(email)=lower($1)', [j.email]); return send(res, 200, { ok: 1 }) }
    if (p === '/test/log') { const l = LOG; LOG = []; return send(res, 200, l) }
    if (p === '/auth/v1/signup') {
      if (!j.email || !j.password || j.password.length < 6) return err(res, 422, 'Password should be at least 6 characters.', 'weak_password');
      const ex = (await pool.query('select * from auth.users where lower(email)=lower($1)', [j.email])).rows[0];
      if (ex) return send(res, 200, userJson(ex)); // come Supabase: non rivela se esiste
      const r = await pool.query("insert into auth.users(email,encrypted_password,raw_user_meta_data) values (lower($1),$2,$3) returning *", [j.email, crypto.createHash('sha256').update(j.password).digest('hex'), j.data || {}]);
      if (AUTOCONFIRM) { await pool.query('update auth.users set email_confirmed_at=now() where id=$1', [r.rows[0].id]); const u2 = await getUser(r.rows[0].id); return send(res, 200, tok(u2)); }
      return send(res, 200, userJson(r.rows[0]));
    }
    if (p === '/auth/v1/token') {
      const gt = u.searchParams.get('grant_type');
      if (gt === 'password') { const r = (await pool.query('select * from auth.users where lower(email)=lower($1)', [j.email || ''])).rows[0];
        if (!r || r.encrypted_password !== crypto.createHash('sha256').update(j.password || '').digest('hex')) return err(res, 400, 'Invalid login credentials', 'invalid_credentials');
        if (!r.email_confirmed_at) return err(res, 400, 'Email not confirmed', 'email_not_confirmed');
        return send(res, 200, tok(r)) }
      if (gt === 'refresh_token') { const x = refresh.get(j.refresh_token); if (!x) return err(res, 400, 'Invalid Refresh Token', 'refresh_token_not_found'); refresh.delete(j.refresh_token); return send(res, 200, tok(await getUser(x.id), x.aal)) }
    }
    if (p === '/auth/v1/user') { const c = claims(req); if (!c) return err(res, 401, 'invalid JWT', 'bad_jwt'); const r = await getUser(c.sub); if (!r) return err(res, 403, 'User not found', 'user_not_found');
      if (req.method === 'PUT' && j.password) await pool.query('update auth.users set encrypted_password=$2 where id=$1', [c.sub, crypto.createHash('sha256').update(j.password).digest('hex')]);
      return send(res, 200, userJson(r)) }
    if (p === '/auth/v1/logout') return send(res, 204);
    if (p === '/auth/v1/recover') return send(res, 200, {});
    if (p === '/auth/v1/factors' && req.method === 'POST') { const c = claims(req); const id = crypto.randomUUID(); const l = factors.get(c.sub) || []; l.push({ id, status: 'unverified', name: j.friendly_name }); factors.set(c.sub, l);
      return send(res, 200, { id, type: 'totp', friendly_name: j.friendly_name, totp: { qr_code: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>', secret: 'JBSWY3DPEHPK3PXP', uri: 'otpauth://totp/x?secret=JBSWY3DPEHPK3PXP' } }) }
    let m;
    if ((m = p.match(/^\/auth\/v1\/factors\/([^/]+)\/challenge$/))) return send(res, 200, { id: crypto.randomUUID(), type: 'totp', expires_at: Math.floor(Date.now() / 1000) + 300 });
    if ((m = p.match(/^\/auth\/v1\/factors\/([^/]+)\/verify$/))) { const c = claims(req); if (j.code !== '123456') return err(res, 422, 'Invalid TOTP code entered', 'mfa_verification_failed'); (factors.get(c.sub) || []).forEach(f => { if (f.id === m[1]) f.status = 'verified' }); return send(res, 200, tok(await getUser(c.sub), 'aal2')) }
    if ((m = p.match(/^\/auth\/v1\/factors\/([^/]+)$/)) && req.method === 'DELETE') { const c = claims(req); factors.set(c.sub, (factors.get(c.sub) || []).filter(f => f.id !== m[1])); return send(res, 200, { id: m[1] }) }
    // ---- rpc
    if ((m = p.match(/^\/rest\/v1\/rpc\/(\w+)$/))) { const c = claims(req); const keys = Object.keys(j);
      const r = await asUser(c, cl => cl.query(`select public.${m[1]}(${keys.map((k, i) => `${k} => $${i + 1}`).join(',')}) as r`, keys.map(k => typeof j[k] === 'object' && j[k] !== null ? JSON.stringify(j[k]) : j[k])));
      return send(res, 200, r.rows[0].r) }
    if ((m = p.match(/^\/rest\/v1\/(dd_\w+)$/)) && req.method === 'GET') { const c = claims(req); const r = await asUser(c, cl => cl.query(`select * from public.${m[1]}`)); return send(res, 200, r.rows) }
    // ---- storage
    if ((m = p.match(/^\/storage\/v1\/object\/sign\/(\w+)$/))) { const c = claims(req); const out = [];
      for (const pth of j.paths) { const ok = await asUser(c, cl => cl.query('select 1 from storage.objects where bucket_id=$1 and name=$2', [m[1], pth])); if (ok.rowCount) { const t = crypto.randomBytes(10).toString('hex'); signed.set(t, m[1] + '/' + pth); out.push({ path: pth, signedURL: `/object/sign/${m[1]}/${pth}?token=${t}`, error: null }) } else out.push({ path: pth, signedURL: null, error: 'Either the object does not exist or you do not have access to it' }) }
      return send(res, 200, out) }
    if ((m = p.match(/^\/storage\/v1\/object\/sign\/(.+)$/)) && req.method === 'GET') { const f = signed.get(u.searchParams.get('token')); if (f !== decodeURIComponent(m[1])) return err(res, 400, 'bad token'); res.writeHead(200, { 'content-type': 'image/jpeg', 'access-control-allow-origin': '*' }); return res.end(fs.readFileSync(path.join(FILES, f.replace(/\//g, '__')))) }
    if ((m = p.match(/^\/storage\/v1\/object\/(\w+)\/(.+)$/)) && req.method === 'POST') { const c = claims(req); const name = decodeURIComponent(m[2]);
      if (b.length > 600000) return err(res, 413, 'Payload too large', 'EntityTooLarge');
      const ct = req.headers['content-type'] || '';
      if (!/^image\/(jpeg|webp|png)/.test(ct)) return err(res, 415, 'mime type not supported: ' + ct, 'InvalidMimeType');
      try { await asUser(c, cl => cl.query('insert into storage.objects(bucket_id,name,owner,metadata) values ($1,$2,$3,$4)', [m[1], name, c.sub, { size: b.length, mimetype: ct }])) }
      catch (e) { return err(res, 403, 'new row violates row-level security policy: ' + e.message, 'Unauthorized') }
      fs.writeFileSync(path.join(FILES, (m[1] + '/' + name).replace(/\//g, '__')), b); return send(res, 200, { Key: m[1] + '/' + name, Id: crypto.randomUUID() }) }
    if (p.startsWith('/realtime/')) return err(res, 404, 'no realtime in test');
    return err(res, 404, 'not found ' + p);
  } catch (e) { return send(res, 400, { code: e.code || 'P0001', message: e.message, details: null, hint: null }) }
}).listen(PORT, () => console.log('mock on', PORT));
