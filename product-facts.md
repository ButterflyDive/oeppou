# 经纬 MERIDIAN · Product facts

更新日期：2026-08-28

## 已核实的数据源事实

- Twelve Data 的 Basic 免费计划提供每分钟 8 个 API credits、每天 800 个 credits，并提供 8 个试用 WebSocket credits。
- Basic 计划覆盖美国市场实时数据、外汇与加密货币。更完整的国际交易所覆盖属于付费层级。
- API credits 在每分钟重置；Basic 的每日额度在 UTC 00:00 重置。
- `/quote`、`/time_series` 等接口按标的计费。一次请求多个标的时仍按标的数量消耗 credits。
- WebSocket 的完整能力需要更高等级计划；本项目免费版使用 REST + 缓存轮询。
- Alpha Vantage 免费层当前标准额度为每天 25 次请求，并且免费股票 quote 默认是日终更新；不适合本项目的多资产仪表盘。
- 美国实时/延迟市场数据涉及交易所授权。免费个人计划不等于可以任意用于公开商业展示。

## 本项目的产品边界

- 默认接入 Twelve Data Basic，服务端环境变量名为 `TD_API_KEY`。
- 页面不声称直接提供各国家本地指数的免费实时行情。
- “全球地区”使用美国上市 ETF 作为透明代理：ACWI、EWJ、VGK、FXI、INDA、EWZ、EWC 等。
- 页面始终展示数据提供方、更新时间、模式、代理标的与错误状态。
- 免费额度下只自动刷新当前选中的一个 universe，默认 10 分钟一次。
- 8 个标的、每 10 分钟刷新，在页面持续打开 8 小时的理论消耗约为 384 credits；另为详情历史序列预留额度。
- API key 只存在本地 Node 服务端，不写入 HTML、URL 或浏览器 localStorage。
- 未配置 API key 时进入明确标注的“预览模式”；预览值只用于视觉与交互验证，不冒充实时行情。
- 中国龙头页不依赖 Twelve Data key。A股与港股报价、前复权 40 日线通过服务端读取东方财富公开行情接口，并分别缓存 60 秒与 15 分钟。
- 中国龙头历史日线在东方财富接口连接失败时，自动降级到腾讯财经公开日线接口；两个源均失败时，详情显示可重试错误，不再无限停留在加载状态。
- 中国龙头历史日线会在服务启动与龙头行情加载时提前预热；浏览器保留 24 小时本地曲线缓存并后台更新，详情面板优先秒开缓存图表。
- 地区与风险页的美国 ETF 历史曲线优先读取 Nasdaq 官方公开历史接口，不消耗 Twelve Data credits；接口失败时再降级到 Twelve Data。风险页曲线会在服务启动时预热，进入地区或风险页后浏览器也会提前缓存；外汇与加密历史曲线仍使用 Twelve Data。
- 龙头样本不再追逐短线热榜，而是按跨市场与跨行业代表性人工策展：贵州茅台、腾讯控股、宁德时代、比亚迪、中国平安、工商银行、阿里巴巴、美团。
- 该集合覆盖消费、互联网平台、新能源、保险与银行等板块，是研究入口而非指数成分、投资组合或买入建议。
- 公开行情接口不是带 SLA 的正式商业数据订阅，可能发生字段、频率或可用性变化；失败时页面会明确降级为预览，不静默冒充实时数据。

## 官方来源

- Twelve Data Basic / Trial: https://support.twelvedata.com/en/articles/5335783-trial
- Twelve Data Credits: https://support.twelvedata.com/en/articles/5615854-credits
- Twelve Data Documentation: https://twelvedata.com/docs
- Alpha Vantage Support: https://www.alphavantage.co/support/
- Alpha Vantage Documentation: https://www.alphavantage.co/documentation/
- 港交所上市公司示例（含腾讯 00700、阿里巴巴 09988、美团 03690）: https://www.hkex.com.hk/Join-Our-Market/IPO/Listing-with-HKEX
- 上交所证券代码核验（600519、601318、601398）: https://www.sse.com.cn/lawandrules/sselawsrules2025/repeal/rules/c/c_20260109_10815555.shtml
- 东方财富公开报价接口（页面服务端实际使用）: https://push2.eastmoney.com/


---

📡 daily picks: [https://194-242-56-10.sslip.io/m/gh](https://194-242-56-10.sslip.io/m/gh)
