// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
const UNIVERSE_META = {
  regions: {
    label: '地区',
    description: '用美国上市 ETF 观察地区相对表现',
    symbols: ['SPY', 'ACWI', 'EWJ', 'VGK', 'FXI', 'INDA', 'EWZ', 'EWC']
  },
  risk: {
    label: '风险',
    description: '从成长、小盘、信用、久期与商品观察风险姿态',
    symbols: ['QQQ', 'IWM', 'HYG', 'TLT', 'GLD', 'USO', 'UUP', 'VIXY']
  },
  fx: {
    label: '外汇',
    description: '用主要货币对观察美元、融资与跨境风险',
    symbols: ['EUR/USD', 'USD/JPY', 'GBP/USD', 'USD/CNH', 'AUD/USD', 'USD/CHF']
  },
  crypto: {
    label: '加密',
    description: '观察高波动风险资产的广度与分化',
    symbols: ['BTC/USD', 'ETH/USD', 'SOL/USD', 'BNB/USD', 'XRP/USD', 'ADA/USD']
  },
  ashares: {
    label: '中国龙头',
    description: '跨 A/H 股核心资产样本 · 按行业代表性策展 · 非投资组合',
    symbols: ['600519.SH', '00700.HK', '300750.SZ', '002594.SZ', '601318.SH', '601398.SH', '09988.HK', '03690.HK']
  }
};

const ASSET_META = {
  SPY: { name: '美国大盘', proxy: 'S&P 500 ETF', market: 'US' },
  ACWI: { name: '全球股票', proxy: 'MSCI ACWI ETF', market: 'GLOBAL' },
  EWJ: { name: '日本', proxy: 'MSCI Japan ETF', market: 'JAPAN' },
  VGK: { name: '欧洲', proxy: 'FTSE Europe ETF', market: 'EUROPE' },
  FXI: { name: '中国大盘', proxy: 'China Large-Cap ETF', market: 'CHINA' },
  INDA: { name: '印度', proxy: 'MSCI India ETF', market: 'INDIA' },
  EWZ: { name: '巴西', proxy: 'MSCI Brazil ETF', market: 'BRAZIL' },
  EWC: { name: '加拿大', proxy: 'MSCI Canada ETF', market: 'CANADA' },
  QQQ: { name: '美国成长', proxy: 'Nasdaq-100 ETF', market: 'GROWTH' },
  IWM: { name: '美国小盘', proxy: 'Russell 2000 ETF', market: 'SMALL CAP' },
  HYG: { name: '高收益信用', proxy: 'High Yield Bond ETF', market: 'CREDIT' },
  TLT: { name: '长久期国债', proxy: '20+Y Treasury ETF', market: 'DURATION' },
  GLD: { name: '黄金', proxy: 'Gold Trust', market: 'DEFENSE' },
  USO: { name: '原油', proxy: 'US Oil Fund', market: 'ENERGY' },
  UUP: { name: '美元', proxy: 'Dollar Index Fund', market: 'USD' },
  VIXY: { name: '短期波动率', proxy: 'VIX Futures ETF', market: 'VOLATILITY' },
  'EUR/USD': { name: '欧元 / 美元', proxy: 'Spot FX', market: 'FX' },
  'USD/JPY': { name: '美元 / 日元', proxy: 'Spot FX', market: 'FX' },
  'GBP/USD': { name: '英镑 / 美元', proxy: 'Spot FX', market: 'FX' },
  'USD/CNH': { name: '美元 / 离岸人民币', proxy: 'Spot FX', market: 'FX' },
  'AUD/USD': { name: '澳元 / 美元', proxy: 'Spot FX', market: 'FX' },
  'USD/CHF': { name: '美元 / 瑞郎', proxy: 'Spot FX', market: 'FX' },
  'BTC/USD': { name: '比特币', proxy: 'Crypto spot', market: 'CRYPTO' },
  'ETH/USD': { name: '以太坊', proxy: 'Crypto spot', market: 'CRYPTO' },
  'SOL/USD': { name: 'Solana', proxy: 'Crypto spot', market: 'CRYPTO' },
  'BNB/USD': { name: 'BNB', proxy: 'Crypto spot', market: 'CRYPTO' },
  'XRP/USD': { name: 'XRP', proxy: 'Crypto spot', market: 'CRYPTO' },
  'ADA/USD': { name: 'Cardano', proxy: 'Crypto spot', market: 'CRYPTO' },
  '600519.SH': { name: '贵州茅台', proxy: '白酒 / 品牌消费', market: 'SSE', leaderTag: '消费龙头' },
  '00700.HK': { name: '腾讯控股', proxy: '社交 / 游戏 / 云', market: 'HKEX', leaderTag: '互联网龙头' },
  '300750.SZ': { name: '宁德时代', proxy: '动力电池 / 储能', market: 'SZSE', leaderTag: '电池龙头' },
  '002594.SZ': { name: '比亚迪', proxy: '新能源汽车 / 电池', market: 'SZSE', leaderTag: '汽车龙头' },
  '601318.SH': { name: '中国平安', proxy: '保险 / 综合金融', market: 'SSE', leaderTag: '保险龙头' },
  '601398.SH': { name: '工商银行', proxy: '商业银行 / 金融', market: 'SSE', leaderTag: '银行龙头' },
  '09988.HK': { name: '阿里巴巴-W', proxy: '电商 / 云计算', market: 'HKEX', leaderTag: '电商龙头' },
  '03690.HK': { name: '美团-W', proxy: '本地生活 / 即时零售', market: 'HKEX', leaderTag: '本地生活龙头' }
};

