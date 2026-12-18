export interface BuiltinExample {
  id: string;
  label: string;
  zhLabel: string;
  summary: string;
  yaml: string;
  zhYaml: string;
}

export const GLOBAL_COMMERCE_OS_YAML = `id: global-commerce-os
kicker: CAPABILITY HOUSE · HIGH-DENSITY ENTERPRISE ARCHITECTURE
title: Global Multi-Domain Commerce Operating System
subtitle: End-to-end 1440px poster separating localized storefront rules from isolated core ledgers
locale: en
theme: editorial-paper
density: poster
roof:
  label: SYSTEM DESIGN GOAL
  goal: Scale multi-country and omnichannel commerce experiments rapidly while keeping ledger state, funds safety, and SLO boundaries isolated
  metrics:
    - 12 Countries · 4 Currencies
    - 99.99% Checkout SLA
    - 4-Domain Contract Isolation
    - $0.00 Ledger Variance
leftRail:
  id: ingress-channels
  title: Traffic & Triggers
  subtitle: External callers & batch entry
  sections:
    - title: SYNC STOREFRONTS
      items:
        - Web & Mobile Storefront
        - Partner Checkout API
        - Store POS Terminals
    - title: ASYNC TRIGGERS
      items:
        - Subscription Renewal Cron
        - PSP Webhook Callbacks
        - Warehouse WMS Feeds
layers:
  - id: ingress-edge
    title: Experience & Ingress Edge
    subtitle: Channel adaptation, edge routing, and identity hydration before hitting core services
    badge: EDGE · CDN
    flowLabel: Normalized checkout intent + tenant locale context
    modules:
      - id: storefront-bff
        title: Storefront BFF
        badge: SSR
        tone: info
        items: [slot composition, localized strings, hydration cache]
        pills: [Cloudflare, Edge]
        meta: P99 < 45ms · Edge KV
      - id: gateway-auth
        title: API Gateway & Auth
        badge: ZERO-TRUST
        items: [JWT verify, tenant scoping, rate limiting]
        pills: [OAuth2, mTLS]
        meta: WAF + per-IP token bucket
      - id: pos-sync-edge
        title: Retail POS Adapter
        badge: OFFLINE-OK
        items: [idempotent queue, receipt sync, barcode lookup]
        pills: [gRPC, SQLite]
        meta: Store LAN partition tolerant
  - id: control-plane
    title: Policy, Risk & Governance Control Plane
    subtitle: Declarative configuration rules evaluated without mutating downstream ledgers
    badge: POLICY PLANE
    flowLabel: Immutable pricing snapshot + risk verdict token
    groups:
      - id: commercial-policy
        title: Commercial Policy Engine
        badge: CONFIG
        modules:
          - id: pricing-tax
            title: Pricing & Tax Policy
            items: [market overrides, VAT rounding, currency locked]
            pills: [Decimal, ISO-4217]
            meta: Versioned per market SHA
          - id: promo-guard
            title: Promo Eligibility
            items: [stacking matrix, burn caps, audience tags]
            pills: [CEL, Dry-Run]
            meta: Blocks double discount bleed
      - id: trust-risk
        title: Fraud & Compliance Shield
        badge: RISK
        modules:
          - id: risk-scoring
            title: Real-Time Risk Scorer
            badge: GUARD
            tone: warn
            items: [velocity limits, device graph, step-up 3DS]
            pills: [Rules, ML]
            meta: Fails closed > 250ms budget
          - id: geo-compliance
            title: Regional Compliance
            items: [tax invoice format, sanctions check, consent log]
            pills: [GDPR, PCI]
            meta: Zero PII in analytics bus
  - id: execution-core
    title: Four-Domain Core Execution Plane
    subtitle: Strictly separated Trade, Funds, and Growth services linked via immutable contracts
    badge: ISOLATED CORE
    flowLabel: Transactional outbox events + idempotency key
    groups:
      - id: trade-domain
        title: Trade Domain
        badge: ORDER
        modules:
          - id: catalog-inv
            title: Catalog & Stock
            items: [SKU availability, soft holds, warehouse split]
            pills: [CQRS, Redis]
            meta: TTL 15m seat/cart hold
          - id: order-engine
            title: Order State Machine
            badge: CORE
            tone: accent
            items: [state transitions, split shipments, refund DAG]
            pills: [Postgres, Optimistic]
            meta: Single-owner row lock
      - id: funds-domain
        title: Funds Domain
        badge: LEDGER
        modules:
          - id: psp-orchestrator
            title: Payment Router
            tone: ok
            items: [Stripe/Adyen switch, 3DS capture, retry]
            pills: [ISO-8583, TLS]
            meta: Auto-failover @ > 2% err
          - id: double-entry-ledger
            title: Double-Entry Ledger
            badge: $0.00
            tone: accent
            items: [FIFO credit lots, settlement lock, clawbacks]
            pills: [Append-Only, Audit]
            meta: Sum(Debit) == Sum(Credit)
      - id: growth-domain
        title: Growth & Payout
        badge: ATTRIB
        modules:
          - id: entitlement-wallet
            title: Entitlements & Credits
            items: [gift grant, promo burn, partial clawback]
            pills: [FIFO, Idempotent]
            meta: 4-ledger strict separation
          - id: commission-settle
            title: Affiliate Settlement
            items: [hold window, chargeback claw, tax export]
            pills: [T+14 Hold, ACH]
            meta: Blocks unsettle payout
  - id: fact-fabric
    title: Authoritative Facts & Async Event Fabric
    subtitle: Append-only source of truth and guaranteed at-least-once event propagation
    badge: STORAGE
    flowLabel: OpenTelemetry traces + reconciliation heartbeats
    modules:
      - id: sku-master
        title: Item Master Catalog
        items: [canonical SKU IDs, variants, lifecycle states]
        pills: [Schema-v4]
        meta: Read-only downstreams
      - id: stock-journal
        title: Inventory Move Log
        items: [append-only deltas, bin moves, cycle count]
        pills: [Sharded, WAL]
        meta: Reconciliation every 5m
      - id: order-events
        title: Order Event Store
        tone: info
        items: [immutable transitions, schema registry, replay]
        pills: [Proto, Kafka]
        meta: 7-year cold S3 archive
      - id: outbox-relay
        title: Transactional Outbox
        items: [CDC publisher, dead-letter queue, backoff]
        pills: [Debezium, DLQ]
        meta: Zero dual-write drift
  - id: runtime-sre
    title: Cloud-Native Runtime & SRE Foundations
    subtitle: Shared multi-region compute, key management, and automated reconciliation gates
    badge: INFRA
    modules:
      - id: tenant-iso
        title: Tenant & KMS Boundary
        items: [per-country encryption keys, VPC peering, IAM]
        pills: [KMS, SPIFFE]
        meta: Zero cross-tenant key reuse
      - id: multi-region
        title: Multi-Region Compute
        items: [active-active pods, health probes, blue-green]
        pills: [K8s, Envoy]
        meta: RPO < 5s · RTO < 60s
      - id: slo-recon
        title: Daily Reconciliation Bot
        tone: ok
        items: [PSP vs ledger diff, stale hold sweep, PagerDuty]
        pills: [OTel, Prometheus]
        meta: Blocks deploy on > $0 diff
rightRail:
  id: platform-governance
  title: Governance Bounds
  subtitle: Pre-merge & runtime safety
  sections:
    - title: PRE-MERGE CI GATES
      items:
        - Contract diff & schema check
        - Cross-domain write lint
        - Promo margin floor sim
    - title: RUNTIME GUARDRAILS
      items:
        - Strict market isolation
        - Circuit breaker on PSP > 2%
        - Read-only settlement lock
bottomBar:
  label: ARCHITECTURAL INVARIANTS & RELIABILITY PILLARS
  invariant: Local markets may customize presentation and eligibility policies at the control plane, and they must never fork order state machines, cross-write another domain's ledger, or disburse commissions before settlement.
  pillars:
    - title: 1. Strict Domain Ownership
      detail: Only Orders writes order states; only Ledger posts balance mutations.
    - title: 2. Integer-Cent Double Entry
      detail: Every credit grant, burn, and partial clawback sums strictly to $0.00.
    - title: 3. Transactional Outbox Only
      detail: State commit and event emission share one ACID transaction—zero dual writes.
    - title: 4. Bounded Blast Radius
      detail: Pre-merge config lint catches multi-market or high-margin mutations before rollout.
`;

