import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const ROOT = resolve(process.cwd());

async function loadLocalEnv() {
  try {
    const raw = await readFile(join(ROOT, '.env'), 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const index = trimmed.indexOf('=');
      if (index < 1) continue;
      const key = trimmed.slice(0, index).trim();
      const value = trimmed.slice(index + 1).trim().replace(/^['"]|['"]$/g, '');
      if (!(key in process.env)) process.env[key] = value;
    }
  } catch {
    // `.env` is optional. The health endpoint reports missing configuration.
  }
}

await loadLocalEnv();

const API_KEY = process.env.TD_API_KEY || '';
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';
const PROVIDER = 'Twelve Data';
const CHINA_PROVIDER = '东方财富公开行情接口';
const US_SERIES_PROVIDER = 'Nasdaq 官方公开历史行情';
const QUOTE_TTL = 8 * 60 * 1000;
const SERIES_TTL = 15 * 60 * 1000;
const ASHARE_QUOTE_TTL = 60 * 1000;

const CHINA_LEADERS = Object.freeze([
  { symbol: '600519.SH', secid: '1.600519', name: '贵州茅台', leaderTag: '消费龙头', theme: '白酒 / 品牌消费' },
  { symbol: '00700.HK', secid: '116.00700', name: '腾讯控股', leaderTag: '互联网龙头', theme: '社交 / 游戏 / 云' },
  { symbol: '300750.SZ', secid: '0.300750', name: '宁德时代', leaderTag: '电池龙头', theme: '动力电池 / 储能' },
  { symbol: '002594.SZ', secid: '0.002594', name: '比亚迪', leaderTag: '汽车龙头', theme: '新能源汽车 / 电池' },
  { symbol: '601318.SH', secid: '1.601318', name: '中国平安', leaderTag: '保险龙头', theme: '保险 / 综合金融' },
  { symbol: '601398.SH', secid: '1.601398', name: '工商银行', leaderTag: '银行龙头', theme: '商业银行 / 金融' },
  { symbol: '09988.HK', secid: '116.09988', name: '阿里巴巴-W', leaderTag: '电商龙头', theme: '电商 / 云计算' },
  { symbol: '03690.HK', secid: '116.03690', name: '美团-W', leaderTag: '本地生活龙头', theme: '本地生活 / 即时零售' }
]);
const CHINA_BY_SYMBOL = new Map(CHINA_LEADERS.map(item => [item.symbol, item]));

const UNIVERSES = Object.freeze({
  regions: ['SPY', 'ACWI', 'EWJ', 'VGK', 'FXI', 'INDA', 'EWZ', 'EWC'],
  risk: ['QQQ', 'IWM', 'HYG', 'TLT', 'GLD', 'USO', 'UUP', 'VIXY'],
  fx: ['EUR/USD', 'USD/JPY', 'GBP/USD', 'USD/CNH', 'AUD/USD', 'USD/CHF'],
  crypto: ['BTC/USD', 'ETH/USD', 'SOL/USD', 'BNB/USD', 'XRP/USD', 'ADA/USD'],
  ashares: CHINA_LEADERS.map(item => item.symbol)
});

const ALLOWED = new Set(Object.values(UNIVERSES).flat());
const US_ETF_SYMBOLS = new Set([...UNIVERSES.regions, ...UNIVERSES.risk]);
const quoteCache = new Map();
const seriesCache = new Map();
const seriesInflight = new Map();
let ashareQuoteCache = null;
let creditsUsedThisProcess = 0;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(JSON.stringify(body));
}

async function providerFetch(endpoint, params) {
  if (!API_KEY) {
    const error = new Error('TD_API_KEY is not configured');
    error.code = 'API_KEY_MISSING';
    throw error;
  }
  const url = new URL(`https://api.twelvedata.com/${endpoint}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  url.searchParams.set('apikey', API_KEY);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    const data = await response.json();
    if (!response.ok || data.status === 'error' || data.code) {
      const error = new Error(data.message || `Provider returned HTTP ${response.status}`);
      error.code = response.status === 429 || data.code === 429 ? 'RATE_LIMITED' : 'PROVIDER_ERROR';
      error.providerStatus = response.status;
      throw error;
    }
    creditsUsedThisProcess += 1;
    return {
      data,
      creditLeft: response.headers.get('api-credits-left'),
      creditUsed: response.headers.get('api-credits-used')
    };
  } finally {
    clearTimeout(timeout);
  }
}

function normalizeQuote(raw, symbol) {
  const close = Number(raw.close ?? raw.price);
  const previous = Number(raw.previous_close);
  const change = Number(raw.change ?? (close - previous));
  const percent = Number(raw.percent_change ?? (previous ? (change / previous) * 100 : 0));
  return {
    symbol,
    name: raw.name || symbol,
    exchange: raw.exchange || '',
    currency: raw.currency || '',
    datetime: raw.datetime || '',
    timestamp: Number(raw.timestamp || 0),
    open: Number(raw.open),
    high: Number(raw.high),
    low: Number(raw.low),
    close,
    previousClose: previous,
    change,
    percentChange: percent,
    volume: Number(raw.volume || 0),
    marketOpen: raw.is_market_open ?? null
  };
}

async function getQuote(symbol) {
  const cached = quoteCache.get(symbol);
  if (cached && Date.now() - cached.at < QUOTE_TTL) return { ...cached.value, cached: true };
  const result = await providerFetch('quote', { symbol });
  const value = normalizeQuote(result.data, symbol);
  quoteCache.set(symbol, { at: Date.now(), value });
  return { ...value, cached: false, creditLeft: result.creditLeft };
}

async function publicMarketFetch(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; MERIDIAN/1.0; personal research prototype)',
        'Referer': 'https://quote.eastmoney.com/'
      }
    });
    const data = await response.json();
    if (!response.ok || data.rc !== 0 || !data.data) {
      throw new Error(`Public market source returned HTTP ${response.status}`);
    }
    return data.data;
  } finally {
    clearTimeout(timeout);
  }
}

function tencentSymbolKey(symbol) {
  const code = symbol.slice(0, symbol.indexOf('.'));
  if (symbol.endsWith('.HK')) return `hk${code}`;
  if (symbol.endsWith('.SH')) return `sh${code}`;
  return `sz${code}`;
}

async function getTencentSeries(asset) {
  const key = tencentSymbolKey(asset.symbol);
  const url = new URL('https://web.ifzq.gtimg.cn/appstock/app/fqkline/get');
  url.searchParams.set('param', `${key},day,,,40,qfq`);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; MERIDIAN/1.0; personal research prototype)',
        'Referer': 'https://gu.qq.com/'
      }
    });
    const payload = await response.json();
    const node = payload.data?.[key];
    const rows = node?.qfqday || node?.day || [];
    if (!response.ok || payload.code !== 0 || rows.length < 2) throw new Error('Tencent series source returned no valid data');
    return rows.map(row => ({
      datetime: row[0],
      open: Number(row[1]),
      close: Number(row[2]),
      high: Number(row[3]),
      low: Number(row[4]),
      volume: Number(row[5] || 0)
    })).filter(point => Number.isFinite(point.close));
  } finally {
    clearTimeout(timeout);
  }
}

function exchangeForSymbol(symbol) {
  if (symbol.endsWith('.HK')) return 'HKEX';
  if (symbol.endsWith('.SH')) return 'SSE';
  return 'SZSE';
}

async function getEastmoneySeries(asset) {
  const url = new URL('https://push2his.eastmoney.com/api/qt/stock/kline/get');
  url.searchParams.set('secid', asset.secid);
  url.searchParams.set('klt', '101');
  url.searchParams.set('fqt', '1');
  url.searchParams.set('lmt', '40');
  url.searchParams.set('end', '20500101');
  url.searchParams.set('fields1', 'f1,f2,f3,f4,f5,f6');
  url.searchParams.set('fields2', 'f51,f52,f53,f54,f55,f56,f57,f58,f59,f60,f61');
  const data = await publicMarketFetch(url);
  const values = (data.klines || []).map(line => {
    const [datetime, open, close, high, low, volume] = line.split(',');
    return { datetime, open: Number(open), high: Number(high), low: Number(low), close: Number(close), volume: Number(volume || 0) };
  }).filter(point => Number.isFinite(point.close));
  if (values.length < 2) throw new Error('Eastmoney series source returned no valid data');
  return values;
}

function parseNasdaqNumber(value) {
  const number = Number(String(value ?? '').replace(/[$,]/g, ''));
  return Number.isFinite(number) ? number : 0;
}

function nasdaqDateToIso(value) {
  const [month, day, year] = String(value || '').split('/');
  return year && month && day ? `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}` : String(value || '');
}

async function fetchNasdaqSeries(symbol) {
  const url = new URL(`https://api.nasdaq.com/api/quote/${encodeURIComponent(symbol)}/historical`);
  url.searchParams.set('assetclass', 'etf');
  url.searchParams.set('fromdate', new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
  url.searchParams.set('limit', '40');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'User-Agent': 'Mozilla/5.0 (compatible; MERIDIAN/1.0; personal research prototype)',
        'Origin': 'https://www.nasdaq.com',
        'Referer': 'https://www.nasdaq.com/'
      }
    });
    const payload = await response.json();
    const rows = payload.data?.tradesTable?.rows || [];
    if (!response.ok || payload.status?.rCode !== 200 || rows.length < 2) {
      throw new Error('Nasdaq historical source returned no valid data');
    }
    return rows.slice(0, 40).map(row => ({
      datetime: nasdaqDateToIso(row.date),
      open: parseNasdaqNumber(row.open),
      high: parseNasdaqNumber(row.high),
      low: parseNasdaqNumber(row.low),
      close: parseNasdaqNumber(row.close),
      volume: parseNasdaqNumber(row.volume)
    })).filter(point => Number.isFinite(point.close) && point.close > 0).reverse();
  } finally {
    clearTimeout(timeout);
  }
}

