export interface BuiltinExample {
  id: string;
  label: string;
  summary: string;
  yaml: string;
  zhYaml?: string;
}

const MULTI_DOMAIN_COMMERCE_YAML = `id: multi-domain-commerce
kicker: CAPABILITY HOUSE · PLATFORM ARCHITECTURE
title: Multi-Domain Commerce Platform
subtitle: Shared commerce core partitioned by responsibility and governance boundary
locale: en
theme: editorial-paper
roof:
  label: DESIGN GOAL
  goal: Reuse stable commerce capabilities while keeping country and channel differences governable
leftRail:
  id: channels-entry
  title: Entry Contexts
  subtitle: Where traffic arrives
  items:
    - Web & Mobile Storefront
    - Partner Checkout API
    - Point-of-Sale Terminal
    - Subscription Renewals
layers:
  - id: orchestration
    title: Experience & Policy Orchestration
    subtitle: Channel rules and market overrides without duplicating transactions
    modules:
      - id: channel-composer
        title: Channel Composer
        badge: EDGE
        items: [layout slots, localized copy, feature flags]
      - id: pricing-policy
        title: Pricing & Tax Policy
        items: [promotions, regional tax, currency rounding]
      - id: checkout-flow
        title: Checkout Flow
        items: [step ordering, payment methods, risk checks]
  - id: capabilities
    title: Core Commerce Capabilities
    subtitle: Reusable domain services shared across markets
    modules:
      - id: catalog
        title: Catalog
        items: [offers, bundles, availability]
      - id: inventory
        title: Inventory
        items: [reservations, safety stock, warehouses]
      - id: orders
        title: Orders
        accent: true
        items: [cart, state machine, fulfillment]
      - id: entitlements
        title: Entitlements
        items: [grants, expirations, refunds]
  - id: facts
    title: Domain Facts & Ledger
    subtitle: Single source of truth owned strictly per bounded domain
    modules:
      - id: item-master
        title: Item Master
        items: [SKU canonical IDs, variants, lifecycle]
      - id: stock-ledger
        title: Stock Ledger
        items: [append-only moves, lot audit, reconciliation]
      - id: order-events
        title: Order Event Log
        items: [immutable transitions, idempotency keys]
  - id: foundations
    title: Platform Foundations
    subtitle: Cross-cutting runtime infrastructure
    modules:
      - id: identity
        title: Identity & Tenant
        items: [market scope, auth claims, ACLs]
      - id: event-bus
        title: Event Bus & Outbox
        items: [transactional emit, replay, dead-letter]
      - id: observability
        title: Audit & Telemetry
        items: [traces, SLO alerts, reconciliation]
rightRail:
  id: governance
  title: Governance Bounds
  subtitle: Keeps local extensions safe
  items:
    - Versioned policy schemas
    - Strict tenant & market isolation
    - Contract tests per extension
    - No direct cross-domain writes
bottomBar:
  label: ARCHITECTURAL INVARIANT
  invariant: Local markets may configure presentation and eligibility policy, and they stop short of forking order state machines or writing another domain's ledger facts.
  note: New country capabilities enter at the orchestration layer first and promote to core only after two markets converge.
`;

