// 点击工具栏图标：打开（或切换到）圆桌页面
async function openApp() {
  const url = chrome.runtime.getURL('app.html');
  const [tab] = await chrome.tabs.query({ url });
  if (tab) {
    await chrome.tabs.update(tab.id, { active: true });
    await chrome.windows.update(tab.windowId, { focused: true });
    return tab;
  }
  await chrome.tabs.create({ url });
  return null;
}
chrome.action.onClicked.addListener(() => { openApp(); });

// 右键菜单：选中网页上的文字，直接发到快问或圆桌
function setupMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: 'rt-quick', title: '⚡ 用 AI 圆桌快问这段文字', contexts: ['selection'] });
    chrome.contextMenus.create({ id: 'rt-debate', title: '🪑 作为参考资料，开一场圆桌讨论', contexts: ['selection'] });
  });
}
chrome.runtime.onStartup.addListener(setupMenus);
let pending = null;
async function handleMenu(info, tab) {
  pending = { mode: info.menuItemId === 'rt-quick' ? 'quick' : 'debate', text: String(info.selectionText || '').slice(0, 20000), title: (tab && tab.title) || '' };
  const existing = await openApp();
  if (existing) chrome.tabs.sendMessage(existing.id, { type: 'incoming' }).catch(() => {});
}
chrome.contextMenus.onClicked.addListener(handleMenu);
chrome.runtime.onMessage.addListener((m, _s, send) => {
  if (m && m.type === 'getPending') { send(pending); pending = null; }
});

// 一键更新后插件会重启：重启完自动重新打开圆桌页面
chrome.runtime.onInstalled.addListener((d) => {
  setupMenus();
  if (d.reason === 'update' || d.reason === 'install') chrome.tabs.create({ url: chrome.runtime.getURL('app.html') });
});

// 定时重跑：到时间了，叫圆桌页面开始（页面没开就在后台打开它）
if (chrome.alarms) chrome.alarms.onAlarm.addListener(async (a) => {
  if (a.name !== 'rt-sched') return;
  const url = chrome.runtime.getURL('app.html');
  const [tab] = await chrome.tabs.query({ url });
  if (tab) chrome.tabs.sendMessage(tab.id, { type: 'tick' }).catch(() => {});
  else chrome.tabs.create({ url, active: false });
});
