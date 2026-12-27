import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { registerHooks } from 'node:module';
import { afterEach, beforeEach, mock, test } from 'node:test';
import { SignJWT } from 'jose';

// Node reads TypeScript by itself, it only has to be told where these are.
// A file loaded by start() passes its "?start=1" on, so all of the site is new.
const files = {
  'next/server': 'next/server.js',
  'next/headers': 'data:text/javascript,export const cookies = async () => globalThis.visitorCookies;',
};
registerHooks({
  resolve: (name, context, next) => next(
    name.startsWith('@/') ? new URL(`../${name.slice(2)}.ts${new URL(context.parentURL).search}`, import.meta.url).href : files[name] ?? name,
    context,
  ),
});

const PRODUCT = 'agency-lite';
const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const yes = async () => Response.json({ valid: true, product: PRODUCT });
const no = async () => Response.json({ valid: false, reason: 'revoked' });
const down = async () => { throw new TypeError('fetch failed'); };

const saved = { ...process.env };
const { fetch } = globalThis;
const { timeout } = AbortSignal;
beforeEach(() => mock.timers.enable({ apis: ['setTimeout', 'Date'] }));
afterEach(() => {
  mock.timers.reset();
  delete globalThis.visitorCookies;
  Object.assign(globalThis, { fetch });
  Object.assign(AbortSignal, { timeout });
  for (const name of Object.keys(process.env)) if (!(name in saved)) delete process.env[name];
  Object.assign(process.env, saved);
});

/** Lets finished answers arrive; the clock stands still. */
const settle = () => new Promise((done) => setImmediate(done));

/** A module as a freshly started site has it, with LICENSE_KEY in its settings. */
let starts = 0;
function start(path, key) {
  process.env.LICENSE_KEY = key;
  process.env.VERCEL_PROJECT_PRODUCTION_URL = 'www.client.test';
  return import(`../${path}?start=${starts += 1}`);
}

/** `server` is what the license server does and can be replaced. */
async function startSite(server, key = 'my-key') {
  const site = { server, questions: [], background: [], patience: 0 };
  Object.assign(globalThis, {
    fetch: (url, init) => { site.questions.push({ url, ...JSON.parse(init.body) }); return site.server(); },
  });
  Object.assign(AbortSignal, { timeout: (ms) => { site.patience = ms; } });
  const { isLicensed } = await start('lib/license.ts', key);
  /** Opens a page: true = the site, false = "License Required", undefined = still waiting. */
  site.visit = async () => {
    let opened;
    void isLicensed((work) => site.background.push(work)).then((answer) => { opened = answer; });
    await settle();
    return { get opened() { return opened; } };
  };
  return site;
}

test('without a key the site is closed and nobody is asked', async () => {
  for (const key of ['', '  ']) {
    const site = await startSite(yes, key);
    assert.equal((await site.visit()).opened, false);
    assert.equal(site.questions.length, 0);
  }
});

test('a good license is asked about once an hour, and nobody waits for the renewal', async () => {
  const site = await startSite(yes);
  assert.equal((await site.visit()).opened, true);
  assert.deepEqual(site.questions, [{ url: 'https://license-server-phi-eight.vercel.app/api/validate', key: 'my-key', product: PRODUCT, domain: 'www.client.test' }]);

  mock.timers.tick(59 * MINUTE);
  await site.visit();
  assert.equal(site.questions.length, 1);

  mock.timers.tick(MINUTE);
  site.server = () => new Promise(() => {});
  assert.equal((await site.visit()).opened, true);
  assert.equal((await site.visit()).opened, true);
  assert.equal(site.questions.length, 2, 'two visitors share one question');
});

test('a revoked license closes the site within the hour, a returned one opens it within a minute', async () => {
  const site = await startSite(yes);
  await site.visit();
  site.server = no;
  mock.timers.tick(60 * MINUTE);
  await site.visit();
  assert.equal((await site.visit()).opened, false);

  site.server = yes;
  assert.equal((await site.visit()).opened, false);
  mock.timers.tick(MINUTE);
  assert.equal((await site.visit()).opened, true);
});

test('an outage does not close a paid site, and the next question comes five minutes later', async () => {
  for (const outage of [
    down,
    async () => Response.json({ valid: false, error: 'database' }, { status: 503 }),
    async () => new Response('<html>Not found</html>', { status: 404 }),
    async () => Response.json({ error: 'too many requests' }, { status: 429 }),
  ]) {
    const site = await startSite(outage);
    assert.equal((await site.visit()).opened, true);
    mock.timers.tick(5 * MINUTE - 1);
    assert.equal((await site.visit()).opened, true);
    assert.equal(site.questions.length, 1);
    mock.timers.tick(1);
    await site.visit();
    assert.equal(site.questions.length, 2);
  }
});

