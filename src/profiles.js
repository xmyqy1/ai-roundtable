// 各家 AI 的优势和劣势（大致倾向，2026 年底的网页版体验；各家更新很快，仅供挑选参考）
// 能力分 1–5。推荐时根据问题的类型给各项能力加权，挑出最合适的几位。
const AI_DIMS = [
  { k: 'reason', n: '逻辑推理' }, { k: 'write', n: '写作表达' }, { k: 'code', n: '编程技术' }, { k: 'search', n: '联网查证' },
  { k: 'cn', n: '中文与国内' }, { k: 'creative', n: '创意点子' }, { k: 'long', n: '长资料' }, { k: 'critic', n: '挑刺纠错' },
];
const AI_TYPES = {
  think: { n: '深度思考型', c: '#7c5cff' }, all: { n: '全能型', c: '#2f80ed' }, search: { n: '搜索查证型', c: '#14a38b' },
  cn: { n: '中文生活型', c: '#e0703a' }, long: { n: '长文阅读型', c: '#c2902f' }, other: { n: '其他', c: '#8a8780' },
};
// flaky: 自动操作时容易掉线、要反复重新登录的网站，默认不推荐
const _aiProf = (type, s, tag, pros, cons, best, flaky) => {
  const [reason, write, code, search, cn, creative, long, critic] = s;
  return { type, s: { reason, write, code, search, cn, creative, long, critic }, tag, pros, cons, best, flaky: !!flaky };
};
const AI_PROFILES = {
  claude: _aiProf('think', [5, 5, 5, 3, 3, 4, 5, 5], '最会想清楚、写清楚的那位',
    ['复杂问题拆得细，推理稳', '中文写作自然，改稿质量高', '编程、技术方案很强', '敢直接指出你方案的漏洞'],
    ['实时信息、最新新闻偏弱', '对国内生活、平台规则了解有限', '免费额度少，高峰会限额'],
    '主持人、改稿、技术方案、需要严谨推理的决定'),
  chatgpt: _aiProf('all', [5, 4, 5, 4, 3, 5, 4, 4], '知识面最广的全能选手',
    ['什么题都能接，知识面广', '点子多，能给出很多选项', '能联网搜索、读文件看图', '总结归纳清楚，适合当裁判'],
    ['容易顺着你说、讨好用户', '中文偶尔有翻译腔', '自信地说错时不容易察觉'],
    '总结裁判、头脑风暴、各类通用问题'),
  gemini: _aiProf('search', [5, 4, 4, 5, 2, 4, 5, 3], '背靠 Google 搜索的资料达人',
    ['联网搜索实时、范围广', '能一次读超长资料和视频、图片', '数理推理强'],
    ['国内话题和中文语境了解少', '回答有时笼统、格式化', '对争议话题偏保守'],
    '查最新事实、读长资料、海外信息'),
  deepseek: _aiProf('think', [5, 4, 5, 3, 4, 3, 3, 4], '推理硬核、中文好的思考者',
    ['数学、逻辑、编程推理很强', '思考过程透明，能看到它怎么想', '中文理解地道，免费好用'],
    ['高峰期常“服务器繁忙”', '联网搜索不如专门的搜索型 AI', '敏感话题会回避'],
    '算账、逻辑分析、技术问题、反方挑错'),
  dola: _aiProf('cn', [3, 4, 3, 4, 5, 4, 3, 2], '接地气、反应快的生活助手',
    ['口语化，说人话，回答快', '熟悉抖音、消费、生活类热点', '适合从普通用户角度看问题'],
    ['深度推理一般', '容易附和别人的观点', '对自动操作敏感，可能被登出'],
    '生活消费、用户视角、短视频与营销', true),
  doubao: _aiProf('cn', [3, 4, 3, 4, 5, 4, 3, 2], '最懂国内生活的中文助手',
    ['中文表达自然、接地气', '熟悉抖音、电商、国内热点', '回答快，适合普通人视角'],
    ['深度推理一般', '容易附和别人的观点', '对自动操作敏感，可能被登出'],
    '国内生活、营销文案、用户视角', true),
  kimi: _aiProf('long', [4, 4, 4, 5, 5, 3, 5, 3], '一次能读完一堆文件的阅读专家',
    ['超长文档、多个文件一起读', '联网搜索来源多，会列出处', '中文资料丰富'],
    ['点子和创意偏少', '回答容易偏长'],
    '带合同、报告、论文等资料的讨论'),
  qwen: _aiProf('cn', [4, 4, 4, 3, 5, 3, 4, 3], '稳重的中文办公能手',
    ['中文办公文档处理好', '电商、阿里生态相关熟悉', '编程能力不错'],
    ['风格较平，观点不够鲜明', '联网查证一般'],
    '办公写作、电商运营、中文资料整理'),
  qwenchat: _aiProf('all', [4, 4, 4, 3, 4, 3, 4, 3], '国际版千问，中英都能聊',
    ['中英双语都不错', '编程、推理均衡'], ['观点不够鲜明', '联网查证一般'], '需要中英对照的问题'),
  yuanbao: _aiProf('search', [4, 4, 3, 5, 5, 3, 3, 3], '能搜公众号的中文搜索员',
    ['能搜微信公众号等国内内容', '可选深度思考模型', '国内资讯更新快'],
    ['公众号内容质量参差', '原创观点偏少'], '查国内资讯、政策、口碑'),
  grok: _aiProf('search', [4, 3, 4, 5, 2, 4, 3, 4], '敢说直话的热点观察员',
    ['X（推特）上的实时热点', '说话直接，不怕唱反调', '推理不错'],
    ['中文一般', '偶尔不够严谨'], '海外热点、反方挑战'),
  perplexity: _aiProf('search', [3, 3, 3, 5, 2, 2, 3, 3], '每句话都带出处的查证员',
    ['回答附来源链接，最适合事实核查', '搜索快、覆盖广'],
    ['不擅长长篇讨论和表态', '创意少'], '事实核查、查数据和规定'),
  copilot: _aiProf('search', [4, 3, 4, 4, 2, 3, 3, 3], '带 Bing 搜索的微软助手',
    ['Bing 联网搜索', '熟悉 Office、Windows 场景'], ['回答偏短，讨论深度一般', '中文语境一般'], '办公软件问题、快速查证'),
  lechat: _aiProf('all', [3, 3, 4, 3, 2, 3, 3, 3], '速度很快的欧洲选手',
    ['响应快', '欧洲视角、隐私友好'], ['中文明显弱'], '英文问题、欧洲相关'),
  poe: _aiProf('other', [3, 3, 3, 3, 3, 3, 3, 3], '一个账号用很多模型',
    ['能切换多家模型'], ['积分有限', '水平取决于选的机器人'], '想用其他平台没有的模型'),
  chatglm: _aiProf('cn', [4, 4, 4, 4, 5, 3, 4, 3], '均衡的国产全能型',
    ['中文均衡，能联网', '学术和办公都能用'], ['观点不够鲜明'], '中文通用问题、学习'),
  yiyan: _aiProf('cn', [3, 4, 3, 4, 5, 3, 3, 2], '百度出品，中文常识扎实',
    ['百度搜索，中文常识多', '古文、诗词、传统文化强'], ['推理深度一般', '容易说套话'], '中文常识、传统文化'),
  hailuo: _aiProf('long', [3, 4, 3, 3, 4, 4, 5, 2], '能读长文、文笔不错',
    ['长文本处理好', '文笔、故事感不错'], ['推理和挑错偏弱'], '长文写作、故事创意'),
  xinghuo: _aiProf('cn', [3, 3, 3, 3, 4, 3, 3, 2], '讯飞出品，教育办公向',
    ['教育、学习类内容熟悉'], ['讨论深度一般'], '学习辅导、教育问题'),
  metaso: _aiProf('search', [3, 3, 2, 5, 5, 2, 3, 3], '中文搜索、带来源的研究助手',
    ['中文网页和学术搜索，附来源', '整理资料脉络清楚'], ['不适合辩论和表态'], '中文资料查证、学术调研'),
};