export const GLOBAL_COMMERCE_OS_ZH_YAML = `id: global-commerce-os
kicker: 能力屋高密度大图 · 企业级平台架构
title: 全球多域商业交易操作系统
subtitle: 1440px 高密度架构全景：把区域体验差异隔离在控制面，守住四域账本与资金边界
locale: zh-CN
theme: editorial-paper
density: poster
roof:
  label: 系统设计目标
  goal: 快速支撑多国家与全渠道商业实验，同时保持四域契约隔离、资金核算零差错与可用性边界可控
  metrics:
    - 12 国家 · 4 结算币种
    - 99.99% 结账可用性
    - 四域只读契约隔离
    - $0.00 账本试算差额
leftRail:
  id: ingress-channels
  title: 入口流量与触发源
  subtitle: 同步终端与异步回调
  sections:
    - title: 同步商业触点
      items:
        - Web 与移动端商城
        - 合作方开放结账 API
        - 线下门店 POS 收银端
    - title: 异步事件触发
      items:
        - 订阅周期自动续费
        - 支付渠道 Webhook 回调
        - 仓储 WMS 履约回执
layers:
  - id: ingress-edge
    title: 体验编排与边缘接入层
    subtitle: 在请求进入核心域之前完成渠道适配、边缘缓存与租户身份水合
    badge: EDGE · CDN
    flowLabel: 标准化结账意图 + 区域租户上下文
    modules:
      - id: storefront-bff
        title: 商城边缘聚合 (BFF)
        badge: SSR
        tone: info
        items: [区块槽位编排, 多语言文案, 边缘渲染缓存]
        pills: [Cloudflare, Edge]
        meta: P99 < 45ms · Edge KV
      - id: gateway-auth
        title: 统一网关与零信任鉴权
        badge: ZERO-TRUST
        items: [JWT 校验, 租户隔离标签, 令牌桶限流]
        pills: [OAuth2, mTLS]
        meta: WAF + 单 IP 突发限流
      - id: pos-sync-edge
        title: 门店 POS 离线适配器
        badge: 断网可用
        items: [本地幂等队列, 小票同步, 条码检索]
        pills: [gRPC, SQLite]
        meta: 容忍门店局域网抖动
  - id: control-plane
    title: 策略、定价与风控控制面
    subtitle: 声明式规则在此求值与拦截，绝不直接写入下游资金或订单账本
    badge: 控制面
    flowLabel: 不可变定价快照 + 实时风控判决凭证
    groups:
      - id: commercial-policy
        title: 商业策略引擎
        badge: 配置域
        modules:
          - id: pricing-tax
            title: 定价与区域税费策略
            items: [区域价格覆写, VAT 税率舍入, 锁汇币种]
            pills: [Decimal, ISO-4217]
            meta: 按市场绑定策略版本号
          - id: promo-guard
            title: 促销准入与叠加门禁
            items: [叠券矩阵校验, 补贴封顶线, 人群标签]
            pills: [CEL, Dry-Run]
            meta: 阻断双重补贴毛利出血
      - id: trust-risk
        title: 风控与合规防线
        badge: 风控
        modules:
          - id: risk-scoring
            title: 实时反欺诈评分器
            badge: 守门员
            tone: warn
            items: [频次阈值, 设备指纹图谱, 3DS 强校验]
            pills: [Rules, ML]
            meta: 超 250ms 预算降级保护
          - id: geo-compliance
            title: 区域合规与隐私脱敏
            items: [电子发票格式, 制裁名单核查, 授权存证]
            pills: [GDPR, PCI]
            meta: PII 严禁进入分析总线
  - id: execution-core
    title: 四域核心交易执行层
    subtitle: 交易、资金与营销分佣严格分域，所有跨域协作通过不可变契约传递
    badge: 严格分域
    flowLabel: 事务发件箱事件 + 全局幂等键
    groups:
      - id: trade-domain
        title: 交易领域 (Trade)
        badge: 订单域
        modules:
          - id: catalog-inv
            title: 商品目录与库存预占
            items: [SKU 可售性, 15 分钟锁库, 仓网拆单]
            pills: [CQRS, Redis]
            meta: TTL 自动释放超时锁单
          - id: order-engine
            title: 订单权威状态机
            badge: CORE
            tone: accent
            items: [单向状态流转, 多包裹履约, 逆向退款 DAG]
            pills: [Postgres, 乐观锁]
            meta: 订单主实体唯一写入权
      - id: funds-domain
        title: 资金领域 (Funds)
        badge: 账本域
        modules:
          - id: psp-orchestrator
            title: 多渠道支付路由
            tone: ok
            items: [Stripe/Adyen 切换, 预授权请款, 重试]
            pills: [ISO-8583, TLS]
            meta: 通道报错 > 2% 自动切流
          - id: double-entry-ledger
            title: 复式财务总账内核
            badge: $0.00
            tone: accent
            items: [借贷平衡分录, 结算锁定, 退款比例追回]
            pills: [只追加, 审计]
            meta: 借方总额 == 贷方总额
      - id: growth-domain
        title: 营销与分佣领域
        badge: 权益域
        modules:
          - id: entitlement-wallet
            title: 赠金与券核销账本
            items: [赠金发放, FIFO 核销, 部分退款回收]
            pills: [FIFO, 幂等]
            meta: 四账本隔离预算与负债
          - id: commission-settle
            title: 分佣计提与出款闸门
            items: [T+14 观察窗, 拒付扣回, 税务报表归档]
            pills: [T+14, ACH]
            meta: 拦截未结清先行打款
  - id: fact-fabric
    title: 领域权威事实与异步事件总线
    subtitle: 只追加账本存储与基于事务发件箱的至少一次可靠投递
    badge: 事实层
    flowLabel: 全链路观测 Trace + 日终对账心跳
    modules:
      - id: sku-master
        title: 商品主数据中心
        items: [标准 SKU 编码, 规格版本, 生命周期状态]
        pills: [Schema-v4]
        meta: 下游系统严格只读
      - id: stock-journal
        title: 库存流水日记账
        items: [追加式出入库, 货位调拨, 循环盘点差额]
        pills: [分片, WAL]
        meta: 每 5 分钟自动抽样核对
      - id: order-events
        title: 不可变订单事件库
        tone: info
        items: [全量流转快照, Schema 演进校验, 历史回放]
        pills: [Proto, Kafka]
        meta: S3 冷存归档保留 7 年
      - id: outbox-relay
        title: 事务发件箱中继器
        items: [CDC 日志捕获, 死信队列, 指数退避重试]
        pills: [Debezium, DLQ]
        meta: 彻底消除双写不一致
  - id: runtime-sre
    title: 云原生运行时与 SRE 底座
    subtitle: 多区域计算调度、密钥隔离以及阻断异常变更的日终对账机器人
    badge: 基础设施
    modules:
      - id: tenant-iso
        title: 租户隔离与密钥托管
        items: [按国家拆分 KMS 密钥, VPC 隔离, 零信任 ACL]
        pills: [KMS, SPIFFE]
        meta: 严禁跨国混用主密钥
      - id: multi-region
        title: 多活容器运行时
        items: [跨区双活节点, 探针熔断, 蓝绿无损发布]
        pills: [K8s, Envoy]
        meta: RPO < 5s · RTO < 60s
      - id: slo-recon
        title: 日终自动对账守夜人
        tone: ok
        items: [支付通道对账, 僵死锁库清理, 值班告警]
        pills: [OTel, Prom]
        meta: 账差 > $0 自动锁定发布
rightRail:
  id: platform-governance
  title: 治理与硬约束
  subtitle: 合并前与运行时双重守门
  sections:
    - title: PR 合并前静态门禁
      items:
        - 契约与 Schema 兼容检验
        - 跨领域直写规则静态拦截
        - 促销毛利下限沙盒试算
    - title: 生产运行时不变量
      items:
        - 市场配置上下文硬隔离
        - 通道异常 > 2% 自动熔断
        - 已结清账期永久只读锁定
bottomBar:
  label: 架构边界与可靠性四大支柱
  invariant: 各国市场可以在控制面定制展示逻辑与促销策略，但绝不允许分叉订单状态机、越权直写他域账本或在订单结清前提前出款分佣。
  pillars:
    - title: 1. 领域唯一写入权
      detail: 订单状态只由交易域写入；资金余额变动只能由总账凭证驱动。
    - title: 2. 整数分复式平衡
      detail: 每笔赠金发放、核销与部分退款追回均满足借贷 $0.00 差额。
    - title: 3. 事务发件箱投递
      detail: 领域状态落库与事件写入共享本地 ACID 事务，杜绝双写漂移。
    - title: 4. 爆炸半径静态封顶
      detail: 配置变更在 CI 阶段提前拦截跨市场污染与负毛利叠券组合。
`;