const MULTI_DOMAIN_COMMERCE_ZH_YAML = `id: multi-domain-commerce
kicker: 能力屋全景 · 平台架构
title: 多域电商平台能力架构
subtitle: 按职责与治理边界切分可复用核心与本地差异
locale: zh-CN
theme: editorial-paper
roof:
  label: 设计目标
  goal: 复用稳定的核心交易能力，同时保持多国家与多渠道差异可控可治理
leftRail:
  id: channels-entry
  title: 入口上下文
  subtitle: 业务流量来源
  items:
    - Web 与移动端商城
    - 合作方结账接口
    - 线下门店 POS 终端
    - 订阅自动续费入口
layers:
  - id: orchestration
    title: 体验与策略编排层
    subtitle: 承载渠道与区域差异，不复制底层交易逻辑
    modules:
      - id: channel-composer
        title: 渠道页面编排
        badge: EDGE
        items: [展示槽位, 本地化文案, 灰度开关]
      - id: pricing-policy
        title: 定价与税费策略
        items: [促销规则, 区域税率, 币种舍入]
      - id: checkout-flow
        title: 结账流程编排
        items: [步骤顺序, 支付方式, 风控校验]
  - id: capabilities
    title: 核心交易能力层
    subtitle: 跨国家复用的领域服务
    modules:
      - id: catalog
        title: 商品目录
        items: [售卖单元, 组合商品, 可售状态]
      - id: inventory
        title: 库存服务
        items: [库存预占, 安全库存, 仓网分配]
      - id: orders
        title: 订单服务
        accent: true
        items: [购物车, 状态机, 履约协同]
      - id: entitlements
        title: 权益与履约
        items: [权益发放, 有效期, 退款回收]
  - id: facts
    title: 领域事实与账本层
    subtitle: 严格归属单一领域的权威事实来源
    modules:
      - id: item-master
        title: 商品主数据
        items: [标准 SKU 编码, 规格版本, 生命周期]
      - id: stock-ledger
        title: 库存流水账本
        items: [追加式变动, 批次审计, 对账]
      - id: order-events
        title: 订单事件日志
        items: [不可变流转, 幂等键]
  - id: foundations
    title: 平台基础设施层
    subtitle: 跨领域共享的运行时底座
    modules:
      - id: identity
        title: 身份与租户上下文
        items: [市场隔离, 鉴权声明, 权限控制]
      - id: event-bus
        title: 事件总线与发件箱
        items: [事务投递, 回放, 死信队列]
      - id: observability
        title: 审计与可观测性
        items: [链路追踪, 指标告警, 对账校验]
rightRail:
  id: governance
  title: 治理与约束
  subtitle: 守住本地扩展边界
  items:
    - 策略 Schema 版本化
    - 严格的租户与市场隔离
    - 扩展点契约回归测试
    - 禁止跨领域直写账本
bottomBar:
  label: 架构边界与不变量
  invariant: 各市场可以配置展示形式与准入策略，但绝不允许分叉订单状态机，也不能越权写入其他领域的事实账本。
  note: 区域新能力先落在编排层验证，只有两个以上市场收敛后才下沉为核心能力。
`;

const AI_GATEWAY_YAML = `id: ai-gateway
kicker: CAPABILITY HOUSE · AGENT INFRASTRUCTURE
title: AI Gateway & Quota Router
subtitle: Policy-first turn routing separated from native provider transport
locale: en
theme: blueprint-slate
roof:
  label: DESIGN GOAL
  goal: Route agent and user turns across model providers while keeping spend, safety, and fallback governable
leftRail:
  id: callers
  title: Caller Surfaces
  subtitle: Incoming turn traffic
  items:
    - Interactive Coding Agents
    - Automated Eval Runners
    - CI Review Workers
    - Interactive Chat Clients
layers:
  - id: routing-policy
    title: Routing & Decision Policy
    subtitle: Pure selection layer for source priority and task profiles
    modules:
      - id: source-priority
        title: Source Priority
        items: [subscription tier, free pool, explicit paid opt-in]
      - id: task-profile
        title: Task Profile Matcher
        accent: true
        items: [coding vs hard-coding, first-match rules, reasoning budget]
      - id: fallback-chain
        title: Forward-Only Fallback
        items: [cooldown skip, capability check, no downgrade loop]
  - id: guardrails
    title: Guardrails & Quota Control
    subtitle: Hard operational limits enforced before dispatch
    modules:
      - id: spend-caps
        title: Spend & Token Caps
        items: [per-turn ceiling, daily budget, manual emergency lock]
      - id: rate-gates
        title: Cooldown & Concurrency
        items: [429 backoff window, slot limit, burst guard]
      - id: policy-filters
        title: Safety & Redaction
        items: [secret scrubbing, host allowlist, audit tags]
  - id: adaptation
    title: Provider Adaptation
    subtitle: Native runtime handles transport without altering policy
    modules:
      - id: catalog-check
        title: Model Catalog Guard
        items: [native validation, capability flags, context window]
      - id: transport
        title: Transport & Retry
        items: [stream framing, adapter retry, context compaction]
      - id: credentials
        title: Credential Isolation
        items: [scoped tokens, host proxy swap, zero prompt leak]
  - id: ledger
    title: Telemetry & Decision Ledger
    subtitle: Auditable evidence for every turn
    modules:
      - id: decision-trace
        title: Per-Turn Decision Identity
        items: [chosen source, reason code, fallback path]
      - id: usage-ledger
        title: Token & Cost Ledger
        items: [actual spend, cache hits, quota snapshot]
      - id: health-probes
        title: Provider Health
        items: [latency p95, error burst, recovery probe]
rightRail:
  id: invariants-rail
  title: Operational Bounds
  subtitle: Non-negotiable guardrails
  items:
    - Paid sources require explicit opt-in
    - Emergency pools never auto-route
    - Router never mutates provider payloads
    - Every fallback leaves a reason code
bottomBar:
  label: ARCHITECTURAL INVARIANT
  invariant: The router decides source, model, and reasoning effort per turn; native transport owns retries and context compaction without overriding routing policy.
`;