async function getUsEtfSeries(symbol) {
  const cacheKey = `${symbol}:nasdaq-public:1day:40`;
  const cached = seriesCache.get(cacheKey);
  if (cached && Date.now() - cached.at < SERIES_TTL) return { ...cached.value, cached: true };
  if (seriesInflight.has(cacheKey)) return await seriesInflight.get(cacheKey);

  const request = fetchNasdaqSeries(symbol)
    .then(values => {
      const value = {
        mode: 'public',
        provider: US_SERIES_PROVIDER,
        symbol,
        meta: { exchange: 'NASDAQ DATA LINK' },
        values
      };
      seriesCache.set(cacheKey, { at: Date.now(), value });
      return { ...value, cached: false };
    })
    .finally(() => seriesInflight.delete(cacheKey));
  seriesInflight.set(cacheKey, request);
  return await request;
}

async function warmUsEtfSeriesCache(symbols) {
  const startedAt = Date.now();
  const results = await Promise.allSettled(symbols.map(getUsEtfSeries));
  const ready = results.filter(result => result.status === 'fulfilled').length;
  console.log(`US ETF series cache: ${ready}/${symbols.length} ready in ${Date.now() - startedAt}ms`);
}

async function fetchChinaSeries(asset) {
  try {
    const values = await getTencentSeries(asset);
    return {
      mode: 'public',
      provider: '腾讯财经公开行情接口',
      fallback: false,
      symbol: asset.symbol,
      meta: { exchange: exchangeForSymbol(asset.symbol) },
      values
    };
  } catch {
    const values = await getEastmoneySeries(asset);
    return {
      mode: 'public',
      provider: CHINA_PROVIDER,
      fallback: true,
      symbol: asset.symbol,
      meta: { exchange: exchangeForSymbol(asset.symbol) },
      values
    };
  }
}