// Preview values are deliberately labelled throughout the interface.
// They exist only so the visual system remains reviewable before an API key is configured.
const PREVIEW_QUOTES = {
  regions: [
    ['SPY', 647.12, 0.46], ['ACWI', 135.38, 0.31], ['EWJ', 83.26, -0.42], ['VGK', 82.14, 0.68],
    ['FXI', 39.72, -0.18], ['INDA', 56.08, 0.92], ['EWZ', 34.81, 1.16], ['EWC', 47.36, 0.27]
  ],
  risk: [
    ['QQQ', 584.42, 0.61], ['IWM', 231.78, -0.26], ['HYG', 80.34, 0.10], ['TLT', 88.62, -0.54],
    ['GLD', 296.18, 0.38], ['USO', 75.26, 1.31], ['UUP', 27.44, 0.15], ['VIXY', 29.83, -1.42]
  ],
  fx: [
    ['EUR/USD', 1.1684, 0.22], ['USD/JPY', 146.38, -0.31], ['GBP/USD', 1.3472, 0.16],
    ['USD/CNH', 7.1298, 0.08], ['AUD/USD', 0.6514, 0.44], ['USD/CHF', 0.8052, -0.19]
  ],
  crypto: [
    ['BTC/USD', 112480.2, 1.84], ['ETH/USD', 4682.6, 2.31], ['SOL/USD', 216.4, -0.72],
    ['BNB/USD', 876.1, 0.94], ['XRP/USD', 3.12, -1.18], ['ADA/USD', 0.92, 1.27]
  ],
  ashares: [
    ['600519.SH', 1292.86, 0.04], ['00700.HK', 456.00, 1.83], ['300750.SZ', 369.78, -0.86], ['002594.SZ', 92.43, 1.03],
    ['601318.SH', 55.86, -0.02], ['601398.SH', 7.88, 0.77], ['09988.HK', 114.00, -1.30], ['03690.HK', 77.80, 0.39]
  ]
};

const state = {
  universe: localStorage.getItem('meridian.universe') || 'regions',
  view: localStorage.getItem('meridian.view') || 'cards',
  configured: false,
  mode: 'checking',
  quotes: [],
  fetchedAt: null,
  provider: '视觉预览',
  selectedSymbol: null,
  loading: false,
  refreshTimer: null,
  lastFocus: null,
  toastTimer: null,
  watches: loadWatches()
};

const CLIENT_SERIES_PREFIX = 'meridian.series.v2.';
const CLIENT_SERIES_TTL = 24 * 60 * 60 * 1000;
const seriesRequests = new Map();

const els = Object.fromEntries([
  'mode-pill', 'credit-label', 'clock', 'refresh-button', 'refresh-note', 'brief-asof', 'brief-title',
  'brief-summary', 'brief-evidence', 'posture-code', 'breadth-value', 'dispersion-value', 'sample-value',
  'compass-dot', 'universe-description', 'signal-grid', 'signal-table-wrap', 'signal-table-body',
  'ledger-list', 'ledger-count', 'watch-list', 'add-watch', 'detail-drawer', 'drawer-scrim', 'drawer-close',
  'detail-mode', 'detail-symbol', 'detail-title', 'detail-proxy', 'detail-price', 'detail-change',
  'detail-chart', 'detail-kv', 'detail-method', 'command-dialog', 'command-button', 'command-input',
  'command-results', 'method-dialog', 'method-button', 'toast', 'provider-label', 'signal-title', 'footer-source'
].map(id => [id, document.getElementById(id)]));

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
}

function previewQuotes(universe) {
  return PREVIEW_QUOTES[universe].map(([symbol, close, percentChange], index) => {
    const spread = Math.max(Math.abs(close * percentChange / 100) * 1.8, close * 0.006);
    const previousClose = close / (1 + percentChange / 100);
    return {
      symbol,
      name: ASSET_META[symbol]?.name || symbol,
      exchange: 'PREVIEW',
      currency: symbol.includes('/') ? symbol.split('/')[1] : 'USD',
      datetime: '示例时间',
      timestamp: 0,
      open: previousClose * (1 + ((index % 3) - 1) * 0.0015),
      high: close + spread * 0.52,
      low: close - spread * 0.48,
      close,
      previousClose,
      change: close - previousClose,
      percentChange,
      volume: 0,
      marketOpen: null,
      preview: true
    };
  });
}

function loadWatches() {
  try {
    const saved = JSON.parse(localStorage.getItem('meridian.watches') || 'null');
    if (Array.isArray(saved)) return saved;
  } catch { /* ignore invalid local data */ }
  return [
    { id: crypto.randomUUID(), text: '确认市场宽度是否连续两个周期高于 60%', note: '下一次自动刷新后复核', done: false },
    { id: crypto.randomUUID(), text: '检查领涨地区是否由单一资产驱动', note: '避免把窄幅领涨误判为全面改善', done: false },
    { id: crypto.randomUUID(), text: '比较美元、黄金与长久期国债的方向', note: '切换到「风险」范围查看', done: false }
  ];
}