const AI_GATEWAY_ZH_YAML = `id: ai-gateway
kicker: 能力屋全景 · 智能体基础设施
title: AI 网关与配额路由系统
subtitle: 纯策略路由层与底层传输适配器解耦
locale: zh-CN
theme: blueprint-slate
roof:
  label: 设计目标
  goal: 在多模型与多配额来源间调度回合请求，同时保持成本、安全与降级路径可控可审计
leftRail:
  id: callers
  title: 调用方入口
  subtitle: 触发路由的请求源
  items:
    - 交互式编程智能体
    - 离线评测流水线
    - CI 自动评审任务
    - 实时对话客户端
layers:
  - id: routing-policy
    title: 路由与决策策略层
    subtitle: 只决定来源优先级与任务画像匹配
    modules:
      - id: source-priority
        title: 来源优先级策略
        items: [订阅额度, 免费池, 显式付费授权]
      - id: task-profile
        title: 任务画像匹配
        accent: true
        items: [常规与高难任务, 首匹配关键词, 推理预算]
      - id: fallback-chain
        title: 单向降级链
        items: [冷却跳过, 能力校验, 禁止回环重试]
  - id: guardrails
    title: 护栏与配额控制层
    subtitle: 派发前必须满足的硬性边界
    modules:
      - id: spend-caps
        title: 费用与 Token 上限
        items: [单回合封顶, 日预算, 应急池手动锁]
      - id: rate-gates
        title: 冷却与并发控制
        items: [429 退避窗口, 并发槽位, 突发限流]
      - id: policy-filters
        title: 安全与脱敏规则
        items: [密钥擦除, 域名白名单, 审计标签]
  - id: adaptation
    title: 模型供应适配层
    subtitle: 原生运行时负责传输但不越权改写路由
    modules:
      - id: catalog-check
        title: 原生模型目录校验
        items: [可用性校验, 能力标记, 上下文窗口]
      - id: transport
        title: 传输与重试适配
        items: [流式帧解析, 传输重试, 上下文压缩]
      - id: credentials
        title: 凭据隔离层
        items: [最小权限令牌, 代理交换, 零泄露]
  - id: ledger
    title: 可观测与决策账本层
    subtitle: 为每次请求留下可核验轨迹
    modules:
      - id: decision-trace
        title: 单回合决策身份
        items: [选中来源, 决策原因码, 降级轨迹]
      - id: usage-ledger
        title: 消耗与成本账本
        items: [真实开销, 缓存命中, 配额快照]
      - id: health-probes
        title: 供应商健康探测
        items: [P95 延迟, 错误突增, 恢复探针]
rightRail:
  id: invariants-rail
  title: 运行约束
  subtitle: 不可越过的工程红线
  items:
    - 付费池必须显式开启
    - 应急池永不自动切换
    - 路由层不篡改消息载荷
    - 每次降级必留原因码
bottomBar:
  label: 架构边界与不变量
  invariant: 路由层只负责每回合选择供应源、模型与推理强度；底层适配器负责重试与上下文压缩，但绝不越权改写路由策略。
`;

