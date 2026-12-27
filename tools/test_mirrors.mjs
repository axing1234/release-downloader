import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../'+f, import.meta.url),'utf8');
const pool = JSON.parse(read('routes.json'));
const manifest = JSON.parse(read('extension/manifest.json'));
const storage = {routePool:{ver:3,ts:Date.now(),routes:[{prefix:'https://retired.example/'}]}};
const local = {get:async()=>storage,set:async obj=>Object.assign(storage,obj)};
const c = vm.createContext({chrome:{storage:{local}},URL,AbortController,setTimeout,clearTimeout});
vm.runInContext(read('extension/src/common.js'),c);
assert.equal(JSON.stringify(c.BUILTIN_ROUTES),JSON.stringify(pool.routes));
assert.equal(JSON.stringify(c.BUILTIN_SITES),JSON.stringify(pool.sites));
for (const url of [...pool.routes.map(r=>r.prefix).filter(Boolean),...pool.sites.map(s=>s.base),...c.ROUTE_POOL_CHANNELS,...c.API_CHANNELS.map(x=>x.base)]) {
  assert.ok(manifest.host_permissions.includes(new URL(url).origin+'/*'),url);
}
c.fetch = async()=>({ok:true,json:async()=>({...pool,version:3})});
await c.loadRoutePool(false);
assert.equal(c.POOL_ROUTES.length,0);
c.fetch = async()=>({ok:true,json:async()=>pool});
assert.equal((await c.loadRoutePool(true)).from,'remote');
assert.equal(c.POOL_ROUTES.length,pool.routes.length);
const bg=read('extension/src/bg.js');
vm.runInContext(bg.slice(bg.indexOf('var API_STAGGER_MS'),bg.indexOf('function apiVia')),c);
c.API_STAGGER_MS=1;
const calls=[];
c.fetch=async(url,opt)=>{
  calls.push(url);
  if(url.startsWith(c.API_BASE)) return {ok:false,status:403};
  assert.equal(opt.headers.Authorization,undefined);
  if(calls.length===2) return {ok:false,status:429};
  return {ok:true,json:async()=>calls.length===3?{}:[{tag_name:'ok'}]};
};
assert.equal((await c.ghFetch('/releases',{}))[0].tag_name,'ok');
calls.length=0;
await assert.rejects(c.ghFetch('/releases',{token:'test'}),{status:403});
assert.deepEqual(calls,[c.API_BASE+'/releases']);
console.log('PASS: pool consistency, permissions, stale pool, API fallback and token isolation');
