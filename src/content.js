// 注入到 AI 网页里：负责输入问题、点击发送、等待并读取回答。
(() => {
  if (window.__aiRoundtableAgent) return;
  window.__aiRoundtableAgent = true;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const visible = (el) => !!el && el.isConnected && el.getClientRects().length > 0;
  const q = (sel) => { if (!sel) return []; try { return [...document.querySelectorAll(sel)]; } catch { return []; } };
  const cls = (el) => (typeof el.className === 'string' ? el.className : (el.className && el.className.baseVal) || '');
  const label = (el) => [el.getAttribute('aria-label'), el.getAttribute('data-testid'), el.getAttribute('title'), el.id, cls(el)].join(' ');

  async function waitFor(fn, timeout, step = 300) {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      const v = fn();
      if (v) return v;
      await sleep(step);
    }
    return null;
  }

  function findInput(cfg) {
    let els = q(cfg.input).filter(visible);
    if (!els.length) {
      els = q('textarea, [contenteditable="true"], [contenteditable="plaintext-only"]')
        .filter(visible).filter((e) => !e.closest('[aria-hidden="true"]') && !e.readOnly);
    }
    // 回答里的代码块有时也是可编辑框：取页面上位置最靠下的那个，才是真正的输入框
    els.sort((a, b) => a.getBoundingClientRect().bottom - b.getBoundingClientRect().bottom);
    return els[els.length - 1] || null;
  }

  function findSend(cfg) {
    const own = q(cfg.send).filter(visible);
    if (own.length) return own[own.length - 1];
    const cands = q('button, [role="button"]').filter(visible).filter((b) => /send|发送|發送|傳送|传送|submit|提交|送信/i.test(label(b)));
    return cands[cands.length - 1] || null;
  }

  const isDisabled = (b) => b.disabled || b.getAttribute('aria-disabled') === 'true' || /(^|[\s_-])disabled/i.test(cls(b));

  function isGenerating(cfg) {
    if (q(cfg.stop).some(visible)) return true;
    if (q(cfg.streaming).length) return true;
    return q('button, [role="button"]').some((b) => visible(b) && /stop|停止|中断|中止|ストップ/i.test(
      [b.getAttribute('aria-label'), b.getAttribute('data-testid'), b.getAttribute('title')].join(' ')));
  }

  const GENERIC_RESPONSE = '.markdown, .markdown-body, .prose, [class*="markdown"], [class*="Markdown"]';
  function responses(cfg, sel) {
    const all = q(sel || cfg.response || GENERIC_RESPONSE);
    return all.filter((e) => !all.some((o) => o !== e && o.contains(e)));
  }
  // 读取回答文字；链接保留成“文字 (网址)”，方便事实核查附来源
  const textOf = (el) => {
    if (!el) return '';
    const t = (el.innerText || el.textContent || '').trim();
    const seen = new Set(); const refs = [];
    for (const a of el.querySelectorAll('a[href^="http"]')) {
      if (seen.has(a.href)) continue; seen.add(a.href);
      refs.push(`- ${(a.innerText || '').trim().slice(0, 60) || '链接'}: ${a.href}`);
    }
    return refs.length ? `${t}\n\n来源链接：\n${refs.join('\n')}` : t;
  };

  function inputText(el) { return el.tagName === 'TEXTAREA' || el.tagName === 'INPUT' ? el.value : el.innerText; }

  async function setText(el, text) {
    el.focus();
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, text);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }
    // 富文本输入框：先清空，再模拟输入
    document.execCommand('selectAll', false);
    document.execCommand('delete', false);
    document.execCommand('insertText', false, text);
    await sleep(100);
    const probe = text.slice(0, 30).replace(/\s+/g, '');
    if (!inputText(el).replace(/\s+/g, '').includes(probe)) {
      // 不支持 insertText 的编辑器：退回到模拟粘贴
      const dt = new DataTransfer();
      dt.setData('text/plain', text);
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
      await sleep(200);
    }
    if (!inputText(el).replace(/\s+/g, '').includes(probe)) {
      el.textContent = text;
      el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
    }
  }

  function pressEnter(el) {
    for (const type of ['keydown', 'keypress', 'keyup']) {
      el.dispatchEvent(new KeyboardEvent(type, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
    }
  }

  // 识别“要重新登录 / 人机验证”这类拦截页面。识别到就马上停下，不再反复自动操作（越试越容易被风控）
  // noInput=true 时才用“页面上有登录按钮”这条（有的网站不登录也能聊，页面上一直挂着登录按钮）
  function detectBlocker(noInput) {
    if (/(^|\/)(login|signin|sign-in|sign_in|auth|passport)(\/|$|\?)/i.test(location.pathname) || /passport\.|accounts\.google\.com|^auth\./i.test(location.hostname)) return 'login';
    const big = (el) => { const r = el.getBoundingClientRect(); return r.width > 60 && r.height > 60 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; };
    const inModal = (el) => !!el.closest('[role="dialog"], [aria-modal="true"]');
    // 人机验证：只认弹窗里、或整页没有输入框时出现的大块验证框（不认右下角的 reCAPTCHA v3 小标志和隐形组件）
    if (q('iframe').some((f) => visible(f) && big(f) && (noInput || inModal(f)) && /recaptcha|hcaptcha|turnstile|captcha|challenges\.cloudflare/i.test(f.src || '') && !/size=invisible/i.test(f.src || ''))) return 'captcha';
    for (const d of q('[role="dialog"], [aria-modal="true"]').filter(visible)) {
      const t = (d.innerText || '').slice(0, 800);
      if (/验证码|人机验证|安全验证|verify you are human|i'm not a robot|ロボットではありません/i.test(t)) return 'captcha';
      // 登录弹窗：要有登录字样，并且有密码 / 手机号 / 邮箱输入框（普通的公告弹窗不算）
      if (/(^|[^退])(登录|登入)|ログイン|サインイン|\blog ?in\b|\bsign ?in\b/i.test(t) && d.querySelector('input[type="password"], input[type="tel"], input[type="email"], input[autocomplete="username"]')) return 'login';
    }
    const exact = /^(登录|登入|立即登录|登录\/注册|log ?in|sign ?in|ログイン|サインイン)$/i;
    if (noInput && q('button, a, [role="button"]').some((b) => visible(b) && exact.test((b.innerText || '').trim()))) return 'login';
    // 用量上限：只看网站自己的提示条 / 弹出提示，不看 AI 的回答内容
    if (q('[role="alert"], [class*="toast"], [class*="Toast"], [class*="snackbar"], [class*="limit"]').filter(visible).some((e) => !e.closest('.markdown, .prose, [class*="markdown"]') && RATE_RE.test((e.innerText || '').slice(0, 300)))) return 'rate';
    return null;
  }
  const RATE_RE = /(usage|message|rate) ?limit|limit reached|too many requests|reached (your|the) limit|请求(过于|太)频繁|次数(已)?(用完|达到上限)|额度(已)?用完|上限に達し/i;
  const BLOCK_MSG = { login: '[login] 这个网站要求重新登录（或登录已过期）。请在这个网页里登录一次，之后可以重试。', captcha: '[captcha] 这个网站弹出了人机验证。请在这个网页里手动完成验证，之后可以重试。', rate: '[rate] 这个网站提示用量已到上限或请求太频繁。请稍后再试，或这次换一家。' };
  let curCfg = {};
  const checkBlock = () => { const b = detectBlocker(!findInput(curCfg)); if (b) throw new Error(BLOCK_MSG[b]); };

  let stopRequested = false;

  let status = () => {};
  async function ask(text, cfg, onProgress, onSent, images) {
    stopRequested = false; curCfg = cfg || {};
    status('正在找输入框…');
    checkBlock();
    const input = await waitFor(() => { checkBlock(); return findInput(cfg); }, 30000);
    if (!input) { const b = detectBlocker(true); throw new Error(b ? BLOCK_MSG[b] : '找不到输入框。请确认这个网站已经登录，且页面能正常聊天。'); }

    // 同时盯住“配置的回答选择器”和“通用规则”，哪个先出现新回答就用哪个
    const sels = [...new Set([cfg.response, GENERIC_RESPONSE].filter(Boolean))];
    const base = sels.map((sel) => { const r = responses(cfg, sel); return { sel, n: r.length, last: textOf(r[r.length - 1]) }; });

    status('正在输入问题…');
    await setText(input, text);
    await sleep(400);
    if (images && images.length) {
      status('正在附上图片…');
      try {
        const dt = new DataTransfer();
        for (const im of images) {
          const bin = atob(im.data.split(',')[1]); const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          dt.items.add(new File([arr], String(im.name || 'image').replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }));
        }
        input.focus();
        const handled = !input.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
        if (!handled) {
          const fi = q('input[type="file"]').filter((f) => !f.disabled && (!f.accept || /image|\*|png|jpe?g/i.test(f.accept)))[0];
          if (fi) { fi.files = dt.files; fi.dispatchEvent(new Event('change', { bubbles: true })); }
        }
        await sleep(3000);
      } catch (e) { status('图片没有贴上，继续发文字…'); }
    }
    status('正在点发送…');
    const send = await waitFor(() => { const b = findSend(cfg); return b && !isDisabled(b) ? b : null; }, images && images.length ? 40000 : 5000);
    if (send) send.click(); else pressEnter(input);
    try { onSent && onSent(); } catch (e) {}
    status(send ? '已点击发送，等待回答出现…' : '没找到发送按钮，已按回车，等待回答出现…');

    const t0 = Date.now();
    const detect = () => {
      checkBlock();
      for (const b of base) {
        const r = responses(cfg, b.sel);
        if (r.length > b.n) return b.sel;
        if (r.length && r.length === b.n && b.n > 0 && textOf(r[r.length - 1]) !== b.last && b.sel === cfg.response) return b.sel;
      }
      return null;
    };
    let useSel = await waitFor(detect, 20000, 400);
    if (!useSel) {
      const cur = findInput(cfg) || input;
      if (inputText(cur).trim().length > 0) {
        pressEnter(cur); // 再试一次回车
        useSel = await waitFor(detect, 15000, 400);
        if (!useSel) throw new Error('消息好像没有发出去（没找到可用的发送按钮）。');
      } else {
        useSel = await waitFor(detect, 60000, 500);
        if (!useSel) throw new Error('消息已发出，但没读取到回答。可能网站改版了，需要在“网站设置 → 高级”里改“回答”选择器。');
      }
    }

    // 读取流式输出，直到停止变化
    let last = '';
    let stableSince = Date.now();
    for (;;) {
      await sleep(600);
      const r = responses(cfg, useSel);
      const txt = textOf(r[r.length - 1]);
      if (txt !== last) { last = txt; stableSince = Date.now(); onProgress(txt); }
      const gen = isGenerating(cfg);
      if (stopRequested) break;
      if (!gen && last && Date.now() - stableSince > 2500) break;
      if (gen && Date.now() - stableSince > 180000) break; // 3 分钟没动静
      if (Date.now() - t0 > 15 * 60000) break;
    }
    if (!last) throw new Error('回答是空的。');
    return last;
  }

  chrome.runtime.onConnect.addListener((port) => {
    if (port.name !== 'ai-roundtable') return;
    port.onMessage.addListener(async (m) => {
      if (m.type === 'ping') return port.postMessage({ type: 'pong', hasInput: !!findInput(m.cfg || {}), blocker: detectBlocker(!findInput(m.cfg || {})) });
      if (m.type === 'stop') {
        stopRequested = true;
        const b = q(m.cfg && m.cfg.stop).find(visible); if (b) b.click();
        return;
      }
      if (m.type === 'ask') {
        status = (t) => { try { port.postMessage({ type: 'status', text: t }); } catch {} };
        try {
          const text = await ask(m.text, m.cfg, (t) => { try { port.postMessage({ type: 'progress', text: t }); } catch {} }, () => { try { port.postMessage({ type: 'sent' }); } catch {} }, m.images);
          port.postMessage({ type: 'done', text });
        } catch (e) {
          try { port.postMessage({ type: 'error', error: e.message || String(e) }); } catch {}
        }
      }
    });
  });
})();
