import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import vm from 'node:vm';

const src = file => readFileSync(new URL('../extension/src/' + file, import.meta.url), 'utf8');
const bg = src('bg.js');
const storage = {};
let rules = [], dynamic = [{id:9101}];
const chrome = {
  storage: {local:{get: async () => storage, set: async data => Object.assign(storage, data)}},
  scripting: {getRegisteredContentScripts: async () => [], registerContentScripts: async () => {}},
  declarativeNetRequest: {
    updateDynamicRules: async change => { dynamic = dynamic.filter(r => !change.removeRuleIds.includes(r.id)); },
    updateSessionRules: async change => { rules = change.addRules; }
  }
};
const c = vm.createContext({chrome, console, URL, refreshPoolLazy() {}});
vm.runInContext(src('common.js'), c);
vm.runInContext(bg.slice(bg.indexOf('var DNR_REDIRECT_ID'), bg.indexOf('function cacheKeyOf')), c);
assert.equal((await c.getSettings()).githubChinese,true);
assert.equal((await c.getSettings()).ghBoost,true);
let direct = 1200, mirror = 500;
c.probeOneSite = async site => {
  const ms = site.name === 'GitHub' ? direct : site.name === 'gh-proxy.at9.net' ? mirror : 0;
  return {...site, ok: !!ms, ms};
};
await c.refreshBoost(false);
assert.equal(dynamic.length,0);
assert.equal((await c.boostState()).site.name,'gh-proxy.at9.net');
const redirect = rules.find(x => x.action.type === 'redirect');
const match = new RegExp(redirect.condition.regexFilter, 'i');
const route = path => match.test('https://github.com/'+path) && !rules.some(rule =>
  rule.action.type === 'allow' && ('https://github.com/'+path).startsWith(rule.condition.urlFilter.slice(1)));
for (const path of ['a/b','a/b/releases','a/b/issues','a/b/pulls']) assert.ok(route(path),path);
for (const path of ['login','settings/profile','login/oauth','a/b?key=123','a/b/settings','a/b/releases/download/v1/a.zip']) assert.ok(!route(path),path);
direct = 520;
await c.refreshBoost(true);
assert.equal(rules.length,0);
direct = 0;
await c.refreshBoost(true);
assert.ok(rules.length);
mirror = 0;
await c.refreshBoost(true);
assert.equal(rules.length,0);
await c.saveSettings({ghSite:'https://gh-proxy.at9.net'});
await c.refreshBoost(true);
assert.equal(rules.length,0);
let resume;
const pending = new Promise(resolve => resume = resolve);
c.probeOneSite = async site => {await pending; return {...site, ok:true, ms:100};};
const check = c.refreshBoost(true);
await new Promise(resolve => setImmediate(resolve));
await c.setBoost(false);
resume();
await check;
assert.equal(rules.length,0);
assert.equal((await c.getSettings()).ghBoost,false);
console.log('PASS: defaults, routing, fallback, pin and concurrent disable');