export const PRODUCTION_AI_AGENT_PLATFORM_YAML = `id: production-ai-agent-platform
kicker: CAPABILITY HOUSE · PRODUCTION AGENTIC SYSTEMS
title: Production AI Coding & Research Agent Platform
subtitle: High-density 1440px architecture isolating context planning, sandboxed tools, and multi-provider model routing
locale: en
theme: blueprint-slate
density: poster
roof:
  label: SYSTEM DESIGN GOAL
  goal: Deliver fast autonomous multi-step execution while keeping prompt cache hot, tool side effects sandboxed, and spend bounded
  metrics:
    - TTFT < 350ms P95
    - Zero-Trust Tool Sandbox
    - Prompt-Cache Sticky Routing
    - 100% Trace Replay
leftRail:
  id: agent-surfaces
  title: Ingress & Triggers
  subtitle: Interactive & headless runs
  sections:
    - title: INTERACTIVE CLIENTS
      items:
        - IDE Extension & CLI
        - Web Workspace SSE
        - Multimodal Voice Input
    - title: AUTOMATED WORKERS
      items:
        - GitHub PR Review Bot
        - Scheduled Cron Triggers
        - Eval Harness Runner
layers:
  - id: session-ingress
    title: Session Gateway & Streaming Ingress
    subtitle: Manages long-lived SSE streams, cancellation tokens, and workspace isolation
    badge: STREAM · SSE
    flowLabel: Scoped turn context + workspace handle
    modules:
      - id: sse-hub
        title: SSE & Turn Streamer
        badge: LIVE
        tone: info
        items: [token delta framing, reconnect cursor, abort signal]
        pills: [SSE, Abort]
        meta: 0 buffered flush latency
      - id: auth-quota
        title: Identity & Plan Gate
        items: [Org seat claims, PAYG credit check, rate bursts]
        pills: [OAuth, Credits]
        meta: Hard pre-flight budget check
      - id: ws-mount
        title: Workspace Mount Locker
        items: [repo path ACL, git branch isolate, scratch temp]
        pills: [Linux NS]
        meta: Blocks cross-session reads
  - id: agent-runtime
    title: Planning, Memory & Context Engineering
    subtitle: Controls context window budgets, compaction boundaries, and cited evidence retrieval
    badge: RUNTIME
    flowLabel: Approved tool intent + compacted context
    groups:
      - id: state-planning
        title: State & Turn Planning
        badge: LOOP
        modules:
          - id: turn-planner
            title: Plan/Execute State Machine
            badge: CORE
            tone: accent
            items: [plan mode handoff, retry bound 2x, step checklist]
            pills: [DAG, JSON]
            meta: Max 2 retries before re-plan
          - id: compactor
            title: Deterministic Compactor
            items: [pinned request summary, tool trim, artifact links]
            pills: [Lossless-Ref]
            meta: Preserves prefix cache hits
      - id: grounding-rag
        title: Grounding & Retrieval
        badge: INDEX
        modules:
          - id: hybrid-rag
            title: Hybrid Lexical + Vector
            tone: info
            items: [BM25 + embeddings, abstention threshold, top-K]
            pills: [Vectorize]
            meta: Aborts off-topic hallucinations
          - id: citation-check
            title: Evidence Verifier
            items: [span binding, file line links, truth guard]
            pills: [Verified-Ref]
            meta: Zero fabricated file paths
  - id: tool-sandbox
    title: Tool Execution & Policy Sandbox
    subtitle: Isolates shell, file, browser, and external plugins behind allowlists and human gates
    badge: ZERO-TRUST
    flowLabel: Model inference request + cache affinity key
    groups:
      - id: sandbox-exec
        title: Sandboxed Runtimes
        badge: ISOLATED
        modules:
          - id: fs-shell
            title: Workspace FS & Shell
            items: [patch edits, process timeouts, daemon kill]
            pills: [Linux VM]
            meta: No unapproved root escalation
          - id: browser-sandbox
            title: Ephemeral Browser Agent
            tone: warn
            items: [isolated origin, DOM bbox facts, auth block]
            pills: [Playwright]
            meta: Halts cleanly at login/CAPTCHA
      - id: approval-gates
        title: Policy & Plugin Proxies
        badge: GUARD
        modules:
          - id: secret-proxy
            title: Token-Swap Proxy
            tone: ok
            items: [placeholder env vars, per-host swap, zero logs]
            pills: [GitHub, GDrive]
            meta: Raw keys never enter prompt
          - id: human-gate
            title: Human Confirmation Gate
            tone: warn
            items: [publish switches, destructive rm, prod push]
            pills: [Explicit-Ack]
            meta: Blocks irreversible actions
  - id: model-gateway
    title: Model Gateway & Quota Router
    subtitle: Pure policy routing preserving prompt-cache locality while capping spend
    badge: ROUTING
    flowLabel: Usage receipt + distributed telemetry spans
    modules:
      - id: task-router
        title: Task Profile Matcher
        badge: POLICY
        tone: accent
        items: [cheap explore vs hard fix, depth hint, first-match]
        pills: [Flash, Pro]
        meta: 100% deterministic ruleset
      - id: cache-sticky
        title: Prompt-Cache Affinity
        items: [session pinning, peak window dodge, warm prefix]
        pills: [Prefix-Hash]
        meta: +68% cached token ratio
      - id: forward-fallback
        title: Forward-Only Fallback
        items: [429 cooldown skip, error escalation, zero loop]
        pills: [Circuit-Break]
        meta: Escalates upward only
      - id: daily-cap
        title: Spend & Token Ceiling
        items: [per-turn limit, daily org quota, audit receipt]
        pills: [USD-Cap]
        meta: Hard stop on runaway loops
  - id: eval-serving
    title: Evaluation, Telemetry & Inference Serving
    subtitle: Continuous regression gates and high-throughput GPU runtime backends
    badge: SERVING
    modules:
      - id: golden-eval
        title: Offline Golden Eval
        items: [trajectory assertions, regression diff, latency]
        pills: [CI-Gate]
        meta: Blocks degraded prompts
      - id: trace-store
        title: Transcript & Trace Log
        items: [compact jsonl, tool timing, replay bundle]
        pills: [OTel, JSONL]
        meta: Full step reproducibility
      - id: gpu-pool
        title: Quantized Serving Pool
        items: [prefix-aware batching, speculative decode, autoscaling]
        pills: [FP8, vLLM]
        meta: SLA <= 35ms/token output
      - id: kms-vault
        title: Scoped Secret Vault
        tone: ok
        items: [HMAC webhook verify, tenant KMS, audit rotate]
        pills: [HSM, TLS]
        meta: Zero cross-tenant state
rightRail:
  id: safety-gates
  title: Safety & Eval Bounds
  subtitle: Enforced every turn
  sections:
    - title: PRE-RELEASE BENCHMARKS
      items:
        - Trajectory accuracy >= 96%
        - Abstention false hit <= 1%
        - Prefix cache retention >= 80%
    - title: RUNTIME INVARIANTS
      items:
        - Credentials swapped at host edge
        - Host facts verify UI claims
        - Destructive ops need user ack
bottomBar:
  label: ARCHITECTURAL INVARIANTS & RELIABILITY PILLARS
  invariant: "Planning, tool execution, and model routing stay cleanly decoupled: raw credentials never enter model prompts, cache-sticky routing avoids mid-session thrashing, and irreversible external side effects pause for explicit human approval."
  pillars:
    - title: 1. Zero Credential Exposure
      detail: Agents see stand-in env tokens swapped strictly at outbound allowlisted proxies.
    - title: 2. Cache-First Continuity
      detail: Compaction and model pinning preserve prompt prefixes instead of invalidating cache.
    - title: 3. Grounded Tool Evidence
      detail: Final reports cite only directly observed file paths, exit codes, and host facts.
    - title: 4. Explicit Human Checkpoints
      detail: Publishing, pushing, and subscriber emails stop at auditable human gates.
`;