function saveWatches() {
  localStorage.setItem('meridian.watches', JSON.stringify(state.watches));
}

function formatPrice(value, symbol = '') {
  if (!Number.isFinite(value)) return '—';
  if (symbol.includes('/') && value < 10) return value.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  if (value >= 10_000) return value.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (value >= 100) return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (value >= 1) return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return value.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
}

function formatPercent(value) {
  if (!Number.isFinite(value)) return '—';
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

function formatTime(value) {
  if (!value || state.mode === 'preview') return '预览数据 · 非实时';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  }).format(date).replaceAll('/', '-');
}

function setMode(mode, label) {
  state.mode = mode;
  els['mode-pill'].dataset.mode = mode;
  els['mode-pill'].querySelector('b').textContent = label;
  els['credit-label'].textContent = mode === 'public' ? 'PUBLIC REST · CACHE 60 SEC' : mode === 'live' ? 'LIVE REST · CACHE 8 MIN' : '8 CR / MIN · 800 / DAY';
}

function hasRealQuotes() {
  return state.mode === 'live' || state.mode === 'public';
}

function readClientSeries(symbol) {
  try {
    const cached = JSON.parse(localStorage.getItem(`${CLIENT_SERIES_PREFIX}${symbol}`) || 'null');
    if (!cached || !Array.isArray(cached.values) || cached.values.length < 2) return null;
    if (Date.now() - Number(cached.savedAt || 0) > CLIENT_SERIES_TTL) return null;
    return cached;
  } catch {
    return null;
  }
}

function saveClientSeries(symbol, payload) {
  try {
    localStorage.setItem(`${CLIENT_SERIES_PREFIX}${symbol}`, JSON.stringify({
      savedAt: Date.now(),
      values: payload.values || []
    }));
  } catch { /* storage can be disabled or full */ }
}

function requestSeries(symbol) {
  if (seriesRequests.has(symbol)) return seriesRequests.get(symbol);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  const request = fetch(`/api/series?symbol=${encodeURIComponent(symbol)}`, {
    cache: 'no-store',
    signal: controller.signal
  }).then(async response => {
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || payload.error || '历史序列加载失败');
    saveClientSeries(symbol, payload);
    return payload;
  }).finally(() => {
    clearTimeout(timeout);
    seriesRequests.delete(symbol);
  });
  seriesRequests.set(symbol, request);
  return request;
}

function prefetchPublicSeries() {
  if (!['ashares', 'regions', 'risk'].includes(state.universe)) return;
  for (const symbol of UNIVERSE_META[state.universe].symbols) {
    if (!readClientSeries(symbol)) requestSeries(symbol).catch(() => {});
  }
}

function showToast(message) {
  clearTimeout(state.toastTimer);
  els.toast.textContent = message;
  els.toast.classList.add('show');
  state.toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2800);
}

function startClock() {
  const tick = () => {
    const now = new Date();
    const time = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    }).format(now);
    els.clock.innerHTML = `${time} <small>CST</small>`;
    els.clock.dateTime = now.toISOString();
  };
  tick();
  setInterval(tick, 1000);
}

async function getHealth() {
  if (location.protocol === 'file:') {
    state.configured = false;
    return { configured: false, mode: 'preview' };
  }
  try {
    const response = await fetch('/api/health', { cache: 'no-store' });
    const health = await response.json();
    state.configured = Boolean(health.configured);
    return health;
  } catch {
    state.configured = false;
    return { configured: false, mode: 'preview' };
  }
}

function setLoading(loading) {
  state.loading = loading;
  els['refresh-button'].disabled = loading;
  els['refresh-button'].classList.toggle('loading', loading);
  if (loading && !state.quotes.length) {
    els['signal-grid'].innerHTML = Array.from({ length: UNIVERSE_META[state.universe].symbols.length }, () => '<div class="signal-card loading"></div>').join('');
  }
}