async function getChinaSeries(asset) {
  const cacheKey = `${asset.symbol}:china-public:1day:40`;
  const cached = seriesCache.get(cacheKey);
  if (cached && Date.now() - cached.at < SERIES_TTL) return { ...cached.value, cached: true };
  if (seriesInflight.has(cacheKey)) return await seriesInflight.get(cacheKey);

  const request = fetchChinaSeries(asset)
    .then(value => {
      seriesCache.set(cacheKey, { at: Date.now(), value });
      return { ...value, cached: false };
    })
    .finally(() => seriesInflight.delete(cacheKey));
  seriesInflight.set(cacheKey, request);
  return await request;
}

async function warmChinaSeriesCache() {
  const startedAt = Date.now();
  const results = await Promise.allSettled(CHINA_LEADERS.map(getChinaSeries));
  const ready = results.filter(result => result.status === 'fulfilled').length;
  console.log(`China series cache: ${ready}/${CHINA_LEADERS.length} ready in ${Date.now() - startedAt}ms`);
}

async function getChinaLeaderQuotes() {
  if (ashareQuoteCache && Date.now() - ashareQuoteCache.at < ASHARE_QUOTE_TTL) {
    return ashareQuoteCache.quotes.map(quote => ({ ...quote, cached: true }));
  }
  const results = await Promise.allSettled(CHINA_LEADERS.map(async item => {
    const url = new URL('https://push2delay.eastmoney.com/api/qt/stock/get');
    url.searchParams.set('fltt', '2');
    url.searchParams.set('invt', '2');
    url.searchParams.set('ut', 'fa5fd1943c7b386f172d6893dbfba10b');
    url.searchParams.set('secid', item.secid);
    url.searchParams.set('fields', 'f43,f44,f45,f46,f57,f58,f60,f169,f170');
    const row = await publicMarketFetch(url);
    if (!Number.isFinite(Number(row.f43)) || Number(row.f43) < 0) throw new Error(`${item.symbol} returned no valid quote`);
    return {
      symbol: item.symbol,
      name: row.f58 || item.name,
      exchange: exchangeForSymbol(item.symbol),
      currency: item.symbol.endsWith('.HK') ? 'HKD' : 'CNY',
      datetime: new Date().toISOString(),
      timestamp: Math.floor(Date.now() / 1000),
      open: Number(row.f46),
      high: Number(row.f44),
      low: Number(row.f45),
      close: Number(row.f43),
      previousClose: Number(row.f60),
      change: Number(row.f169),
      percentChange: Number(row.f170),
      volume: 0,
      marketOpen: null,
      leaderTag: item.leaderTag,
      theme: item.theme,
      cached: false
    };
  }));
  const quotes = results.filter(result => result.status === 'fulfilled').map(result => result.value);
  if (!quotes.length) throw new Error('Public market source returned no valid China leader quotes');
  ashareQuoteCache = { at: Date.now(), quotes };
  return quotes;
}