export const PRODUCTION_AI_AGENT_PLATFORM_ZH_YAML = `id: production-ai-agent-platform
kicker: 能力屋高密度大图 · 生产级智能体底座
title: 生产级 AI 编程与研究智能体平台
subtitle: 1440px 高密度架构全景：隔离规划编排、零信任沙盒工具与多源缓存粘性路由
locale: zh-CN
theme: blueprint-slate
density: poster
roof:
  label: 系统设计目标
  goal: 实现快速的多步自主任务执行，同时保持前缀缓存命中率、工具副作用沙盒隔离与 Token 成本可控
  metrics:
    - 首字延迟 < 350ms P95
    - 零信任工具沙盒
    - Prefix Cache 粘性路由
    - 100% 轨迹可回放
leftRail:
  id: agent-surfaces
  title: 接入触点与触发源
  subtitle: 交互终端与后台批处理
  sections:
    - title: 实时交互端
      items:
        - IDE 扩展与终端 CLI
        - Web 工作台 SSE 流
        - 多模态语音与截图输入
    - title: 自动化调度器
      items:
        - GitHub PR 自动审阅器
        - 定时 Cron 触发任务
        - 离线评测集回归 runner
layers:
  - id: session-ingress
    title: 会话网关与流式接入层
    subtitle: 管理长连接 SSE 帧流、取消信号以及单会话独立工作区挂载锁
    badge: 流式 · SSE
    flowLabel: 带权限作用域的回合上下文与工作区句柄
    modules:
      - id: sse-hub
        title: SSE 流式帧分发枢纽
        badge: LIVE
        tone: info
        items: [增量 token 推送, 断线游标续传, 取消信号]
        pills: [SSE, Abort]
        meta: 零缓冲实时刷新延迟
      - id: auth-quota
        title: 身份鉴权与额度预检
        items: [团队席位声明, 按量余额校验, 并发流控]
        pills: [OAuth, 额度]
        meta: 发往模型前强制预检预算
      - id: ws-mount
        title: 工作区隔离挂载锁
        items: [仓库目录 ACL, 独立分支挂载, 临时沙盒盘]
        pills: [Linux NS]
        meta: 物理阻断跨会话读盘越权
  - id: agent-runtime
    title: 规划编排与上下文工程层
    subtitle: 管理规划/执行模式切换、确定性上下文压缩与防幻觉证据召回
    badge: 运行时
    flowLabel: 已校验工具调用意图 + 压缩后前缀上下文
    groups:
      - id: state-planning
        title: 状态与回合规划
        badge: LOOP
        modules:
          - id: turn-planner
            title: 规划/执行双态状态机
            badge: CORE
            tone: accent
            items: [规划移交闸门, 同错 2 次回退, 检查清单]
            pills: [DAG, JSON]
            meta: 连续失败 2 次自动重规划
          - id: compactor
            title: 确定性上下文压缩器
            items: [锚定用户原始诉求, 历史摘要, 产物路径]
            pills: [无损引用]
            meta: 保护前缀 Cache 不失效
      - id: grounding-rag
        title: 证据检索与校验
        badge: 索引
        modules:
          - id: hybrid-rag
            title: 词法+向量混合召回
            tone: info
            items: [BM25 双字词召回, 向量精排, 拒答门槛]
            pills: [Vectorize]
            meta: 命中不足主动拒答防编造
          - id: citation-check
            title: 事实锚点检验器
            items: [文件行号校验, 符号存在性检查, 真值门禁]
            pills: [实测引用]
            meta: 禁止输出未读取过的文件路径
  - id: tool-sandbox
    title: 工具执行与策略沙盒层
    subtitle: 把文件修改、终端命令、浏览器交互与外部凭据全部隔离在代理与白名单后面
    badge: 零信任
    flowLabel: 模型推理路由请求 + Cache 亲和键
    groups:
      - id: sandbox-exec
        title: 隔离执行环境
        badge: 沙盒
        modules:
          - id: fs-shell
            title: 受限文件与终端沙盒
            items: [补丁差分修改, 进程超时控制, 守护进程管理]
            pills: [Linux VM]
            meta: 无未授权 root 提权路径
          - id: browser-sandbox
            title: 无头浏览器执行沙盒
            tone: warn
            items: [独立域隔离, Host 事实断言, 验证码暂停]
            pills: [Playwright]
            meta: 遇登录墙或风控立即上报停机
      - id: approval-gates
        title: 凭据代理与人类闸门
        badge: 守门
        modules:
          - id: secret-proxy
            title: 出口令牌替换网关
            tone: ok
            items: [环境变量占位符, 按白名单域名换签, 禁打日志]
            pills: [GitHub, Drive]
            meta: 真实密钥永不进入提示词
          - id: human-gate
            title: 不可逆动作人类确认门
            tone: warn
            items: [草稿公开发布, 高危删除, 生产分支直推]
            pills: [显式确认]
            meta: 高风险状态流转必须人类拍板
  - id: model-gateway
    title: 模型网关与配额路由层
    subtitle: 纯策略路由层，在不破坏长对话 Prompt Cache 粘性的前提下压低峰值成本
    badge: 路由层
    flowLabel: 用量收据 + 全链路遥测 Span
    modules:
      - id: task-router
        title: 任务画像路由匹配器
        badge: 策略
        tone: accent
        items: [轻量探索与重推理分级, 深度提示, 首匹配]
        pills: [Flash, Pro]
        meta: 100% 确定性规则路由表
      - id: cache-sticky
        title: Prefix Cache 粘性调度
        items: [会话粘性绑定, 高价峰谷避险, 热前缀保留]
        pills: [前缀哈希]
        meta: 缓存 Token 命中率提升 68%
      - id: forward-fallback
        title: 单向升级与故障横移
        items: [429 冷却跳过, 报错仅向上升级, 防震荡]
        pills: [熔断保护]
        meta: 严禁降级死循环震荡
      - id: daily-cap
        title: 单轮与日预算硬封顶
        items: [单回合 Token 上限, 每日消费护栏, 路由收据]
        pills: [预算熔断]
        meta: 死循环跑飞即时硬切断
  - id: eval-serving
    title: 评测回归、观测与推理服务层
    subtitle: 离线黄金测试门禁与前缀感知的高吞吐 GPU 推理池
    badge: 推理底座
    modules:
      - id: golden-eval
        title: 离线黄金轨迹评测
        items: [步骤断言校验, 退化对比, 首字延迟回归]
        pills: [CI 门禁]
        meta: 质量回退直接阻断发版
      - id: trace-store
        title: 全量轨迹日志存储
        items: [精简 JSONL, 工具耗时分布, 完整会话回放]
        pills: [OTel, JSONL]
        meta: 每一轮支持精确单步复现
      - id: gpu-pool
        title: 量化与前缀调度池
        items: [KV Cache 亲和批处理, 投机解码, 弹性扩缩]
        pills: [FP8, vLLM]
        meta: 生成速度稳定 <= 35ms/token
      - id: kms-vault
        title: 分租户 KMS 密钥库
        tone: ok
        items: [Webhook 验签, 租户独立密钥, 自动轮转]
        pills: [HSM, TLS]
        meta: 零跨租户敏感状态残留
rightRail:
  id: safety-gates
  title: 安全与评测硬边界
  subtitle: 每轮对话强制执行
  sections:
    - title: 发版前离线回归红线
      items:
        - 工具轨迹准确率 >= 96%
        - 知识库拒答误报率 <= 1%
        - 前缀缓存保留率 >= 80%
    - title: 生产运行时硬约束
      items:
        - 密钥仅在代理出口边界替换
        - 浏览器断言须核对 Host 事实
        - 破坏性写操作需用户授权确认
bottomBar:
  label: 架构边界与可靠性四大支柱
  invariant: 规划决策、沙盒执行与模型路由三层严格解耦：真实密钥永不进入提示词上下文，粘性路由防止会话中途掉缓存，一切外部不可逆操作必须经过显式人类确认。
  pillars:
    - title: 1. 零密钥明文暴露
      detail: 智能体进程仅见占位令牌，在代理出口域名白名单内完成实名替换。
    - title: 2. 缓存优先连续性
      detail: 上下文压缩与模型粘性调度共同护住 Prefix Cache，而非频繁重建上下文。
    - title: 3. 实测证据闭环
      detail: 所有汇报结论严格基于读取过的文件、执行退出码与 Host 观测事实。
    - title: 4. 人类审计检查点
      detail: 博文公开发布、代码合入与订阅通知都在明确人类确认点处暂停把关。
`;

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