const COMMENT_101_YAML = `id: comment-101
kicker: PRODUCT DESIGN · CAPABILITY MAP
title: Comment 101 Product Architecture
subtitle: Modular comment capabilities bounded by moderation cost and trust
locale: en
theme: warm-stone
roof:
  label: PRODUCT GOAL
  goal: Help users express views and discover reusable answers without overwhelming moderation or creator load
leftRail:
  id: entry-surfaces
  title: Entry Surfaces
  subtitle: Article & topic contexts
  items:
    - Long-form essay threads
    - Q&A help panels
    - Media review notes
    - Product changelog replies
layers:
  - id: expression
    title: Expression & Co-Creation
    subtitle: Low-friction contribution and author dialogue
    modules:
      - id: submission
        title: Expression & Submission
        items: [text & media, structured questions, corrections]
      - id: conversation
        title: Conversation & Co-Creation
        accent: true
        items: [nested replies, votes, author cite & pin]
  - id: discovery
    title: Discovery & Decision Support
    subtitle: Turning raw threads into scannable answers
    modules:
      - id: ranking
        title: Ranking & Views
        items: [newest, helpful votes, Q&A resolved first]
      - id: synthesis
        title: Filtering & Summaries
        items: [topic tags, author highlights, thread collapse]
  - id: retention
    title: Contribution & Return
    subtitle: Closing the loop for contributors and readers
    modules:
      - id: recognition
        title: Recognition & Tasks
        items: [helpful badges, accepted answers, contributor level]
      - id: subscriptions
        title: Saved Items & Follow
        items: [bookmark answer, thread alerts, digest]
rightRail:
  id: trust-governance
  title: Trust & Governance
  subtitle: Applied across every layer
  items:
    - Visibility & appeal states
    - Anti-abuse & spam defense
    - Incentive disclosure rules
    - Author & reader permissions
bottomBar:
  label: ARCHITECTURAL INVARIANT
  invariant: Let each business surface select only the comment capabilities it needs while feeding resolution rate, creator workload, and community trust back into policy.
`;

const SEO_GEO_LOOP_YAML = `id: seo-geo-loop
kicker: SEARCH ENGINEERING · EVIDENCE LOOP
title: SEO to GEO Evidence Loop
subtitle: Observable search growth governed by human editorial review
locale: en
theme: high-contrast
roof:
  label: DESIGN GOAL
  goal: Turn search impressions and AI citations into verifiable site improvements without chasing vanity traffic
leftRail:
  id: external-signals
  title: Observed Signals
  subtitle: Grounded telemetry sources
  items:
    - Search Console query tables
    - Crawl & index status logs
    - AI engine citation snapshots
    - Zero-result site searches
layers:
  - id: collection
    title: Signal Collection & Normalization
    subtitle: Capture query and index observations locally
    modules:
      - id: gsc-ingest
        title: Search Signal Ingest
        items: [impressions, CTR deltas, locale split]
      - id: content-inventory
        title: Content Inventory
        items: [canonical URLs, primaryQuery, tag map]
  - id: triage
    title: Gap & Cannibalization Triage
    subtitle: Diagnose reader needs before touching prose
    modules:
      - id: intent-match
        title: Intent Mapping
        accent: true
        items: [unanswered queries, thin sections, locale mismatch]
      - id: overlap-audit
        title: Cannibalization Check
        items: [duplicate targets, internal link gaps, seoTitle budget]
  - id: editorial
    title: Editorial Judgment & Bilingual Parity
    subtitle: Human-owned improvements with strict evidence rules
    modules:
      - id: prose-revision
        title: Evidence-Backed Revision
        items: [answer real need, verify facts, reject fluff]
      - id: bilingual-sync
        title: Bilingual Sync
        items: [zh/en structural parity, Xindaya review, localized queries]
  - id: verification
    title: Static Build & Quality Gates
    subtitle: Automated release gates before deploy
    modules:
      - id: static-gates
        title: Content & Link Audits
        items: [schema check, 60-col title gate, dead-link scan]
      - id: post-deploy
        title: Live Origin Verify
        items: [headers, cache rules, browser smoke]
rightRail:
  id: editorial-bounds
  title: Editorial Guardrails
  subtitle: Explicit automation limits
  items:
    - Scripts never auto-publish
    - Zero invented search volume
    - Search titles <= 60 columns
    - Reject off-expertise trends
bottomBar:
  label: ARCHITECTURAL INVARIANT
  invariant: Signal reports inform human editorial decisions as diagnostic evidence; automation never generates unreviewed prose or flips draft status to publish.
`;