test('an outage does not open a revoked site', async () => {
  const site = await startSite(no);
  assert.equal((await site.visit()).opened, false);
  site.server = down;
  for (let minute = 0; minute < 10; minute++) {
    mock.timers.tick(MINUTE);
    assert.equal((await site.visit()).opened, false);
  }
});

test('a slow server costs a visitor three seconds at most, and its late answer counts', async () => {
  let answer;
  const site = await startSite(() => new Promise((done) => { answer = done; }));
  const visitor = await site.visit();
  mock.timers.tick(3 * SECOND - 1);
  await settle();
  assert.equal(visitor.opened, undefined, 'still waiting');
  mock.timers.tick(1);
  await settle();
  assert.equal(visitor.opened, true);

  // After a quiet night the server itself needs three seconds to wake up.
  assert.ok(site.patience >= 10 * SECOND);
  assert.equal(site.background.length, 1, 'the question goes on after the page has been sent');
  answer(await no());
  await settle();
  assert.equal((await site.visit()).opened, false);
  assert.equal(site.questions.length, 1);
});

test('proxy: no license closes everything but the exceptions', async () => {
  const { NextRequest } = await import('next/server.js');
  let server = yes;
  Object.assign(globalThis, { fetch: () => server() });
  const { proxy } = await start('proxy.ts', 'my-key');
  const open = async (path) => {
    const response = await proxy(new NextRequest(`http://localhost:3000${path}`), { waitUntil() {} });
    return new URL(response.headers.get('location') ?? path, 'http://localhost:3000').pathname;
  };
  assert.equal(await open('/'), '/');

  server = no;
  mock.timers.tick(60 * MINUTE);
  await open('/');
  await settle();
  for (const path of ['/', '/privacy-policy', '/license-required-not', '/administrator']) assert.equal(await open(path), '/license-required', path);
  for (const path of ['/license-required', '/admin', '/api/admin/login']) assert.equal(await open(path), path);
});

test('admin sessions belong to the license key and end after a week', async () => {
  const site = await start('lib/admin-session.ts', ' my-key ');
  assert.equal(site.ADMIN_KEY, 'my-key');
  const session = await site.signAdminSession();
  assert.equal(await site.verifyAdminSession(session), true);
  assert.equal(await (await start('lib/admin-session.ts', 'another-key')).verifyAdminSession(session), false);
  mock.timers.tick(7 * 24 * 60 * MINUTE + SECOND);
  assert.equal(await site.verifyAdminSession(session), false);

  const other = await new SignJWT({ customer: true }).setProtectedHeader({ alg: 'HS256' }).sign(new TextEncoder().encode('my-key'));
  assert.equal(await site.verifyAdminSession(other), false);

  // Everybody can sign with an empty key.
  const unsigned = [{ alg: 'HS256' }, { admin: true }].map((part) => Buffer.from(JSON.stringify(part)).toString('base64url')).join('.');
  const forged = `${unsigned}.${createHmac('sha256', '').update(unsigned).digest('base64url')}`;
  for (const key of ['', ' ']) assert.equal(await (await start('lib/admin-session.ts', key)).verifyAdminSession(forged), false);
});

test('only the license key opens the admin panel', async () => {
  const signIn = async (key, typed) => {
    const jar = new Map();
    globalThis.visitorCookies = { set: (name, value) => jar.set(name, { value }), get: (name) => jar.get(name) };
    const { POST } = await start('app/api/admin/login/route.ts', key);
    const { status } = await POST(new Request('http://localhost:3000', { method: 'POST', body: JSON.stringify({ licenseKey: typed }) }));
    const { GET } = await start('app/api/admin/verify/route.ts', key);
    return [status, (await GET()).status];
  };
  assert.deepEqual(await signIn('my-key', ' my-key '), [200, 200]);
  const { GET } = await start('app/api/admin/verify/route.ts', 'a-new-key');
  assert.equal((await GET()).status, 401, 'the session of another key');
  assert.deepEqual(await signIn('my-key', 'another-key'), [401, 401]);
  assert.deepEqual(await signIn('', 'my-key'), [500, 401]);
});