const COMMENT_101_ZH_YAML = `id: comment-101
kicker: 产品设计 · 能力地图
title: 评论系统 101 产品能力架构
subtitle: 受审核成本与社区信任边界约束的模块化评论能力体系
locale: zh-CN
theme: warm-stone
roof:
  label: 产品目标
  goal: 帮助用户表达观点并沉淀可复用答案，同时避免过度消耗审核资源与创作者精力
leftRail:
  id: entry-surfaces
  title: 接入场景
  subtitle: 文章与主题上下文
  items:
    - 长文深度讨论区
    - 问答互助面板
    - 媒体内容点评笔记
    - 产品更新日志反馈
layers:
  - id: expression
    title: 表达与共创层
    subtitle: 降低参与门槛并促成作者与读者对话
    modules:
      - id: submission
        title: 表达与提交
        items: [图文评论, 结构化提问, 勘误补充]
      - id: conversation
        title: 对话与共创
        accent: true
        items: [嵌套回复, 投票表态, 作者引用置顶]
  - id: discovery
    title: 发现与决策支持层
    subtitle: 将零散讨论整理为可快速扫描的答案
    modules:
      - id: ranking
        title: 排序与视图
        items: [最新发布, 有用投票, 已解决优先]
      - id: synthesis
        title: 筛选与摘要
        items: [主题标签, 作者高亮, 折叠长串]
  - id: retention
    title: 贡献激励与回访层
    subtitle: 为贡献者与读者建立正向闭环
    modules:
      - id: recognition
        title: 认可与任务
        items: [有用徽章, 采纳答案, 贡献者等级]
      - id: subscriptions
        title: 收藏与关注
        items: [收藏回答, 讨论提醒, 精选摘要]
rightRail:
  id: trust-governance
  title: 信任与治理
  subtitle: 贯穿每一层能力边界
  items:
    - 可见性与申诉状态机
    - 反作弊与垃圾内容防御
    - 激励规则透明披露
    - 作者与读者权限隔离
bottomBar:
  label: 架构边界与不变量
  invariant: 各业务场景按需组合评论能力模块，同时将问题解决率、创作者负载与社区信任度持续反馈给治理策略。
`;