// 问题类型：关键词命中后，给相应能力加权
const AI_TOPICS = [
  { k: 'code', n: '编程技术', re: /代码|编程|程序|bug|报错|python|javascript|\b(js|java|api|sql|app)\b|数据库|算法|插件|部署|服务器|前端|后端|github|脚本|excel ?公式|网站开发|写个网站/i, w: { code: 3, reason: 1 } },
  { k: 'money', n: '算账理财', re: /投资|理财|股票|基金|利率|贷款|房贷|收益|成本|预算|报价|定价|利润|财务|税|多少钱|划算|概率|计算|存款|工资|收入/, w: { reason: 3, critic: 1, search: 1 } },
  { k: 'biz', n: '工作决策', re: /创业|辞职|跳槽|工作|职业|公司|业务|客户|市场|产品|运营|管理|团队|合同|谈判|offer|该不该|要不要|选哪个|值不值得/i, w: { reason: 2, critic: 2, creative: 1 } },
  { k: 'write', n: '写作改稿', re: /文案|改稿|润色|写一|邮件|文章|标题|简历|演讲|稿|翻译|措辞|提示词|prompt|作文|写信|回信|书信|信件|致辞/i, w: { write: 3, creative: 1, critic: 1 } },
  { k: 'creative', n: '创意点子', re: /创意|点子|想法|起名|名字|品牌|故事|剧本|视频|设计|广告|slogan|seedance|分镜|镜头|画面|活动|策划/i, w: { creative: 3, write: 1 } },
  { k: 'fresh', n: '最新事实', re: /最新|今年|明年|新闻|政策|规定|法律|法规|价格|行情|最近|官方|签证|评测|哪家好|排名/, w: { search: 3, critic: 1 } },
  { k: 'cn', n: '国内生活', re: /中国|国内|北京|上海|深圳|广州|抖音|淘宝|拼多多|微信|小红书|高考|社保|户口|医保|买房|装修|彩礼|结婚/, w: { cn: 3, search: 1 } },
  { k: 'study', n: '学习研究', re: /论文|研究|学术|考试|学习|课程|原理|科学|医学|健康|症状|孩子|教育/, w: { reason: 2, search: 2, critic: 1 } },
  { k: 'long', n: '长资料', re: /文档|合同|论文|报告|资料|pdf|附件|这份|全文/i, w: { long: 3 } },
];

