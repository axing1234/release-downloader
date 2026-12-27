/* 需求在弹窗本地提取关键词，关闭弹窗即清除。 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const input = $('need'), results = $('matches'), status = $('searchStatus');
  const app = document.querySelector('.app');
  let timer, request, composing = false, revision = 0, pending = false;
  const topics = [
    [/文件搜索|搜索文件/, 'file search'], [/文件恢复/, 'data recovery'], [/图片查看|看图/, 'image viewer'],
    [/二维码/, 'QR code'], [/桌面壁纸|动态壁纸/, 'wallpaper'], [/字幕生成|自动字幕/, 'subtitle generator'],
    [/视频压缩|视频转码/, 'video converter'], [/文件重命名|批量改名/, 'batch rename'],
    [/待办|任务管理/, 'todo'], [/记账/, 'expense tracker'], [/网速测试|网络测速/, 'speedtest'],
    [/PDF\s*编辑/i, 'PDF editor'], [/截图翻译|屏幕翻译/, 'screen translator'], [/截图|截屏/, 'screenshot'],
    [/录屏|屏幕录制/, 'screen recorder'], [/图片转文字|文字识别|图像识别|扫描识别/, 'OCR'],
    [/图片压缩/, 'image compression'], [/背景去除|抠图/, 'background removal'],
    [/视频下载|下载视频/, 'video downloader'], [/视频剪辑|视频编辑/, 'video editor'],
    [/语音识别|语音转文字/, 'speech recognition'], [/剪贴板|剪切板/, 'clipboard manager'],
    [/文件同步/, 'file sync'], [/文件管理/, 'file manager'], [/密码管理/, 'password manager'],
    [/思维导图/, 'mind map'], [/远程桌面|远程控制/, 'remote desktop'],
    [/翻译/, 'translator'], [/笔记/, 'note taking'], [/下载器|下载工具/, 'downloader'],
    [/浏览器插件|浏览器扩展/, 'browser extension'], [/去水印/, 'watermark removal'],
    [/音乐播放/, 'music player'], [/电子书/, 'ebook'], [/人工智能/, 'AI']
  ];

  function keywords(text) {
    const clean = text.trim().replace(/^(?:请|帮我|给我|我想要?|我需要|需要|找一?个?|寻找|推荐|一款|一个|可以|能|用于|免费|开源|的|\s)+/u, '')
      .replace(/(?:的|工具|软件|项目|应用|[？?。，！])+$/u, '').trim() || text.trim();
    if (!/[\u3400-\u9fff]/.test(text)) return text.trim();
    const hit = topics.find(([pattern]) => pattern.test(text));
    const extra = text.match(/[A-Za-z][A-Za-z0-9+#.-]*/g) || [];
    if (/安卓/.test(text)) extra.push('Android');
    if (/苹果电脑/.test(text)) extra.push('macOS');
    if (hit) {
      const words = hit[1].split(' ').concat(extra);
      return [...new Map(words.map(w => [w.toLowerCase(),w])).values()].join(' ');
    }
    return clean;
  }

  function node(tag, label, cls) {
    const n = document.createElement(tag);
    n.textContent = label;
    if (cls) n.className = cls;
    return n;
  }
  function mode(search, hot = false) {
    app.classList.toggle('searching', search);
    app.classList.toggle('popular', hot);
    $('byHot').setAttribute('aria-pressed', String(hot));
    $('byRepo').setAttribute('aria-pressed', String(!search && !hot));
    $('byNeed').setAttribute('aria-pressed', String(search));
    if (hot) return;
    if (search) input.focus();
    else $('repo').focus();
  }
  function suggestions() {
    status.textContent = '试试这些需求';
    const box = node('div', '', 'suggestions');
    for (const text of ['Windows 截图工具','图片转文字 OCR','视频下载器','剪贴板管理','开源笔记软件','PDF 编辑器']) {
      const b = node('button', text);
      b.onclick = () => { input.value = text; schedule(true); };
      box.append(b);
    }
    results.replaceChildren(box);
  }

  function project(item, rank = 0) {
    const name = item.full_name;
    const card = node('article', '', 'project');
    const title = node('a', name);
    title.href = 'https://github.com/' + name;
    title.target = '_blank';
    title.rel = 'noopener noreferrer';
    const action = node('button', '扫描');
    action.setAttribute('aria-label', '扫描 ' + name);
    action.onclick = () => {
      if ($('btnScan').disabled) {
        (app.classList.contains('popular') ? $('hotInfo') : status).textContent = '请等待当前任务完成';
        return;
      }
      $('repo').value = name;
      mode(false);
      $('btnScan').click();
    };
    const meta = ['★ ' + Number(item.stargazers_count || 0).toLocaleString('zh-CN'), item.language,
      item.updated_at && '更新于 ' + item.updated_at.slice(0,10)].filter(Boolean);
    if (rank) {
      title.prepend(node('span',String(rank).padStart(2,'0'),'rank'));
      if (kind === 'created' && item.updated_at) meta[meta.length - 1] = '创建于 ' + item.updated_at.slice(0,10);
    }
    card.append(title, action, node('p',item.description || '暂无项目简介'),node('small',meta.join('  ·  ')));
    return card;
  }

  async function search(query, id) {
    const controller = new AbortController();
    request = controller;
    const limit = setTimeout(() => controller.abort(), 12000);
    const term = keywords(query);
    const link = $('moreProjects');
    link.href = 'https://github.com/search?type=repositories&q=' + encodeURIComponent(term);
    link.hidden = false;
    status.textContent = '正在搜索「' + term + '」…';
    try {
      const settings = await getSettings();
      if (id !== revision) return;
      const headers = {Accept:'application/vnd.github+json'};
      if (settings.token) headers.Authorization = 'Bearer ' + settings.token;
      const params = new URLSearchParams({q:term + ' is:public archived:false', per_page:'20'});
      const response = await fetch('https://api.github.com/search/repositories?' + params, {
        headers, credentials:'omit', redirect:'error', signal:controller.signal
      });
      if (response.status === 401) throw new Error('请检查设置中的 GitHub Token');
      if ([403,429].includes(response.status)) throw new Error('搜索受限，请稍后重试或使用网页搜索');
      if (response.status === 422) throw new Error('请简化搜索词后再试');
      if (!response.ok) throw new Error('GitHub 暂不可用，请稍后重试');
      const data = await response.json();
      if (id !== revision) return;
      const items = data.items.filter(x => /^[\w.-]+\/[\w.-]+$/.test(x.full_name) && !x.private);
      status.textContent = '「' + term + '」 · ' + items.length + ' 个相关项目';
      results.replaceChildren(...items.map(item => project(item)));
      if (!items.length) results.append(node('p','没找到相关项目，试试更短的关键词或英文名称。','hint'));
    } catch (error) {
      if (id !== revision) return;
      status.textContent = '搜索未完成';
      const reason = error.name === 'AbortError' ? 'GitHub API 响应超时' :
        error.name === 'Error' ? error.message : '无法连接 GitHub API';
      results.replaceChildren(node('p',reason + '。可点击右上方链接在 GitHub 查看。','hint'));
    } finally {
      clearTimeout(limit);
      if (id === revision) pending = false;
    }
  }

  function cancel() {
    clearTimeout(timer);
    if (request) request.abort();
    revision++;
    pending = false;
  }
  function schedule(now) {
    cancel();
    $('moreProjects').hidden = true;
    const query = input.value.trim();
    if (!query) return suggestions();
    results.replaceChildren();
    if (/^(github_pat_|gh[pousr]_|sk-)|:\/\/[^/]+@/i.test(query)) {
      status.textContent = '疑似包含密钥，请删除后重新输入';
      return;
    }
    if (!now && query.length < 2) { status.textContent = '继续输入或按回车搜索'; return; }
    pending = true;
    status.textContent = '准备搜索…';
    const id = revision;
    timer = setTimeout(() => search(query,id),now ? 0 : 900);
  }
  input.oncompositionstart = () => { composing = true; cancel(); };
  input.oncompositionend = () => { composing = false; schedule(false); };
  input.oninput = e => { if (!composing && !e.isComposing) schedule(false); };
  $('needForm').onsubmit = e => { e.preventDefault(); if (!composing) schedule(true); };
  $('byNeed').onclick = () => mode(true);
  $('byRepo').onclick = () => {
    if (pending) { cancel(); status.textContent = '已暂停，按回车重新搜索'; }
    mode(false);
  };
  let kind = 'pushed', boards = {}, busy = false;
  const list = $('ranking'), language = $('language'), info = $('hotInfo');
  function renderHot() {
    const board = boards[kind] || {};
    const rows = board.items || [];
    const selected = language.value;
    language.replaceChildren(new Option('全部语言',''));
    for (const lang of [...new Set(rows.map(x => x.language).filter(Boolean))].sort()) {
      language.add(new Option(lang,lang,false,selected === lang));
    }
    const shown = rows.filter(x => !language.value || x.language === language.value);
    const when = board.time ? new Date(board.time).toLocaleString('zh-CN',
      {month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}) : '';
    const label = kind === 'created' ? '最近创建' : '最近推送';
    info.textContent = busy ? '正在同步 GitHub 热门项目…' :
      (board.warning ? board.warning + (when ? '，显示缓存' : '，稍后自动重试') :
        label + ' · ' + shown.length + ' 个项目') + (when ? ' · ' + when + ' 更新' : '');
    info.classList.toggle('warning',!!board.warning && !busy);
    list.replaceChildren(...shown.map((item,i) => project(item,i+1)));
    if (!shown.length) list.append(node('p',busy ? '正在读取榜单…' : '暂无数据，请检查网络后点击刷新。','hint'));
  }
  async function loadHot(force) {
    if (busy) return;
    busy = true;
    $('refreshHot').disabled = true;
    try {
      const stored = (await EXT.storage.local.get('hotBoards')).hotBoards;
      if (stored) boards = stored;
      renderHot();
      const res = await bgSend('hot-projects',{force});
      if (!res.boards) throw Error('后台不可用');
      boards = res.boards;
    } catch (_) {
      for (const key of ['pushed','created']) boards[key] = {...boards[key],warning:'获取榜单失败'};
    } finally {
      busy = false;
      $('refreshHot').disabled = false;
      renderHot();
    }
  }
  $('byHot').onclick = () => {
    if (pending) { cancel(); status.textContent = '已暂停，按回车重新搜索'; }
    mode(false,true);
    loadHot(false);
  };
  for (const [id,key] of [['recent','pushed'],['rising','created']]) {
    $(id).onclick = () => {
      kind = key;
      $('recent').setAttribute('aria-pressed',String(kind === 'pushed'));
      $('rising').setAttribute('aria-pressed',String(kind === 'created'));
      language.value = '';
      renderHot();
      list.scrollTop = 0;
    };
  }
  language.onchange = () => { renderHot(); list.scrollTop = 0; };
  $('refreshHot').onclick = () => loadHot(true);
  EXT.storage.onChanged.addListener((changes,area) => {
    if (!busy && area === 'local' && changes.hotBoards && changes.hotBoards.newValue) {
      boards = changes.hotBoards.newValue;
      renderHot();
    }
  });
  suggestions();
})();