const SEO_GEO_LOOP_ZH_YAML = `id: seo-geo-loop
kicker: 搜索工程 · 证据闭环
title: SEO 到 GEO 证据驱动闭环
subtitle: 由人工编辑评审把关的可观测搜索增长系统
locale: zh-CN
theme: high-contrast
roof:
  label: 设计目标
  goal: 将搜索展现与 AI 引用信号转化为可验证的站点改进，同时杜绝追逐虚荣流量
leftRail:
  id: external-signals
  title: 观测信号源
  subtitle: 基于事实的遥测输入
  items:
    - Search Console 查询报表
    - 抓取与索引状态日志
    - AI 引擎引用来源快照
    - 站内零结果搜索记录
layers:
  - id: collection
    title: 信号采集与归一化层
    subtitle: 在本地沉淀查询与索引观测数据
    modules:
      - id: gsc-ingest
        title: 搜索信号采集
        items: [展现次数, 点击率变化, 语种拆分]
      - id: content-inventory
        title: 内容资产清单
        items: [规范 URL, 核心查询词, 标签映射]
  - id: triage
    title: 缺口与互噬分诊层
    subtitle: 动笔改写前先诊断真实读者需求
    modules:
      - id: intent-match
        title: 意图匹配分析
        accent: true
        items: [未覆盖查询, 薄弱段落, 语种错配]
      - id: overlap-audit
        title: 同类互噬检查
        items: [重复目标词, 内链缺口, 标题字宽预算]
  - id: editorial
    title: 编辑判断与双语对齐层
    subtitle: 遵循严格证据规则的人工内容修订
    modules:
      - id: prose-revision
        title: 证据支撑修订
        items: [回应真实需求, 核验事实, 剔除空话]
      - id: bilingual-sync
        title: 双语结构同步
        items: [中英结构对齐, 信达雅审校, 本地化查询]
  - id: verification
    title: 静态构建与质量门禁层
    subtitle: 发布上线前的自动化校验关卡
    modules:
      - id: static-gates
        title: 内容与链接审计
        items: [Schema 校验, 60 列标题门禁, 死链扫描]
      - id: post-deploy
        title: 线上源站核验
        items: [响应头校验, 缓存规则, 浏览器冒烟]
rightRail:
  id: editorial-bounds
  title: 编辑护栏
  subtitle: 自动化脚本的明确边界
  items:
    - 脚本永不自动发布文章
    - 零虚构搜索量与伪数据
    - 搜索标题严格不超过 60 列
    - 拒绝脱离专业域的热点
bottomBar:
  label: 架构边界与不变量
  invariant: 信号报告仅作为诊断证据辅助人工编辑决策；自动化脚本绝不生成未经审校的正文，也不得擅自将草稿切换为发布状态。
`;