// 根据问题和资料推荐参与的 AI。avail: 可用的网站 key 列表；status: 网站检查状态
function recommendAIs(question, material, avail, opts = {}) {
  const text = String(question || '') + '\n' + String(material || '').slice(0, 2000);
  const w = { reason: 1, critic: 1 };
  const topics = AI_TOPICS.filter((t) => t.re.test(text));
  if (String(material || '').length > 3000 && !topics.some((t) => t.k === 'long')) topics.push(AI_TOPICS.find((t) => t.k === 'long'));
  if (!topics.length) w.creative = 1, w.write = 1;
  for (const t of topics) for (const [d, v] of Object.entries(t.w)) w[d] = (w[d] || 0) + v;
  const status = opts.status || {}; const fav = new Set(opts.prefer || []);
  const scored = avail.filter((k) => AI_PROFILES[k]).map((k) => {
    const s = AI_PROFILES[k].s; let score = 0; const contrib = [];
    for (const [d, v] of Object.entries(w)) { score += v * s[d]; contrib.push([d, v * s[d]]); }
    const st = status[k]; if (st && st.ok === false && Date.now() - st.at < 12 * 3600000) score *= 0.7;
    if (fav.has(k)) score *= 1.06; // 平时常用的稍微优先
    contrib.sort((a, b) => b[1] - a[1]);
    const why = contrib.filter(([d]) => s[d] >= 4).slice(0, 2).map(([d]) => AI_DIMS.find((x) => x.k === d).n);
    return { k, score, why };
  }).sort((a, b) => b.score - a.score);
  // 选 n 位，尽量不同类型（同一类最多两位；Dola 和豆包算同一家），保证有人会挑刺
  const n = opts.n || 4; const pick = []; const typeCnt = {};
  const same = (a, b) => [a, b].every((x) => /^(dola|doubao)$/.test(x)) || [a, b].every((x) => /^qwen/.test(x));
  for (const c of scored) {
    if (pick.length >= n) break;
    const t = AI_PROFILES[c.k].type; if ((typeCnt[t] || 0) >= 2 || pick.some((x) => same(x.k, c.k))) continue;
    pick.push(c); typeCnt[t] = (typeCnt[t] || 0) + 1;
  }
  for (const c of scored) { if (pick.length >= Math.min(n, scored.length)) break; if (!pick.includes(c)) pick.push(c); }
  if (!pick.some((c) => AI_PROFILES[c.k].s.critic >= 4)) { const c = scored.find((x) => AI_PROFILES[x.k].s.critic >= 4 && !pick.includes(x)); if (c) pick[pick.length - 1] = c; }
  const by = (d) => [...pick].sort((a, b) => AI_PROFILES[b.k].s[d] * 2 + AI_PROFILES[b.k].s.reason - (AI_PROFILES[a.k].s[d] * 2 + AI_PROFILES[a.k].s.reason))[0];
  const host = opts.host ? by('reason') : null;
  // 裁判最好不是参与讨论的人（不然等于自己给自己打分）：从没入选的里挑最会挑刺、写总结的
  const jScore = (c) => AI_PROFILES[c.k].s.critic * 2 + AI_PROFILES[c.k].s.write + AI_PROFILES[c.k].s.reason + (fav.has(c.k) ? 2 : 0);
  const outside = scored.filter((c) => !pick.includes(c)).sort((a, b) => jScore(b) - jScore(a))[0];
  const judge = outside || [...pick].filter((c) => c !== host).sort((a, b) => jScore(b) - jScore(a))[0] || host;
  const fact = topics.some((t) => t.k === 'fresh') ? (scored.find((c) => c.k === 'perplexity' && !pick.includes(c)) || null) : null;
  return { topics: topics.map((t) => t.n), picks: pick, host: host && host.k, judge: judge && judge.k, fact: fact && fact.k, weights: w };
}

const AI_HUE = { claude: '#d97757', chatgpt: '#10a37f', gemini: '#4f7cf7', deepseek: '#4d6bfe', dola: '#ff5a5f', doubao: '#ff5a5f', kimi: '#16181d', qwen: '#615ced', qwenchat: '#615ced', yuanbao: '#2fbf71', grok: '#3a3a3a', perplexity: '#20808d', copilot: '#2b7de9', lechat: '#fa520f', poe: '#7a5af8', chatglm: '#3c64f6', yiyan: '#2468f2', hailuo: '#f23c6c', xinghuo: '#2f7cf6', metaso: '#3a6df0' };
function isFlaky(k) { const lf = (typeof LS !== 'undefined' && LS.get('flakySites', null)) || null; if (lf && k in lf) return !!lf[k]; return !!(AI_PROFILES[k] && AI_PROFILES[k].flaky); }