async function loadUniverse({ manual = false } = {}) {
  if (state.loading) return;
  setLoading(true);
  document.querySelectorAll('.scope-tab').forEach(button => {
    const active = button.dataset.universe === state.universe;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  });
  els['universe-description'].textContent = UNIVERSE_META[state.universe].description;
  els['signal-title'].textContent = state.universe === 'ashares' ? '中国龙头股' : '全球信号带';
  els['provider-label'].textContent = state.universe === 'ashares' ? '东方财富 · PUBLIC REST' : 'TWELVE DATA · REST';
  els['footer-source'].textContent = state.universe === 'ashares'
    ? '中国龙头报价来自东方财富公开行情接口；样本横跨 A股与港股，按行业代表性人工策展，并非指数或投资组合。'
    : '数据由 Twelve Data 提供。地区数据使用美国上市 ETF 作为代理，不等同于当地指数现货。';

  if (!state.configured && state.universe !== 'ashares') {
    state.quotes = previewQuotes(state.universe);
    state.fetchedAt = null;
    state.provider = '视觉预览';
    setMode('preview', '预览数据 · API KEY 未配置');
    renderAll();
    setLoading(false);
    if (manual) showToast('当前为预览模式。复制 .env.example 为 .env 并填写 TD_API_KEY 后即可连接真实行情。');
    return;
  }

  try {
    const response = await fetch(`/api/quotes?universe=${encodeURIComponent(state.universe)}`, { cache: 'no-store' });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message || payload.error || '行情请求失败');
    state.quotes = payload.quotes;
    state.fetchedAt = payload.fetchedAt;
    state.provider = payload.provider || '未知数据源';
    const dataMode = payload.mode === 'public' ? 'public' : 'live';
    setMode(dataMode, `${dataMode === 'public' ? '公开行情' : '真实行情'} · ${payload.quotes.length}/${UNIVERSE_META[state.universe].symbols.length} 已更新`);
    if (payload.errors?.length) showToast(`${payload.errors.length} 个标的更新失败，已保留其错误状态。`);
    renderAll();
    prefetchPublicSeries();
    if (manual) showToast(payload.quotes.every(quote => quote.cached) ? '已读取服务端缓存。' : '真实行情已更新。');
  } catch (error) {
    if (!state.quotes.length) {
      state.quotes = previewQuotes(state.universe);
      state.fetchedAt = null;
      state.provider = '视觉预览';
    }
    setMode('error', '行情更新失败 · 显示预览或上次数据');
    renderAll();
    showToast(`数据源错误：${error.message}`);
  } finally {
    setLoading(false);
  }
}

function analyze(quotes) {
  const valid = quotes.filter(quote => Number.isFinite(quote.percentChange));
  const up = valid.filter(quote => quote.percentChange > 0).length;
  const down = valid.filter(quote => quote.percentChange < 0).length;
  const avg = valid.reduce((sum, quote) => sum + quote.percentChange, 0) / Math.max(valid.length, 1);
  const sorted = [...valid].sort((a, b) => b.percentChange - a.percentChange);
  const leader = sorted[0];
  const laggard = sorted.at(-1);
  const dispersion = leader && laggard ? leader.percentChange - laggard.percentChange : 0;
  const breadth = valid.length ? up / valid.length : 0;

  let posture = 'BALANCED';
  let title = '市场方向仍在等待更一致的证据。';
  let summary = '上涨与下跌样本接近，当前更适合观察结构变化，而不是把单个领涨标的外推成全面趋势。';
  if (breadth >= 0.7 && avg > 0.3) {
    posture = 'RISK BROADENING';
    title = '风险偏好正在扩散，广度比涨幅更值得关注。';
    summary = `当前 ${up}/${valid.length} 个样本上涨，平均变化 ${formatPercent(avg)}。领涨来自 ${ASSET_META[leader.symbol]?.name || leader.symbol}，但仍需确认下一周期能否维持。`;
  } else if (breadth <= 0.3 && avg < -0.3) {
    posture = 'RISK CONTRACTING';
    title = '风险偏好正在收窄，防守优先于追逐反弹。';
    summary = `仅 ${up}/${valid.length} 个样本上涨，平均变化 ${formatPercent(avg)}。${ASSET_META[laggard.symbol]?.name || laggard.symbol} 领跌，当前应先识别压力是否跨市场传播。`;
  } else if (dispersion >= 2.2) {
    posture = 'HIGH DISPERSION';
    title = '方向并不统一，市场正在交易分化。';
    summary = `最强与最弱样本相差 ${dispersion.toFixed(2)} 个百分点。${ASSET_META[leader.symbol]?.name || leader.symbol} 与 ${ASSET_META[laggard.symbol]?.name || laggard.symbol} 的背离比整体涨跌更重要。`;
  } else if (avg > 0.15) {
    posture = 'MILD RISK-ON';
    title = '风险情绪温和改善，但广度尚未完全确认。';
    summary = `样本平均上涨 ${formatPercent(avg)}，上涨数量为 ${up}/${valid.length}。当前结论偏积极，但强度不足以忽略冲突信号。`;
  } else if (avg < -0.15) {
    posture = 'MILD RISK-OFF';
    title = '市场轻度转向防守，尚未形成全面压力。';
    summary = `样本平均变化 ${formatPercent(avg)}，下跌数量为 ${down}/${valid.length}。需要继续观察弱势是否从局部扩散。`;
  }
  if (state.universe === 'ashares') {
    posture = dispersion >= 4 ? 'CORE / HIGH DISPERSION' : breadth >= .65 ? 'CORE / BROAD' : 'CORE / MIXED';
    title = breadth >= .65 ? '中国核心资产多数走强，跨市场广度正在改善。' : '中国核心资产表现分化，行业方向仍未形成共振。';
    summary = `这组样本覆盖消费、互联网、新能源与金融，当前 ${up}/${valid.length} 只上涨，最强与最弱相差 ${dispersion.toFixed(2)} 个百分点。它用于观察龙头共振，不代表全市场表现。`;
  }
  return { valid, up, down, avg, sorted, leader, laggard, dispersion, breadth, posture, title, summary };
}

function renderAll() {
  const analysis = analyze(state.quotes);
  renderBrief(analysis);
  renderSignals();
  renderLedger(analysis);
  renderWatches();
  applyView();
}