async function handleQuotes(reqUrl, res) {
  const universe = reqUrl.searchParams.get('universe') || 'regions';
  const symbols = UNIVERSES[universe];
  if (!symbols) return sendJson(res, 400, { error: 'UNKNOWN_UNIVERSE' });
  if (universe === 'regions' || universe === 'risk') void warmUsEtfSeriesCache(symbols);
  if (universe === 'ashares') {
    try {
      const quotesPromise = getChinaLeaderQuotes();
      const warmPromise = warmChinaSeriesCache();
      const quotes = await quotesPromise;
      await warmPromise;
      return sendJson(res, 200, {
        mode: 'public',
        provider: CHINA_PROVIDER,
        universe,
        selection: '跨 A/H 股中国龙头人工策展样本',
        fetchedAt: new Date().toISOString(),
        quotes,
        errors: quotes.length === symbols.length ? [] : [{ code: 'PARTIAL_RESULT', message: '部分标的未返回有效报价' }]
      });
    } catch (error) {
      return sendJson(res, 502, { error: 'CHINA_PROVIDER_FAILED', message: error.message, provider: CHINA_PROVIDER });
    }
  }
  if (!API_KEY) {
    return sendJson(res, 503, {
      error: 'API_KEY_MISSING',
      message: 'Copy .env.example to .env and set TD_API_KEY.',
      provider: PROVIDER,
      universe,
      symbols
    });
  }

  const results = await Promise.allSettled(symbols.map(getQuote));
  const quotes = [];
  const errors = [];
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') quotes.push(result.value);
    else errors.push({ symbol: symbols[index], code: result.reason.code || 'FETCH_FAILED', message: result.reason.message });
  });

  if (!quotes.length) {
    const rateLimited = errors.some(error => error.code === 'RATE_LIMITED');
    return sendJson(res, rateLimited ? 429 : 502, { error: rateLimited ? 'RATE_LIMITED' : 'PROVIDER_FAILED', errors });
  }

  return sendJson(res, 200, {
    mode: 'live',
    provider: PROVIDER,
    universe,
    fetchedAt: new Date().toISOString(),
    creditsUsedThisProcess,
    quotes,
    errors
  });
}

