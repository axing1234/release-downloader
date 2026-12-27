import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

let now = Date.UTC(2026, 11, 1), alarm, wake, requests = 0, fail = false;
const store = {};
const EXT = {
  storage: {local: {get:async()=>structuredClone(store),set:async value=>Object.assign(store,value)}},
  alarms: {create:async(name,opts)=>{alarm = {name,...opts};}, onAlarm:{addListener(fn){wake=fn;}}},
  runtime:{onInstalled:{addListener(){}},onStartup:{addListener(){}}}
};
const context = vm.createContext({
  EXT, console, AbortController, URLSearchParams, clearTimeout, setTimeout,
  Date:class extends Date {static now(){return now;}},
  getSettings:async()=>({}),
  fetch:async url=>{
    requests++;
    const query=new URL(url);
    assert.equal(query.origin,'https://api.github.com');
    assert.equal(query.searchParams.get('sort'),'stars');
    if (fail && url.includes('created')) return {status:429};
    return {ok:true,json:async()=>({items:[{full_name:'test/demo',stargazers_count:101}]})};
  }
});
const hot = vm.runInContext(readFileSync(new URL('../extension/src/hot.js',import.meta.url),'utf8')+'\nhotProjects',context);
await Promise.all([hot.update(),hot.update()]);
assert.equal(requests,2);
assert.equal(alarm.when,now+12*3600000);
now=alarm.when-1;
await hot.update();
assert.equal(requests,2);
now++;
fail=true;
wake(alarm);
const result=await hot.update();
assert.equal(requests,4);
assert.equal(result.pushed.time,now);
assert.equal(result.created.time,now-12*3600000);
assert.equal(result.created.items[0].full_name,'test/demo');
assert.ok(result.created.warning);
assert.equal(alarm.when,now+1800000);
now=alarm.when;
fail=false;
await hot.update();
assert.equal(requests,5);
assert.equal(store.hotBoards.created.warning,undefined);
await hot.update(true);
assert.equal(requests,7);
console.log('PASS: 12h, coalescing, offline cache, partial retry, manual refresh');