const INCENTIVE_LEDGER_ZH_YAML = `id: incentive-ledger
kicker: 经济系统 · 可审计结算
title: 贡献者激励双分录账本
subtitle: 与外部打款执行隔离的双分录奖励核算体系
locale: zh-CN
theme: dark-studio
roof:
  label: 设计目标
  goal: 公平激励可量化的社区贡献，同时确保计提规则、风控冻结与追回全程可审计
leftRail:
  id: event-inputs
  title: 合格贡献事件
  subtitle: 已签名的贡献凭证
  items:
    - 被采纳的方案解答
    - 经过核验的代码评审
    - 可复现的缺陷报告
    - 被采信的技术参考文献
layers:
  - id: attribution
    title: 资格校验与归因层
    subtitle: 计提奖励前先验证事件真实性
    modules:
      - id: provenance
        title: 事件溯源校验
        items: [签名主体 ID, 来源哈希, 幂等去重]
      - id: quality-score
        title: 质量与关联冲突检测
        items: [自赞过滤, 刷单团伙识别, 衰减权重]
  - id: rules
    title: 奖励策略与预算引擎层
    subtitle: 受周期上限约束的确定性计提规则
    modules:
      - id: budget-pool
        title: 奖池与封顶控制
        items: [周期总预算, 单人上限, 准备金比例]
      - id: vesting
        title: 留存观察与归属解锁
        accent: true
        items: [异议挑战期, 分期解锁, 争议冻结]
  - id: double-entry
    title: 不可变双分录账本层
    subtitle: 只追加不篡改的核算权威事实源
    modules:
      - id: accruals
        title: 计提入账记录
        items: [待结算贷记, 策略版本引用, 幂等键]
      - id: reversals
        title: 追回与冲正调整
        items: [补偿分录, 原因编码, 血缘关联]
      - id: balances
        title: 余额状态快照
        items: [可用余额, 冻结金额, 已结算总额]
  - id: payout
    title: 清算结算与合规层
    subtitle: 受账本不变量门禁约束的外部出款
    modules:
      - id: payout-batch
        title: 打款批次调度
        items: [清算批次, 银行通道适配, 回执锁定]
      - id: compliance
        title: 税务与争议复核
        items: [KYC 阈值, 审计导出, 申诉轨迹]
rightRail:
  id: risk-controls
  title: 核算硬约束
  subtitle: 反欺诈与审计不变量
  items:
    - 贡献事件幂等入账
    - 已结账周期只读锁定
    - 严禁静默篡改账户余额
    - 追回必须生成冲正分录
bottomBar:
  label: 架构边界与不变量
  invariant: 每一笔可支配余额都严格等于不可变账本分录的代数和；策略变更仅对新增计提前向生效，绝不改写已结算历史。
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
    id: 'global-commerce-os',
    label: 'Global Commerce OS (1440px Poster)',
    zhLabel: '全球商业操作系统 (1440px 大图)',
    summary: '5 layers · 5 groups · 20 modules · bilingual parity · editorial-paper',
    yaml: GLOBAL_COMMERCE_OS_YAML,
    zhYaml: GLOBAL_COMMERCE_OS_ZH_YAML,
  },
  {
    id: 'production-ai-agent-platform',
    label: 'AI Agent Platform (1440px Poster)',
    zhLabel: 'AI 智能体平台 (1440px 大图)',
    summary: '5 layers · 4 groups · 19 modules · bilingual parity · blueprint-slate',
    yaml: PRODUCTION_AI_AGENT_PLATFORM_YAML,
    zhYaml: PRODUCTION_AI_AGENT_PLATFORM_ZH_YAML,
  },
  {
    id: 'multi-domain-commerce',
    label: 'Multi-Domain Commerce',
    zhLabel: '多域电商平台架构',
    summary: '4 layers · bilingual EN/ZH parity · editorial-paper',
    yaml: MULTI_DOMAIN_COMMERCE_YAML,
    zhYaml: MULTI_DOMAIN_COMMERCE_ZH_YAML,
  },
  {
    id: 'ai-gateway',
    label: 'AI Gateway & Quota Router',
    zhLabel: 'AI 网关与配额路由',
    summary: '4 layers · bilingual EN/ZH parity · blueprint-slate',
    yaml: AI_GATEWAY_YAML,
    zhYaml: AI_GATEWAY_ZH_YAML,
  },
  {
    id: 'comment-101',
    label: 'Comment 101 System',
    zhLabel: '评论系统 101 架构',
    summary: '3 layers · bilingual EN/ZH parity · warm-stone',
    yaml: COMMENT_101_YAML,
    zhYaml: COMMENT_101_ZH_YAML,
  },
  {
    id: 'seo-geo-loop',
    label: 'SEO → GEO Evidence Loop',
    zhLabel: 'SEO → GEO 证据闭环',
    summary: '4 layers · bilingual EN/ZH parity · high-contrast',
    yaml: SEO_GEO_LOOP_YAML,
    zhYaml: SEO_GEO_LOOP_ZH_YAML,
  },
  {
    id: 'incentive-ledger',
    label: 'Contributor Incentive Ledger',
    zhLabel: '贡献者激励双分录账本',
    summary: '4 layers · bilingual EN/ZH parity · dark-studio',
    yaml: INCENTIVE_LEDGER_YAML,
    zhYaml: INCENTIVE_LEDGER_ZH_YAML,
  },
];

export function getBuiltinExample(id: string): BuiltinExample | undefined {
  return BUILTIN_EXAMPLES.find((ex) => ex.id === id);
}
