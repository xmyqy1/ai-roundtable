const AI_DIMS = [
  { k: "reason", n: "\u903B\u8F91\u63A8\u7406" },
  { k: "write", n: "\u5199\u4F5C\u8868\u8FBE" },
  { k: "code", n: "\u7F16\u7A0B\u6280\u672F" },
  { k: "search", n: "\u8054\u7F51\u67E5\u8BC1" },
  { k: "cn", n: "\u4E2D\u6587\u4E0E\u56FD\u5185" },
  { k: "creative", n: "\u521B\u610F\u70B9\u5B50" },
  { k: "long", n: "\u957F\u8D44\u6599" },
  { k: "critic", n: "\u6311\u523A\u7EA0\u9519" }
];
const AI_TYPES = {
  think: { n: "\u6DF1\u5EA6\u601D\u8003\u578B", c: "#7c5cff" },
  all: { n: "\u5168\u80FD\u578B", c: "#2f80ed" },
  search: { n: "\u641C\u7D22\u67E5\u8BC1\u578B", c: "#14a38b" },
  cn: { n: "\u4E2D\u6587\u751F\u6D3B\u578B", c: "#e0703a" },
  long: { n: "\u957F\u6587\u9605\u8BFB\u578B", c: "#c2902f" },
  other: { n: "\u5176\u4ED6", c: "#8a8780" }
};
const _aiProf = (type, s, tag, pros, cons, best, flaky) => {
  const [reason, write, code, search, cn, creative, long, critic] = s;
  return { type, s: { reason, write, code, search, cn, creative, long, critic }, tag, pros, cons, best, flaky: !!flaky };
};
const AI_PROFILES = {
  claude: _aiProf(
    "think",
    [5, 5, 5, 3, 3, 4, 5, 5],
    "\u6700\u4F1A\u60F3\u6E05\u695A\u3001\u5199\u6E05\u695A\u7684\u90A3\u4F4D",
    ["\u590D\u6742\u95EE\u9898\u62C6\u5F97\u7EC6\uFF0C\u63A8\u7406\u7A33", "\u4E2D\u6587\u5199\u4F5C\u81EA\u7136\uFF0C\u6539\u7A3F\u8D28\u91CF\u9AD8", "\u7F16\u7A0B\u3001\u6280\u672F\u65B9\u6848\u5F88\u5F3A", "\u6562\u76F4\u63A5\u6307\u51FA\u4F60\u65B9\u6848\u7684\u6F0F\u6D1E"],
    ["\u5B9E\u65F6\u4FE1\u606F\u3001\u6700\u65B0\u65B0\u95FB\u504F\u5F31", "\u5BF9\u56FD\u5185\u751F\u6D3B\u3001\u5E73\u53F0\u89C4\u5219\u4E86\u89E3\u6709\u9650", "\u514D\u8D39\u989D\u5EA6\u5C11\uFF0C\u9AD8\u5CF0\u4F1A\u9650\u989D"],
    "\u4E3B\u6301\u4EBA\u3001\u6539\u7A3F\u3001\u6280\u672F\u65B9\u6848\u3001\u9700\u8981\u4E25\u8C28\u63A8\u7406\u7684\u51B3\u5B9A"
  ),
  chatgpt: _aiProf(
    "all",
    [5, 4, 5, 4, 3, 5, 4, 4],
    "\u77E5\u8BC6\u9762\u6700\u5E7F\u7684\u5168\u80FD\u9009\u624B",
    ["\u4EC0\u4E48\u9898\u90FD\u80FD\u63A5\uFF0C\u77E5\u8BC6\u9762\u5E7F", "\u70B9\u5B50\u591A\uFF0C\u80FD\u7ED9\u51FA\u5F88\u591A\u9009\u9879", "\u80FD\u8054\u7F51\u641C\u7D22\u3001\u8BFB\u6587\u4EF6\u770B\u56FE", "\u603B\u7ED3\u5F52\u7EB3\u6E05\u695A\uFF0C\u9002\u5408\u5F53\u88C1\u5224"],
    ["\u5BB9\u6613\u987A\u7740\u4F60\u8BF4\u3001\u8BA8\u597D\u7528\u6237", "\u4E2D\u6587\u5076\u5C14\u6709\u7FFB\u8BD1\u8154", "\u81EA\u4FE1\u5730\u8BF4\u9519\u65F6\u4E0D\u5BB9\u6613\u5BDF\u89C9"],
    "\u603B\u7ED3\u88C1\u5224\u3001\u5934\u8111\u98CE\u66B4\u3001\u5404\u7C7B\u901A\u7528\u95EE\u9898"
  ),
  gemini: _aiProf(
    "search",
    [5, 4, 4, 5, 2, 4, 5, 3],
    "\u80CC\u9760 Google \u641C\u7D22\u7684\u8D44\u6599\u8FBE\u4EBA",
    ["\u8054\u7F51\u641C\u7D22\u5B9E\u65F6\u3001\u8303\u56F4\u5E7F", "\u80FD\u4E00\u6B21\u8BFB\u8D85\u957F\u8D44\u6599\u548C\u89C6\u9891\u3001\u56FE\u7247", "\u6570\u7406\u63A8\u7406\u5F3A"],
    ["\u56FD\u5185\u8BDD\u9898\u548C\u4E2D\u6587\u8BED\u5883\u4E86\u89E3\u5C11", "\u56DE\u7B54\u6709\u65F6\u7B3C\u7EDF\u3001\u683C\u5F0F\u5316", "\u5BF9\u4E89\u8BAE\u8BDD\u9898\u504F\u4FDD\u5B88"],
    "\u67E5\u6700\u65B0\u4E8B\u5B9E\u3001\u8BFB\u957F\u8D44\u6599\u3001\u6D77\u5916\u4FE1\u606F"
  ),
  deepseek: _aiProf(
    "think",
    [5, 4, 5, 3, 4, 3, 3, 4],
    "\u63A8\u7406\u786C\u6838\u3001\u4E2D\u6587\u597D\u7684\u601D\u8003\u8005",
    ["\u6570\u5B66\u3001\u903B\u8F91\u3001\u7F16\u7A0B\u63A8\u7406\u5F88\u5F3A", "\u601D\u8003\u8FC7\u7A0B\u900F\u660E\uFF0C\u80FD\u770B\u5230\u5B83\u600E\u4E48\u60F3", "\u4E2D\u6587\u7406\u89E3\u5730\u9053\uFF0C\u514D\u8D39\u597D\u7528"],
    ["\u9AD8\u5CF0\u671F\u5E38\u201C\u670D\u52A1\u5668\u7E41\u5FD9\u201D", "\u8054\u7F51\u641C\u7D22\u4E0D\u5982\u4E13\u95E8\u7684\u641C\u7D22\u578B AI", "\u654F\u611F\u8BDD\u9898\u4F1A\u56DE\u907F"],
    "\u7B97\u8D26\u3001\u903B\u8F91\u5206\u6790\u3001\u6280\u672F\u95EE\u9898\u3001\u53CD\u65B9\u6311\u9519"
  ),
  dola: _aiProf(
    "cn",
    [3, 4, 3, 4, 5, 4, 3, 2],
    "\u63A5\u5730\u6C14\u3001\u53CD\u5E94\u5FEB\u7684\u751F\u6D3B\u52A9\u624B",
    ["\u53E3\u8BED\u5316\uFF0C\u8BF4\u4EBA\u8BDD\uFF0C\u56DE\u7B54\u5FEB", "\u719F\u6089\u6296\u97F3\u3001\u6D88\u8D39\u3001\u751F\u6D3B\u7C7B\u70ED\u70B9", "\u9002\u5408\u4ECE\u666E\u901A\u7528\u6237\u89D2\u5EA6\u770B\u95EE\u9898"],
    ["\u6DF1\u5EA6\u63A8\u7406\u4E00\u822C", "\u5BB9\u6613\u9644\u548C\u522B\u4EBA\u7684\u89C2\u70B9", "\u5BF9\u81EA\u52A8\u64CD\u4F5C\u654F\u611F\uFF0C\u53EF\u80FD\u88AB\u767B\u51FA"],
    "\u751F\u6D3B\u6D88\u8D39\u3001\u7528\u6237\u89C6\u89D2\u3001\u77ED\u89C6\u9891\u4E0E\u8425\u9500",
    true
  ),
  doubao: _aiProf(
    "cn",
    [3, 4, 3, 4, 5, 4, 3, 2],
    "\u6700\u61C2\u56FD\u5185\u751F\u6D3B\u7684\u4E2D\u6587\u52A9\u624B",
    ["\u4E2D\u6587\u8868\u8FBE\u81EA\u7136\u3001\u63A5\u5730\u6C14", "\u719F\u6089\u6296\u97F3\u3001\u7535\u5546\u3001\u56FD\u5185\u70ED\u70B9", "\u56DE\u7B54\u5FEB\uFF0C\u9002\u5408\u666E\u901A\u4EBA\u89C6\u89D2"],
    ["\u6DF1\u5EA6\u63A8\u7406\u4E00\u822C", "\u5BB9\u6613\u9644\u548C\u522B\u4EBA\u7684\u89C2\u70B9", "\u5BF9\u81EA\u52A8\u64CD\u4F5C\u654F\u611F\uFF0C\u53EF\u80FD\u88AB\u767B\u51FA"],
    "\u56FD\u5185\u751F\u6D3B\u3001\u8425\u9500\u6587\u6848\u3001\u7528\u6237\u89C6\u89D2",
    true
  ),
  kimi: _aiProf(
    "long",
    [4, 4, 4, 5, 5, 3, 5, 3],
    "\u4E00\u6B21\u80FD\u8BFB\u5B8C\u4E00\u5806\u6587\u4EF6\u7684\u9605\u8BFB\u4E13\u5BB6",
    ["\u8D85\u957F\u6587\u6863\u3001\u591A\u4E2A\u6587\u4EF6\u4E00\u8D77\u8BFB", "\u8054\u7F51\u641C\u7D22\u6765\u6E90\u591A\uFF0C\u4F1A\u5217\u51FA\u5904", "\u4E2D\u6587\u8D44\u6599\u4E30\u5BCC"],
    ["\u70B9\u5B50\u548C\u521B\u610F\u504F\u5C11", "\u56DE\u7B54\u5BB9\u6613\u504F\u957F"],
    "\u5E26\u5408\u540C\u3001\u62A5\u544A\u3001\u8BBA\u6587\u7B49\u8D44\u6599\u7684\u8BA8\u8BBA"
  ),
  qwen: _aiProf(
    "cn",
    [4, 4, 4, 3, 5, 3, 4, 3],
    "\u7A33\u91CD\u7684\u4E2D\u6587\u529E\u516C\u80FD\u624B",
    ["\u4E2D\u6587\u529E\u516C\u6587\u6863\u5904\u7406\u597D", "\u7535\u5546\u3001\u963F\u91CC\u751F\u6001\u76F8\u5173\u719F\u6089", "\u7F16\u7A0B\u80FD\u529B\u4E0D\u9519"],
    ["\u98CE\u683C\u8F83\u5E73\uFF0C\u89C2\u70B9\u4E0D\u591F\u9C9C\u660E", "\u8054\u7F51\u67E5\u8BC1\u4E00\u822C"],
    "\u529E\u516C\u5199\u4F5C\u3001\u7535\u5546\u8FD0\u8425\u3001\u4E2D\u6587\u8D44\u6599\u6574\u7406"
  ),
  qwenchat: _aiProf(
    "all",
    [4, 4, 4, 3, 4, 3, 4, 3],
    "\u56FD\u9645\u7248\u5343\u95EE\uFF0C\u4E2D\u82F1\u90FD\u80FD\u804A",
    ["\u4E2D\u82F1\u53CC\u8BED\u90FD\u4E0D\u9519", "\u7F16\u7A0B\u3001\u63A8\u7406\u5747\u8861"],
    ["\u89C2\u70B9\u4E0D\u591F\u9C9C\u660E", "\u8054\u7F51\u67E5\u8BC1\u4E00\u822C"],
    "\u9700\u8981\u4E2D\u82F1\u5BF9\u7167\u7684\u95EE\u9898"
  ),
  yuanbao: _aiProf(
    "search",
    [4, 4, 3, 5, 5, 3, 3, 3],
    "\u80FD\u641C\u516C\u4F17\u53F7\u7684\u4E2D\u6587\u641C\u7D22\u5458",
    ["\u80FD\u641C\u5FAE\u4FE1\u516C\u4F17\u53F7\u7B49\u56FD\u5185\u5185\u5BB9", "\u53EF\u9009\u6DF1\u5EA6\u601D\u8003\u6A21\u578B", "\u56FD\u5185\u8D44\u8BAF\u66F4\u65B0\u5FEB"],
    ["\u516C\u4F17\u53F7\u5185\u5BB9\u8D28\u91CF\u53C2\u5DEE", "\u539F\u521B\u89C2\u70B9\u504F\u5C11"],
    "\u67E5\u56FD\u5185\u8D44\u8BAF\u3001\u653F\u7B56\u3001\u53E3\u7891"
  ),
  grok: _aiProf(
    "search",
    [4, 3, 4, 5, 2, 4, 3, 4],
    "\u6562\u8BF4\u76F4\u8BDD\u7684\u70ED\u70B9\u89C2\u5BDF\u5458",
    ["X\uFF08\u63A8\u7279\uFF09\u4E0A\u7684\u5B9E\u65F6\u70ED\u70B9", "\u8BF4\u8BDD\u76F4\u63A5\uFF0C\u4E0D\u6015\u5531\u53CD\u8C03", "\u63A8\u7406\u4E0D\u9519"],
    ["\u4E2D\u6587\u4E00\u822C", "\u5076\u5C14\u4E0D\u591F\u4E25\u8C28"],
    "\u6D77\u5916\u70ED\u70B9\u3001\u53CD\u65B9\u6311\u6218"
  ),
  perplexity: _aiProf(
    "search",
    [3, 3, 3, 5, 2, 2, 3, 3],
    "\u6BCF\u53E5\u8BDD\u90FD\u5E26\u51FA\u5904\u7684\u67E5\u8BC1\u5458",
    ["\u56DE\u7B54\u9644\u6765\u6E90\u94FE\u63A5\uFF0C\u6700\u9002\u5408\u4E8B\u5B9E\u6838\u67E5", "\u641C\u7D22\u5FEB\u3001\u8986\u76D6\u5E7F"],
    ["\u4E0D\u64C5\u957F\u957F\u7BC7\u8BA8\u8BBA\u548C\u8868\u6001", "\u521B\u610F\u5C11"],
    "\u4E8B\u5B9E\u6838\u67E5\u3001\u67E5\u6570\u636E\u548C\u89C4\u5B9A"
  ),
  copilot: _aiProf(
    "search",
    [4, 3, 4, 4, 2, 3, 3, 3],
    "\u5E26 Bing \u641C\u7D22\u7684\u5FAE\u8F6F\u52A9\u624B",
    ["Bing \u8054\u7F51\u641C\u7D22", "\u719F\u6089 Office\u3001Windows \u573A\u666F"],
    ["\u56DE\u7B54\u504F\u77ED\uFF0C\u8BA8\u8BBA\u6DF1\u5EA6\u4E00\u822C", "\u4E2D\u6587\u8BED\u5883\u4E00\u822C"],
    "\u529E\u516C\u8F6F\u4EF6\u95EE\u9898\u3001\u5FEB\u901F\u67E5\u8BC1"
  ),
  lechat: _aiProf(
    "all",
    [3, 3, 4, 3, 2, 3, 3, 3],
    "\u901F\u5EA6\u5F88\u5FEB\u7684\u6B27\u6D32\u9009\u624B",
    ["\u54CD\u5E94\u5FEB", "\u6B27\u6D32\u89C6\u89D2\u3001\u9690\u79C1\u53CB\u597D"],
    ["\u4E2D\u6587\u660E\u663E\u5F31"],
    "\u82F1\u6587\u95EE\u9898\u3001\u6B27\u6D32\u76F8\u5173"
  ),
  poe: _aiProf(
    "other",
    [3, 3, 3, 3, 3, 3, 3, 3],
    "\u4E00\u4E2A\u8D26\u53F7\u7528\u5F88\u591A\u6A21\u578B",
    ["\u80FD\u5207\u6362\u591A\u5BB6\u6A21\u578B"],
    ["\u79EF\u5206\u6709\u9650", "\u6C34\u5E73\u53D6\u51B3\u4E8E\u9009\u7684\u673A\u5668\u4EBA"],
    "\u60F3\u7528\u5176\u4ED6\u5E73\u53F0\u6CA1\u6709\u7684\u6A21\u578B"
  ),
  chatglm: _aiProf(
    "cn",
    [4, 4, 4, 4, 5, 3, 4, 3],
    "\u5747\u8861\u7684\u56FD\u4EA7\u5168\u80FD\u578B",
    ["\u4E2D\u6587\u5747\u8861\uFF0C\u80FD\u8054\u7F51", "\u5B66\u672F\u548C\u529E\u516C\u90FD\u80FD\u7528"],
    ["\u89C2\u70B9\u4E0D\u591F\u9C9C\u660E"],
    "\u4E2D\u6587\u901A\u7528\u95EE\u9898\u3001\u5B66\u4E60"
  ),
  yiyan: _aiProf(
    "cn",
    [3, 4, 3, 4, 5, 3, 3, 2],
    "\u767E\u5EA6\u51FA\u54C1\uFF0C\u4E2D\u6587\u5E38\u8BC6\u624E\u5B9E",
    ["\u767E\u5EA6\u641C\u7D22\uFF0C\u4E2D\u6587\u5E38\u8BC6\u591A", "\u53E4\u6587\u3001\u8BD7\u8BCD\u3001\u4F20\u7EDF\u6587\u5316\u5F3A"],
    ["\u63A8\u7406\u6DF1\u5EA6\u4E00\u822C", "\u5BB9\u6613\u8BF4\u5957\u8BDD"],
    "\u4E2D\u6587\u5E38\u8BC6\u3001\u4F20\u7EDF\u6587\u5316"
  ),
  hailuo: _aiProf(
    "long",
    [3, 4, 3, 3, 4, 4, 5, 2],
    "\u80FD\u8BFB\u957F\u6587\u3001\u6587\u7B14\u4E0D\u9519",
    ["\u957F\u6587\u672C\u5904\u7406\u597D", "\u6587\u7B14\u3001\u6545\u4E8B\u611F\u4E0D\u9519"],
    ["\u63A8\u7406\u548C\u6311\u9519\u504F\u5F31"],
    "\u957F\u6587\u5199\u4F5C\u3001\u6545\u4E8B\u521B\u610F"
  ),
  xinghuo: _aiProf(
    "cn",
    [3, 3, 3, 3, 4, 3, 3, 2],
    "\u8BAF\u98DE\u51FA\u54C1\uFF0C\u6559\u80B2\u529E\u516C\u5411",
    ["\u6559\u80B2\u3001\u5B66\u4E60\u7C7B\u5185\u5BB9\u719F\u6089"],
    ["\u8BA8\u8BBA\u6DF1\u5EA6\u4E00\u822C"],
    "\u5B66\u4E60\u8F85\u5BFC\u3001\u6559\u80B2\u95EE\u9898"
  ),
  metaso: _aiProf(
    "search",
    [3, 3, 2, 5, 5, 2, 3, 3],
    "\u4E2D\u6587\u641C\u7D22\u3001\u5E26\u6765\u6E90\u7684\u7814\u7A76\u52A9\u624B",
    ["\u4E2D\u6587\u7F51\u9875\u548C\u5B66\u672F\u641C\u7D22\uFF0C\u9644\u6765\u6E90", "\u6574\u7406\u8D44\u6599\u8109\u7EDC\u6E05\u695A"],
    ["\u4E0D\u9002\u5408\u8FA9\u8BBA\u548C\u8868\u6001"],
    "\u4E2D\u6587\u8D44\u6599\u67E5\u8BC1\u3001\u5B66\u672F\u8C03\u7814"
  )
};
const AI_TOPICS = [
  { k: "code", n: "\u7F16\u7A0B\u6280\u672F", re: /代码|编程|程序|bug|报错|python|javascript|\b(js|java|api|sql|app)\b|数据库|算法|插件|部署|服务器|前端|后端|github|脚本|excel ?公式|网站开发|写个网站/i, w: { code: 3, reason: 1 } },
  { k: "money", n: "\u7B97\u8D26\u7406\u8D22", re: /投资|理财|股票|基金|利率|贷款|房贷|收益|成本|预算|报价|定价|利润|财务|税|多少钱|划算|概率|计算|存款|工资|收入/, w: { reason: 3, critic: 1, search: 1 } },
  { k: "biz", n: "\u5DE5\u4F5C\u51B3\u7B56", re: /创业|辞职|跳槽|工作|职业|公司|业务|客户|市场|产品|运营|管理|团队|合同|谈判|offer|该不该|要不要|选哪个|值不值得/i, w: { reason: 2, critic: 2, creative: 1 } },
  { k: "write", n: "\u5199\u4F5C\u6539\u7A3F", re: /文案|改稿|润色|写一|邮件|文章|标题|简历|演讲|稿|翻译|措辞|提示词|prompt|作文|写信|回信|书信|信件|致辞/i, w: { write: 3, creative: 1, critic: 1 } },
  { k: "creative", n: "\u521B\u610F\u70B9\u5B50", re: /创意|点子|想法|起名|名字|品牌|故事|剧本|视频|设计|广告|slogan|seedance|分镜|镜头|画面|活动|策划/i, w: { creative: 3, write: 1 } },
  { k: "fresh", n: "\u6700\u65B0\u4E8B\u5B9E", re: /最新|今年|明年|新闻|政策|规定|法律|法规|价格|行情|最近|官方|签证|评测|哪家好|排名/, w: { search: 3, critic: 1 } },
  { k: "cn", n: "\u56FD\u5185\u751F\u6D3B", re: /中国|国内|北京|上海|深圳|广州|抖音|淘宝|拼多多|微信|小红书|高考|社保|户口|医保|买房|装修|彩礼|结婚/, w: { cn: 3, search: 1 } },
  { k: "study", n: "\u5B66\u4E60\u7814\u7A76", re: /论文|研究|学术|考试|学习|课程|原理|科学|医学|健康|症状|孩子|教育/, w: { reason: 2, search: 2, critic: 1 } },
  { k: "long", n: "\u957F\u8D44\u6599", re: /文档|合同|论文|报告|资料|pdf|附件|这份|全文/i, w: { long: 3 } }
];
function recommendAIs(question, material, avail, opts = {}) {
  const text = String(question || "") + "\n" + String(material || "").slice(0, 2e3);
  const w = { reason: 1, critic: 1 };
  const topics = AI_TOPICS.filter((t) => t.re.test(text));
  if (String(material || "").length > 3e3 && !topics.some((t) => t.k === "long")) topics.push(AI_TOPICS.find((t) => t.k === "long"));
  if (!topics.length) w.creative = 1, w.write = 1;
  for (const t of topics) for (const [d, v] of Object.entries(t.w)) w[d] = (w[d] || 0) + v;
  const status = opts.status || {};
  const fav = new Set(opts.prefer || []);
  const scored = avail.filter((k) => AI_PROFILES[k]).map((k) => {
    const s = AI_PROFILES[k].s;
    let score = 0;
    const contrib = [];
    for (const [d, v] of Object.entries(w)) {
      score += v * s[d];
      contrib.push([d, v * s[d]]);
    }
    const st = status[k];
    if (st && st.ok === false && Date.now() - st.at < 12 * 36e5) score *= 0.7;
    if (fav.has(k)) score *= 1.06;
    contrib.sort((a, b) => b[1] - a[1]);
    const why = contrib.filter(([d]) => s[d] >= 4).slice(0, 2).map(([d]) => AI_DIMS.find((x) => x.k === d).n);
    return { k, score, why };
  }).sort((a, b) => b.score - a.score);
  const n = opts.n || 4;
  const pick = [];
  const typeCnt = {};
  const same = (a, b) => [a, b].every((x) => /^(dola|doubao)$/.test(x)) || [a, b].every((x) => /^qwen/.test(x));
  for (const c of scored) {
    if (pick.length >= n) break;
    const t = AI_PROFILES[c.k].type;
    if ((typeCnt[t] || 0) >= 2 || pick.some((x) => same(x.k, c.k))) continue;
    pick.push(c);
    typeCnt[t] = (typeCnt[t] || 0) + 1;
  }
  for (const c of scored) {
    if (pick.length >= Math.min(n, scored.length)) break;
    if (!pick.includes(c)) pick.push(c);
  }
  if (!pick.some((c) => AI_PROFILES[c.k].s.critic >= 4)) {
    const c = scored.find((x) => AI_PROFILES[x.k].s.critic >= 4 && !pick.includes(x));
    if (c) pick[pick.length - 1] = c;
  }
  const by = (d) => [...pick].sort((a, b) => AI_PROFILES[b.k].s[d] * 2 + AI_PROFILES[b.k].s.reason - (AI_PROFILES[a.k].s[d] * 2 + AI_PROFILES[a.k].s.reason))[0];
  const host = opts.host ? by("reason") : null;
  const jScore = (c) => AI_PROFILES[c.k].s.critic * 2 + AI_PROFILES[c.k].s.write + AI_PROFILES[c.k].s.reason + (fav.has(c.k) ? 2 : 0);
  const outside = scored.filter((c) => !pick.includes(c)).sort((a, b) => jScore(b) - jScore(a))[0];
  const judge = outside || [...pick].filter((c) => c !== host).sort((a, b) => jScore(b) - jScore(a))[0] || host;
  const fact = topics.some((t) => t.k === "fresh") ? scored.find((c) => c.k === "perplexity" && !pick.includes(c)) || null : null;
  return { topics: topics.map((t) => t.n), picks: pick, host: host && host.k, judge: judge && judge.k, fact: fact && fact.k, weights: w };
}
const AI_HUE = { claude: "#d97757", chatgpt: "#10a37f", gemini: "#4f7cf7", deepseek: "#4d6bfe", dola: "#ff5a5f", doubao: "#ff5a5f", kimi: "#16181d", qwen: "#615ced", qwenchat: "#615ced", yuanbao: "#2fbf71", grok: "#3a3a3a", perplexity: "#20808d", copilot: "#2b7de9", lechat: "#fa520f", poe: "#7a5af8", chatglm: "#3c64f6", yiyan: "#2468f2", hailuo: "#f23c6c", xinghuo: "#2f7cf6", metaso: "#3a6df0" };
function isFlaky(k) {
  const lf = typeof LS !== "undefined" && LS.get("flakySites", null) || null;
  if (lf && k in lf) return !!lf[k];
  return !!(AI_PROFILES[k] && AI_PROFILES[k].flaky);
}
