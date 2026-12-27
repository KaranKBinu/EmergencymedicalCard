// Run against a disposable local database only. Creates a synthetic user.
import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:' + (process.env.PORT || '3000');
let cookie = 'session=invalid';
async function check(path, status, body, method = body ? 'POST' : 'GET') {
  const result = await fetch(base + path, {
    method, headers: { cookie, 'content-type': 'application/json' },
    body: JSON.stringify(body), redirect: 'manual'
  });
  assert.equal(result.status, status, path + ' returned ' + result.status);
  console.log(status, path);
  cookie = result.headers.get('set-cookie')?.split(';')[0] ?? cookie;
  return result;
}
await check('/', 200);
await check('/dashboard', 307);
await check('/api/auth/session', 401);
const user = {email: process.env.TEST_EMAIL || crypto.randomUUID() + '@example.test', password: crypto.randomUUID()};
await check('/api/auth/register', 200, user);
await check('/api/auth/register', 400, user);
await check('/api/auth/login', 200, user);
assert.equal((await (await check('/api/auth/session', 200)).json()).user.role, 'USER');
await check('/api/admin/users', 401);
await check('/dashboard', 200);
const data = {name:'Sample', dob:'2000-01-01', bloodGroup:'A+', history:[{date:'2020',description:'Sample'}]};
const save = async body => (await check('/api/records/me', 200, body, 'PUT')).json();
const record = await save(data);
await check("/api/records/me", 400, {...data,dob:"2000-02-30"}, "PUT");
assert.equal(record.history.length, 1);
assert.equal((await save({...data,history:undefined})).history.length, 1);
await check('/api/records/me',400,{...data,name:''},'PUT');
const shared = await (await check('/api/records/public/' + record.id, 200)).json();
assert.equal(shared.name, data.name);
assert.equal(shared.history[0].description, 'Sample');
assert.equal((await save({...data,history:[]})).history.length,0);
await check('/api/auth/logout',200,{});
await check('/api/records/public/' + record.id, 200);
await check('/public/' + record.id, 200);
await check('/api/records/me',401);