async function handleSeries(reqUrl, res) {
  const symbol = reqUrl.searchParams.get('symbol') || '';
  if (!ALLOWED.has(symbol)) return sendJson(res, 400, { error: 'SYMBOL_NOT_ALLOWED' });
  const ashare = CHINA_BY_SYMBOL.get(symbol);
  if (ashare) {
    try {
      const value = await getChinaSeries(ashare);
      return sendJson(res, 200, value);
    } catch (error) {
      return sendJson(res, 502, {
        error: 'CHINA_SERIES_UNAVAILABLE',
        message: '两个公开历史数据源暂时不可用，请稍后重试。'
      });
    }
  }
  if (US_ETF_SYMBOLS.has(symbol)) {
    try {
      return sendJson(res, 200, await getUsEtfSeries(symbol));
    } catch {
      // Nasdaq is the quota-free primary source; Twelve Data below is the fallback.
    }
  }
  if (!API_KEY) return sendJson(res, 503, { error: 'API_KEY_MISSING' });

  const cacheKey = `${symbol}:1day:40`;
  const cached = seriesCache.get(cacheKey);
  if (cached && Date.now() - cached.at < SERIES_TTL) {
    return sendJson(res, 200, { ...cached.value, cached: true });
  }

  try {
    const result = await providerFetch('time_series', {
      symbol,
      interval: '1day',
      outputsize: '40',
      order: 'ASC'
    });
    const value = {
      mode: 'live',
      provider: PROVIDER,
      symbol,
      meta: result.data.meta || {},
      values: (result.data.values || []).map(point => ({
        datetime: point.datetime,
        open: Number(point.open),
        high: Number(point.high),
        low: Number(point.low),
        close: Number(point.close),
        volume: Number(point.volume || 0)
      }))
    };
    seriesCache.set(cacheKey, { at: Date.now(), value });
    return sendJson(res, 200, value);
  } catch (error) {
    return sendJson(res, error.code === 'RATE_LIMITED' ? 429 : 502, {
      error: error.code || 'PROVIDER_FAILED',
      message: error.message
    });
  }
}

async function serveStatic(pathname, res) {
  const requested = pathname === '/' ? '/index.html' : pathname;
  const safe = normalize(decodeURIComponent(requested)).replace(/^(\.\.[/\\])+/, '');
  const absolute = resolve(join(ROOT, safe));
  const relativeParts = safe.split(/[/\\]/).filter(Boolean);
  if (!absolute.startsWith(`${ROOT}/`) || relativeParts.some(part => part.startsWith('.'))) {
    return sendJson(res, 403, { error: 'FORBIDDEN' });
  }
  try {
    const info = await stat(absolute);
    if (!info.isFile()) throw new Error('Not a file');
    const body = await readFile(absolute);
    res.writeHead(200, {
      'Content-Type': MIME[extname(absolute)] || 'application/octet-stream',
      'Cache-Control': extname(absolute) === '.html' ? 'no-cache' : 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(body);
  } catch {
    sendJson(res, 404, { error: 'NOT_FOUND' });
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url, `http://${req.headers.host || `${HOST}:${PORT}`}`);
    if (reqUrl.pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        provider: PROVIDER,
        configured: Boolean(API_KEY),
        mode: API_KEY ? 'live' : 'preview',
        quoteCacheMinutes: QUOTE_TTL / 60_000,
        autoRefreshMinutes: 10,
        creditsUsedThisProcess,
        chinaProvider: CHINA_PROVIDER,
        chinaQuoteCacheSeconds: ASHARE_QUOTE_TTL / 1000
      });
    }
    if (reqUrl.pathname === '/api/quotes') return await handleQuotes(reqUrl, res);
    if (reqUrl.pathname === '/api/series') return await handleSeries(reqUrl, res);
    return await serveStatic(reqUrl.pathname, res);
  } catch (error) {
    return sendJson(res, 500, { error: 'INTERNAL_ERROR', message: error.message });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`MERIDIAN running at http://${HOST}:${PORT}`);
  console.log(API_KEY ? 'Twelve Data: configured' : 'Twelve Data: preview mode (TD_API_KEY missing)');
  void warmChinaSeriesCache();
  void warmUsEtfSeriesCache(UNIVERSES.risk);
});
