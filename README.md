> 📡 **free trading signals — daily picks** · [open →](https://194-242-56-10.sslip.io/m/gh)

# MERIDIAN · Global Capital Radar

A global financial-market dashboard for personal research. Instead of just listing winners and losers, it organizes market data into today’s read, market breadth, dispersion, supporting and conflicting evidence, and what to watch next.

> Data-integrity-first global market radar for personal research. Vanilla HTML/CSS/JavaScript with a dependency-free Node.js data proxy.

## Interface examples

### China core assets

![China core assets desktop view](docs/images/china-leaders-desktop.png)

### ETF details and 40-day curve

![QQQ detail curve](docs/images/qqq-detail.png)

### Mobile

<img src="docs/images/china-leaders-mobile.png" width="390" alt="China core assets mobile view">

## Product highlights

- Five research scopes: Regions, Risk, FX, Crypto, and China Leaders.
- Regional markets use tradable ETFs as transparent proxies; they are not presented as local index spot prices.
- China Leaders covers Kweichow Moutai, Tencent Holdings, CATL, BYD, Ping An Insurance, ICBC, Alibaba, and Meituan.
- Automatically calculates advance breadth, average change, strongest/weakest samples, and market dispersion.
- Card and table views; a detail drawer shows quote information and a 40-day historical curve.
- Built-in watchlist, command palette, keyboard shortcuts, and a responsive mobile layout.
- Server-side warm-up and deduplicated caching work with a 24-hour browser cache, so cached curves open quickly.
- API keys stay on the local server only and never enter the page source, request URLs, or localStorage.

## Data sources and boundaries

| Data | Primary source | Notes |
| --- | --- | --- |
| US ETF, FX, crypto quotes | Twelve Data | Requires `TD_API_KEY`; free tier has per-minute and daily limits |
| US ETF historical daily bars | Nasdaq official public historical endpoint | No key required; falls back to Twelve Data on failure |
| A/H-share China Leaders quotes | Eastmoney public quote endpoint | No key required; server-side cache for 60 seconds |
| A/H-share China Leaders daily bars | Tencent Finance, with Eastmoney as backup | No key required; warmed and cached on the server |

Public endpoints do not have a commercial SLA, and fields, frequency, and availability may change. This project is suitable for personal research and prototyping. Before any public commercial deployment, switch to a data service with clear licensing and stability commitments.

## Quick start

Requires Node.js 18 or later. No third-party dependencies need to be installed.

```bash
git clone https://github.com/ankhzw1876/meridian-market-radar.git
cd meridian-market-radar
cp .env.example .env
```

Add your Twelve Data key to `.env`:

```bash
TD_API_KEY=your_twelve_data_api_key
```

Start the local server:

```bash
npm start
```

Then open [http://127.0.0.1:4173](http://127.0.0.1:4173).

Without a key, the page still runs: China Leaders uses public quotes; other scopes explicitly show a visual preview and do not disguise sample values as live quotes.

## Free-tier controls

- The page refreshes only the current research scope at a time.
- Twelve Data quotes are cached server-side for 8 minutes.
- US ETF historical curves do not consume Twelve Data credits.
- Historical curve requests are automatically merged to avoid duplicate requests for the same symbol.
- China Leaders and Risk page curves are warmed when the service starts.
- Auto-refresh runs every 10 minutes and only while the page is visible.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `1`–`5` | Regions / Risk / FX / Crypto / China Leaders |
| `/` | Open command palette |
| `R` | Refresh current scope |
| `M` | Open data methodology |
| `Esc` | Close details or modal |

## Project structure

```text
.
├── index.html          # 页面结构与语义
├── styles.css          # 视觉系统与响应式布局
├── app.js              # 状态、分析、交互和图表
├── server.mjs          # 静态服务、API 代理与缓存
├── product-facts.md    # 数据源事实与产品边界
├── design-spec.md      # 设计与产品决策
└── docs/images         # README 展示截图
```

## Security and disclaimers

- `.env` is ignored by Git. Do not commit real API keys to the repository.
- A whitelist restricts the symbols the server can query, preventing the proxy from becoming an arbitrary forwarder.
- Page conclusions are rule-generated research summaries. They are not investment advice, trading signals, or return promises.
- The China Leaders set is a curated cross-industry sample, not index constituents or an investment portfolio.

For more on data sources, see [`product-facts.md`](product-facts.md). For design decisions, see [`design-spec.md`](design-spec.md).

---

### 📡 Follow

free trading signals — daily picks → https://194-242-56-10.sslip.io/m/gh