function renderBrief(analysis) {
  els['brief-asof'].textContent = formatTime(state.fetchedAt);
  els['brief-title'].textContent = analysis.title;
  els['brief-summary'].textContent = analysis.summary;
  els['posture-code'].textContent = analysis.posture;
  els['breadth-value'].textContent = analysis.valid.length ? `${Math.round(analysis.breadth * 100)}%` : '—';
  els['dispersion-value'].textContent = analysis.valid.length ? `${analysis.dispersion.toFixed(2)}pt` : '—';
  els['sample-value'].textContent = `${analysis.valid.length}/${UNIVERSE_META[state.universe].symbols.length}`;

  const horizontal = Math.max(12, Math.min(88, 50 + analysis.avg * 12));
  const vertical = Math.max(12, Math.min(88, 82 - analysis.breadth * 64));
  els['compass-dot'].style.left = `${horizontal}%`;
  els['compass-dot'].style.top = `${vertical}%`;
  els['compass-dot'].style.background = analysis.avg > .15 ? 'var(--mint)' : analysis.avg < -.15 ? 'var(--coral)' : 'var(--cobalt)';

  const evidence = [
    { kind: analysis.breadth >= .5 ? 'positive' : 'negative', text: `上涨 ${analysis.up} · 下跌 ${analysis.down}` },
    { kind: Math.abs(analysis.avg) < .15 ? 'neutral' : analysis.avg > 0 ? 'positive' : 'negative', text: `平均 ${formatPercent(analysis.avg)}` },
    { kind: analysis.dispersion > 2.2 ? 'negative' : 'neutral', text: `离散 ${analysis.dispersion.toFixed(2)}pt` },
    { kind: hasRealQuotes() ? 'positive' : 'neutral', text: state.mode === 'public' ? '公开行情' : state.mode === 'live' ? '真实行情' : '预览数据' }
  ];
  els['brief-evidence'].innerHTML = evidence.map(item => `<span class="${item.kind}"><i></i>${escapeHtml(item.text)}</span>`).join('');
}

function rangePosition(quote) {
  const spread = quote.high - quote.low;
  if (!Number.isFinite(spread) || spread <= 0) return 50;
  return Math.max(0, Math.min(100, ((quote.close - quote.low) / spread) * 100));
}

function renderSignals() {
  els['signal-grid'].innerHTML = state.quotes.map((quote, index) => {
    const meta = ASSET_META[quote.symbol] || { name: quote.name || quote.symbol, proxy: quote.exchange || 'Market quote', market: quote.exchange || '' };
    const positive = quote.percentChange >= 0;
    const strength = Math.max(.12, Math.min(1, Math.abs(quote.percentChange) / 3.5));
    const leaderTag = quote.leaderTag || meta.leaderTag;
    return `
      <button class="signal-card" type="button" data-symbol="${escapeHtml(quote.symbol)}"
        style="--signal-color:${positive ? 'var(--mint)' : 'var(--coral)'};--signal-strength:${strength};--range:${rangePosition(quote)}%"
        aria-label="查看 ${escapeHtml(meta.name)} ${formatPercent(quote.percentChange)} 的详情">
        <div class="card-topline"><span class="asset-symbol">${escapeHtml(quote.symbol)}</span><span class="asset-index">${String(index + 1).padStart(2, '0')} / ${String(state.quotes.length).padStart(2, '0')}</span></div>
        <span class="asset-name">${escapeHtml(meta.name)}</span>
        <span class="asset-proxy">${leaderTag ? `${escapeHtml(leaderTag)} · ` : ''}${escapeHtml(quote.theme || meta.proxy)}</span>
        <div class="asset-price-row"><strong class="asset-price">${formatPrice(quote.close, quote.symbol)}</strong><span class="asset-change">${formatPercent(quote.percentChange)}</span></div>
        <div class="range-track" aria-label="日内区间位置"><i class="range-dot"></i></div>
        <div class="card-meta"><span>${escapeHtml(meta.market)}</span><span>${quote.cached ? 'CACHE' : hasRealQuotes() ? 'UPDATED' : 'PREVIEW'}</span></div>
      </button>`;
  }).join('');

  els['signal-table-body'].innerHTML = state.quotes.map(quote => {
    const meta = ASSET_META[quote.symbol] || { name: quote.name || quote.symbol, market: quote.exchange || '' };
    const positive = quote.percentChange >= 0;
    return `<tr>
      <td><button type="button" data-symbol="${escapeHtml(quote.symbol)}">${escapeHtml(quote.symbol)}</button><br><small>${escapeHtml(meta.name)}</small></td>
      <td>${escapeHtml(meta.market)}</td>
      <td>${formatPrice(quote.close, quote.symbol)}</td>
      <td class="${positive ? 'positive' : 'negative'}">${formatPercent(quote.percentChange)}</td>
      <td>${formatPrice(quote.low, quote.symbol)}—${formatPrice(quote.high, quote.symbol)}</td>
      <td>${hasRealQuotes() ? quote.cached ? '缓存' : '已更新' : '预览'}</td>
    </tr>`;
  }).join('');
}

