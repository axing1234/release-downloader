/* GitHub 星标榜。两个榜单分别缓存，定时器唤醒和弹窗刷新共享请求。 */
const hotProjects = (() => {
  const alarm = 'hot-projects-v1';
  const interval = 12 * 60 * 60 * 1000;
  const retry = 30 * 60 * 1000;
  const boards = ['pushed', 'created'];
  let running;

  async function fetchBoard(kind, token) {
    const since = new Date(Date.now() - 30 * 86400000).toISOString().slice(0,10);
    const params = new URLSearchParams({
      q: 'is:public archived:false fork:false stars:>100 ' + kind + ':>=' + since,
      sort: 'stars', order: 'desc', per_page: '100'
    });
    const headers = {Accept: 'application/vnd.github+json'};
    if (token) headers.Authorization = 'Bearer ' + token;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 11000);
    try {
      const res = await fetch('https://api.github.com/search/repositories?' + params, {
        headers, signal:controller.signal, redirect:'error', credentials:'omit', cache:'no-store'
      });
      if ([403,429].includes(res.status)) throw Error('GitHub 接口限流');
      if (res.status === 401) throw Error('请检查设置中的 Token');
      if (!res.ok) throw Error('GitHub 暂不可用');
      const data = await res.json();
      if (data.incomplete_results || !Array.isArray(data.items)) throw Error('榜单数据不完整');
      const items = data.items.filter(x => !x.private && !x.fork && !x.archived && /^[\w.-]+\/[\w.-]+$/.test(x.full_name))
        .slice(0,100).map(x => ({
          full_name:x.full_name, language:x.language, description:(x.description || '').slice(0,300),
          stargazers_count:x.stargazers_count, updated_at:x[kind+'_at']
        }));
      if (!items.length) throw Error('未获取到数据');
      return {items, time:Date.now(), next:Date.now()+interval};
    } finally { clearTimeout(timer); }
  }

  async function sync(force) {
    const cache = (await EXT.storage.local.get('hotBoards')).hotBoards || {};
    const due = boards.filter(k => force || !cache[k] || !(cache[k].next > Date.now()));
    if (due.length) {
      const {token} = await getSettings();
      await Promise.all(due.map(async k => {
        try { cache[k] = await fetchBoard(k,token); }
        catch (e) {
          cache[k] = {...cache[k], next:Date.now()+retry,
            warning:e.name === 'AbortError' ? '更新超时' : e.name === 'Error' ? e.message : '网络连接失败'};
        }
      }));
      await EXT.storage.local.set({hotBoards:cache});
    }
    // 时间以成功同步为准，反复唤醒后台不会推迟下一次更新。
    await EXT.alarms.create(alarm,{when:Math.min(...boards.map(k=>cache[k].next))});
    return cache;
  }
  function update(force = false) {
    if (!running) running = sync(force).finally(() => { running = null; });
    return running;
  }
  function wake() { update().catch(err => console.warn('热门项目更新失败',err.message)); }
  EXT.alarms.onAlarm.addListener(event => { if (event.name === alarm) wake(); });
  EXT.runtime.onInstalled.addListener(wake);
  EXT.runtime.onStartup.addListener(wake);
  // 浏览器可能在重启或重载后清除闹钟。仅在缺失时按缓存时间重建。
  if (EXT.alarms.get) {
    EXT.alarms.get(alarm).then(existing => { if (!existing) wake(); }).catch(wake);
  }
  return {update};
})();