const INCENTIVE_LEDGER_YAML = `id: incentive-ledger
kicker: ECONOMIC SYSTEM · AUDITABLE SETTLEMENT
title: Contributor Incentive Ledger
subtitle: Double-entry reward accounting isolated from payout execution
locale: en
theme: dark-studio
roof:
  label: DESIGN GOAL
  goal: Reward measurable contributions fairly while keeping accrual rules, fraud holds, and clawbacks auditable
leftRail:
  id: event-inputs
  title: Qualifying Events
  subtitle: Signed contribution proofs
  items:
    - Accepted solution answers
    - Verified peer code reviews
    - Reproducible bug reports
    - Cited technical references
layers:
  - id: attribution
    title: Eligibility & Attribution
    subtitle: Validate event authenticity before calculating rewards
    modules:
      - id: provenance
        title: Event Provenance
        items: [signed actor ID, source hash, deduplication]
      - id: quality-score
        title: Quality & Conflict Check
        items: [self-vote filter, ring detection, decay weight]
  - id: rules
    title: Reward Policy & Budget Engine
    subtitle: Deterministic accrual rules bounded by period caps
    modules:
      - id: budget-pool
        title: Pool & Cap Control
        items: [epoch budget, per-user cap, reserve ratio]
      - id: vesting
        title: Holdback & Vesting
        accent: true
        items: [challenge window, staged unlock, dispute freeze]
  - id: double-entry
    title: Immutable Double-Entry Ledger
    subtitle: Append-only accounting source of truth
    modules:
      - id: accruals
        title: Accrual Postings
        items: [pending credit, policy version ref, idempotent key]
      - id: reversals
        title: Clawbacks & Adjustments
        items: [compensating entry, reason code, lineage link]
      - id: balances
        title: Balance Snapshots
        items: [available, held, settled totals]
  - id: payout
    title: Settlement & Compliance
    subtitle: External disbursement gated by ledger invariants
    modules:
      - id: payout-batch
        title: Payout Batches
        items: [clearing batch, bank/rail adapter, receipt lock]
      - id: compliance
        title: Tax & Dispute Review
        items: [KYC threshold, audit export, appeal trail]
rightRail:
  id: risk-controls
  title: Accounting Bounds
  subtitle: Fraud & audit invariants
  items:
    - Idempotent event posting
    - Closed epochs are read-only
    - No silent balance edits
    - Clawbacks post reverse entries
bottomBar:
  label: ARCHITECTURAL INVARIANT
  invariant: Every spendable balance equals the exact sum of immutable ledger entries; policy changes apply forward-only to new accruals and never rewrite settled history.
`;