function renderLedger(analysis) {
  const top = analysis.leader;
  const bottom = analysis.laggard;
  const items = [];
  if (top) items.push({
    state: 'support', label: '支持', title: `${ASSET_META[top.symbol]?.name || top.symbol} 领涨当前范围`,
    note: `${top.symbol} · ${ASSET_META[top.symbol]?.proxy || 'Market quote'}`, value: formatPercent(top.percentChange)
  });
  if (bottom) items.push({
    state: 'conflict', label: '冲突', title: `${ASSET_META[bottom.symbol]?.name || bottom.symbol} 尚未确认同向`,
    note: `${bottom.symbol} · 反方向样本不能从结论中删除`, value: formatPercent(bottom.percentChange)
  });
  items.push({
    state: analysis.breadth >= .65 || analysis.breadth <= .35 ? 'support' : 'observe',
    label: analysis.breadth >= .65 || analysis.breadth <= .35 ? '支持' : '观察',
    title: analysis.breadth >= .65 ? '上涨广度支持风险扩散' : analysis.breadth <= .35 ? '下跌广度支持风险收窄' : '市场广度处于中性区间',
    note: `${analysis.up} 个上涨 / ${analysis.down} 个下跌`, value: `${Math.round(analysis.breadth * 100)}%`
  });
  items.push({
    state: analysis.dispersion > 2.2 ? 'conflict' : 'observe',
    label: analysis.dispersion > 2.2 ? '冲突' : '观察',
    title: analysis.dispersion > 2.2 ? '高离散度提示结构分化' : '样本离散度仍在常态区间',
    note: '最强与最弱样本的百分点差', value: `${analysis.dispersion.toFixed(2)}pt`
  });

  els['ledger-count'].textContent = `${items.length} SIGNALS`;
  els['ledger-list'].innerHTML = items.map(item => `
    <article class="ledger-item">
      <span class="ledger-state ${item.state}"><i></i>${item.label}</span>
      <div class="ledger-copy"><b>${escapeHtml(item.title)}</b><span>${escapeHtml(item.note)}</span></div>
      <strong class="ledger-value">${escapeHtml(item.value)}</strong>
    </article>`).join('');
}

function renderWatches() {
  if (!state.watches.length) {
    els['watch-list'].innerHTML = '<div class="empty-state">还没有观察项。把下一次需要验证的问题留在这里。</div>';
    return;
  }
  els['watch-list'].innerHTML = state.watches.map(item => `
    <article class="watch-item ${item.done ? 'done' : ''}" data-watch-id="${escapeHtml(item.id)}">
      <input class="watch-check" type="checkbox" ${item.done ? 'checked' : ''} aria-label="标记完成">
      <div class="watch-copy"><b>${escapeHtml(item.text)}</b><span>${escapeHtml(item.note)}</span></div>
      <button class="watch-remove" type="button" aria-label="删除观察项">×</button>
    </article>`).join('');
}

function applyView() {
  const table = state.view === 'table';
  els['signal-grid'].hidden = table;
  els['signal-table-wrap'].hidden = !table;
  document.querySelectorAll('.view-toggle').forEach(button => button.classList.toggle('active', button.dataset.view === state.view));
}

function selectUniverse(universe) {
  if (!UNIVERSE_META[universe] || universe === state.universe) return;
  state.universe = universe;
  state.quotes = [];
  localStorage.setItem('meridian.universe', universe);
  loadUniverse();
}

function openDrawer(symbol, trigger) {
  const quote = state.quotes.find(item => item.symbol === symbol);
  if (!quote) return;
  state.selectedSymbol = symbol;
  state.lastFocus = trigger || document.activeElement;
  const meta = ASSET_META[symbol] || { name: quote.name || symbol, proxy: quote.exchange || 'Market quote', market: quote.exchange || '' };
  const isChinaLeader = state.universe === 'ashares';
  els['detail-mode'].textContent = isChinaLeader ? 'A/H CORE' : symbol.includes('/') ? (state.universe === 'crypto' ? 'SPOT' : 'FX') : 'PROXY';
  els['detail-symbol'].textContent = `${meta.market} / ${symbol}`;
  els['detail-title'].textContent = meta.name;
  els['detail-proxy'].textContent = meta.proxy;
  els['detail-price'].textContent = formatPrice(quote.close, symbol);
  els['detail-change'].textContent = formatPercent(quote.percentChange);
  els['detail-change'].className = quote.percentChange >= 0 ? 'positive' : 'negative';
  els['detail-method'].textContent = isChinaLeader
    ? `${meta.name} 被选作「${quote.leaderTag || meta.leaderTag}」观察样本。报价与前复权日线来自公开行情接口；该集合是跨行业研究入口，并非指数成分或买入建议。`
    : symbol.includes('/')
    ? '该报价来自 Twelve Data 的外汇或加密现货接口；时效与市场开放状态以数据源返回值为准。'
    : `${meta.name} 通过 ${meta.proxy} 观察。报价来自 Twelve Data，历史曲线优先使用 Nasdaq 官方公开日线；ETF 价格可能受到交易时段、汇率和折溢价影响，不等同于当地官方指数。`;
  els['detail-kv'].innerHTML = [
    ['数据模式', state.mode === 'public' ? '公开行情' : state.mode === 'live' ? '真实行情' : '预览数据'],
    ['数据提供方', state.provider],
    ['报价时间', quote.datetime ? formatTime(quote.datetime) : formatTime(state.fetchedAt)],
    ['交易所 / 类型', quote.exchange || meta.market],
    ['日内高 / 低', `${formatPrice(quote.high, symbol)} / ${formatPrice(quote.low, symbol)}`],
    ['前收', formatPrice(quote.previousClose, symbol)],
    ['缓存状态', quote.cached ? '服务端缓存' : hasRealQuotes() ? '本次更新' : '不适用']
  ].map(([key, value]) => `<div><dt>${escapeHtml(key)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('');

  els['detail-chart'].innerHTML = '<div class="chart-placeholder"><span>40D SERIES</span><p>正在准备历史序列…</p></div>';
  els['drawer-scrim'].hidden = false;
  els['detail-drawer'].classList.add('open');
  els['detail-drawer'].setAttribute('aria-hidden', 'false');
  els['drawer-close'].focus();
  if (hasRealQuotes()) loadSeries(symbol);
  else els['detail-chart'].innerHTML = '<div class="chart-placeholder"><span>40D SERIES</span><p>配置 TD_API_KEY 后加载真实历史曲线</p></div>';
}

function closeDrawer() {
  els['detail-drawer'].classList.remove('open');
  els['detail-drawer'].setAttribute('aria-hidden', 'true');
  setTimeout(() => { els['drawer-scrim'].hidden = true; }, 320);
  state.lastFocus?.focus?.();
}

async function loadSeries(symbol) {
  const cached = readClientSeries(symbol);
  if (cached) renderSeries(cached.values, symbol);
  else els['detail-chart'].innerHTML = '<div class="chart-placeholder"><span>40D SERIES</span><p>正在准备历史序列…</p></div>';
  try {
    const payload = await requestSeries(symbol);
    if (state.selectedSymbol !== symbol) return;
    renderSeries(payload.values || [], symbol);
  } catch (error) {
    if (state.selectedSymbol !== symbol) return;
    if (cached) return;
    const message = error.name === 'AbortError' ? '请求超时，请检查网络后重试。' : error.message;
    els['detail-chart'].innerHTML = `<div class="chart-placeholder"><span>SERIES UNAVAILABLE</span><p>${escapeHtml(message)}</p><button class="chart-retry" type="button" data-retry-series>重试历史曲线</button></div>`;
  }
}

function renderSeries(values, symbol) {
  const clean = values.filter(point => Number.isFinite(point.close));
  if (clean.length < 2) {
    els['detail-chart'].innerHTML = '<div class="chart-placeholder"><span>NO SERIES</span><p>数据源未返回足够的历史点</p></div>';
    return;
  }
  const width = 476;
  const height = 220;
  const pad = 18;
  const min = Math.min(...clean.map(point => point.close));
  const max = Math.max(...clean.map(point => point.close));
  const span = max - min || 1;
  const coords = clean.map((point, index) => ({
    x: pad + (index / (clean.length - 1)) * (width - pad * 2),
    y: pad + ((max - point.close) / span) * (height - pad * 2),
    point
  }));
  const path = coords.map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' ');
  const area = `${path} L${coords.at(-1).x.toFixed(2)},${height - pad} L${coords[0].x.toFixed(2)},${height - pad} Z`;
  const positive = clean.at(-1).close >= clean[0].close;
  const color = positive ? 'var(--mint)' : 'var(--coral)';
  els['detail-chart'].innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(symbol)} 近 ${clean.length} 个日线收盘价">
      <defs><linearGradient id="series-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${positive ? '#68d6a0' : '#ee6b5e'}" stop-opacity=".22"/><stop offset="1" stop-color="${positive ? '#68d6a0' : '#ee6b5e'}" stop-opacity="0"/></linearGradient></defs>
      <path d="${area}" fill="url(#series-fill)"/>
      <path d="${path}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke"/>
      <circle cx="${coords.at(-1).x}" cy="${coords.at(-1).y}" r="4" fill="${color}"/>
      <text x="${pad}" y="${height - 6}" fill="var(--paper-dim)" font-size="8" font-family="var(--mono)">${escapeHtml(clean[0].datetime)}</text>
      <text x="${width - pad}" y="${height - 6}" text-anchor="end" fill="var(--paper-dim)" font-size="8" font-family="var(--mono)">${escapeHtml(clean.at(-1).datetime)}</text>
    </svg>`;
}

const COMMANDS = [
  { label: '切换到地区市场', hint: '1 · REGIONS', action: () => selectUniverse('regions') },
  { label: '切换到风险姿态', hint: '2 · RISK', action: () => selectUniverse('risk') },
  { label: '切换到外汇市场', hint: '3 · FX', action: () => selectUniverse('fx') },
  { label: '切换到加密市场', hint: '4 · CRYPTO', action: () => selectUniverse('crypto') },
  { label: '切换到中国龙头', hint: '5 · CHINA CORE', action: () => selectUniverse('ashares') },
  { label: '刷新当前真实行情', hint: 'R · CACHE-AWARE', action: () => loadUniverse({ manual: true }) },
  { label: '打开数据方法说明', hint: 'M · METHOD', action: () => els['method-dialog'].showModal() }
];

function renderCommands(query = '') {
  const lower = query.trim().toLowerCase();
  const filtered = COMMANDS.filter(command => `${command.label} ${command.hint}`.toLowerCase().includes(lower));
  els['command-results'].innerHTML = filtered.map((command, index) => `
    <button class="command-item ${index === 0 ? 'selected' : ''}" type="button" data-command-index="${COMMANDS.indexOf(command)}">
      <span>${escapeHtml(command.label)}</span><small>${escapeHtml(command.hint)}</small>
    </button>`).join('') || '<div class="empty-state">没有匹配的命令</div>';
}

function openCommand() {
  renderCommands();
  els['command-dialog'].showModal();
  requestAnimationFrame(() => els['command-input'].focus());
}

function bindEvents() {
  document.querySelectorAll('.scope-tab').forEach(button => button.addEventListener('click', () => selectUniverse(button.dataset.universe)));
  document.querySelectorAll('.view-toggle').forEach(button => button.addEventListener('click', () => {
    state.view = button.dataset.view;
    localStorage.setItem('meridian.view', state.view);
    applyView();
  }));
  els['refresh-button'].addEventListener('click', () => loadUniverse({ manual: true }));
  els['method-button'].addEventListener('click', () => els['method-dialog'].showModal());
  els['command-button'].addEventListener('click', openCommand);
  els['drawer-close'].addEventListener('click', closeDrawer);
  els['drawer-scrim'].addEventListener('click', closeDrawer);
  els['detail-chart'].addEventListener('click', event => {
    if (!event.target.matches('[data-retry-series]') || !state.selectedSymbol) return;
    loadSeries(state.selectedSymbol);
  });

  els['signal-grid'].addEventListener('click', event => {
    const card = event.target.closest('[data-symbol]');
    if (card) openDrawer(card.dataset.symbol, card);
  });
  els['signal-table-body'].addEventListener('click', event => {
    const button = event.target.closest('[data-symbol]');
    if (button) openDrawer(button.dataset.symbol, button);
  });

  els['add-watch'].addEventListener('click', () => {
    const text = window.prompt('下一次需要验证什么？');
    if (!text?.trim()) return;
    state.watches.push({ id: crypto.randomUUID(), text: text.trim().slice(0, 100), note: '自定义观察项 · 保存在本机', done: false });
    saveWatches();
    renderWatches();
  });

  els['watch-list'].addEventListener('change', event => {
    if (!event.target.matches('.watch-check')) return;
    const item = event.target.closest('[data-watch-id]');
    const watch = state.watches.find(entry => entry.id === item.dataset.watchId);
    if (!watch) return;
    watch.done = event.target.checked;
    saveWatches();
    renderWatches();
  });

  els['watch-list'].addEventListener('click', event => {
    if (!event.target.matches('.watch-remove')) return;
    const item = event.target.closest('[data-watch-id]');
    state.watches = state.watches.filter(entry => entry.id !== item.dataset.watchId);
    saveWatches();
    renderWatches();
  });

  els['command-input'].addEventListener('input', event => renderCommands(event.target.value));
  els['command-dialog'].querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const first = els['command-results'].querySelector('[data-command-index]');
    if (!first) return;
    els['command-dialog'].close();
    COMMANDS[Number(first.dataset.commandIndex)]?.action();
  });
  els['command-results'].addEventListener('click', event => {
    const item = event.target.closest('[data-command-index]');
    if (!item) return;
    els['command-dialog'].close();
    COMMANDS[Number(item.dataset.commandIndex)]?.action();
  });
  els['command-input'].addEventListener('keydown', event => {
    if (event.key !== 'Enter') return;
    const first = els['command-results'].querySelector('[data-command-index]');
    if (!first) return;
    event.preventDefault();
    els['command-dialog'].close();
    COMMANDS[Number(first.dataset.commandIndex)]?.action();
  });

  document.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    if ((key === 'escape' || key === 'esc') && els['detail-drawer'].classList.contains('open')) return closeDrawer();
    if (event.target.matches('input, textarea, select')) return;
    if (key === '/') { event.preventDefault(); openCommand(); }
    if (key === 'r') loadUniverse({ manual: true });
    if (key === 'm') els['method-dialog'].showModal();
    if (/^[1-5]$/.test(event.key)) selectUniverse(['regions', 'risk', 'fx', 'crypto', 'ashares'][Number(event.key) - 1]);
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && (state.configured || state.universe === 'ashares') && Date.now() - new Date(state.fetchedAt || 0).getTime() > 10 * 60 * 1000) loadUniverse();
  });
}

function startAutoRefresh() {
  clearInterval(state.refreshTimer);
  state.refreshTimer = setInterval(() => {
    if (!document.hidden && (state.configured || state.universe === 'ashares')) loadUniverse();
  }, 10 * 60 * 1000);
}

async function init() {
  if (!UNIVERSE_META[state.universe]) state.universe = 'regions';
  startClock();
  bindEvents();
  renderWatches();
  await getHealth();
  await loadUniverse();
  startAutoRefresh();
}

init();