export const BROKEN_AI_SVG_SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540" role="img" aria-labelledby="broken-title">
  <title id="broken-title">Broken AI-Generated Architecture SVG Sample</title>
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600&amp;display=swap');
      .node-name { fill: #2d3142; font-size: 13px; font-weight: 600; text-anchor: middle; }
      .sub-muted { fill: #b0b7c3; font-size: 9px; font-family: sans-serif; }
    </style>
  </defs>
  <rect x="0" y="0" width="960" height="540" fill="#f5f5f5"/>

  <text x="44" y="48" fill="#1f2430" font-size="22" font-weight="700" font-family="sans-serif">Comment System Architecture (Unlinted AI Output)</text>
  <rect x="44" y="72" width="872" height="58" rx="6" fill="#bf4520" fill-opacity="0.08" stroke="#bf4520" stroke-width="1"/>
  <text x="480" y="106" fill="#2d3142" font-size="14" font-weight="600" text-anchor="middle" font-family="sans-serif">System Architecture</text>

  <rect x="44" y="180" width="204" height="150" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <rect x="58" y="196" width="28" height="20" rx="3" fill="#e2e8f0"/>
  <text x="72" y="210" fill="#334155" font-size="10" font-weight="600" text-anchor="middle" font-family="monospace">01</text>
  <text x="98" y="211" fill="#1f2430" font-size="13" font-weight="600" font-family="sans-serif">Expression and submission</text>
  <text x="58" y="254" class="sub-muted">Text / media / low-contrast caption</text>

  <rect x="264" y="180" width="204" height="150" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <rect x="278" y="196" width="28" height="20" rx="3" fill="#e2e8f0"/>
  <text x="292" y="210" fill="#334155" font-size="10" font-weight="600" text-anchor="middle" font-family="monospace">02</text>
  <text x="318" y="211" fill="#1f2430" font-size="13" font-weight="600" font-family="sans-serif">Conversation &amp; co-creation</text>
  <text x="276" y="260" fill="#475569" font-size="12" font-family="sans-serif">同步→校验—归档与恢复「全链路」</text>

  <rect x="445" y="194" width="204" height="150" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <text x="547" y="226" class="node-name-name">Discovery &amp; Ranking</text>
  <path d="M 649 268 L 682 268" stroke="#475569" stroke-width="1.5" marker-end="url(#missing-arrow)"/>

  <rect x="688" y="180" width="212" height="150" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <text x="704" y="218" fill="#1f2430" font-size="13" font-weight="600" font-family="sans-serif">
    <tspan x="704">Governance &amp; Trust</tspan>
    <tspan x="704" dy="8">Anti-abuse &amp; Appeals</tspan>
  </text>

  <rect x="44" y="400" width="872" height="72" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <text x="64" y="440" fill="#475569" font-size="10" font-family="sans-serif">9px/10px poster labels shrink to ~3.5px on a 375px phone screen without mobile reflow.</text>
</svg>
`;

export const BUILTIN_EXAMPLES: readonly BuiltinExample[] = [
  {
    id: 'multi-domain-commerce',
    label: 'Multi-Domain Commerce',
    summary: '4 layers · bilingual EN/ZH parity · editorial-paper',
    yaml: MULTI_DOMAIN_COMMERCE_YAML,
    zhYaml: MULTI_DOMAIN_COMMERCE_ZH_YAML,
  },
  {
    id: 'ai-gateway',
    label: 'AI Gateway & Quota Router',
    summary: '4 layers · bilingual EN/ZH parity · blueprint-slate',
    yaml: AI_GATEWAY_YAML,
    zhYaml: AI_GATEWAY_ZH_YAML,
  },
  {
    id: 'comment-101',
    label: 'Comment 101 System',
    summary: '3 layers · modular governance · warm-stone',
    yaml: COMMENT_101_YAML,
  },
  {
    id: 'seo-geo-loop',
    label: 'SEO → GEO Evidence Loop',
    summary: '4 layers · editorial evidence · high-contrast',
    yaml: SEO_GEO_LOOP_YAML,
  },
  {
    id: 'incentive-ledger',
    label: 'Contributor Incentive Ledger',
    summary: '4 layers · double-entry audit · dark-studio',
    yaml: INCENTIVE_LEDGER_YAML,
  },
];

export function getBuiltinExample(id: string): BuiltinExample | undefined {
  return BUILTIN_EXAMPLES.find((ex) => ex.id === id);
}
