# 秋意浓 · 卡片知识库 v1.0

秋意浓是一个面向公开查阅的 VCC 卡片资料与合法使用场景分类知识库。生产站点读取构建时生成的 `public/bootstrap.json`，不连接线上数据库，不提供公开写入能力。

## 数据与功能

- 展示 52 张公开卡片及其 BIN/IIN、发卡地区、产品类型和来源信息。
- 展示 124 条与公开卡片关联的合法使用场景知识。
- 保留字段级证据、置信度、冲突状态和资料来源。
- 四位内部卡头只作为内部前缀展示，并单独保存在内部属性表，不伪装成 6/8 位 BIN；只有 53787827 与 53787222 通过 HandyAPI 网页查询。
- 构建前从版本化 SQL 迁移在内存数据库中生成只读快照。

生成或校验公开快照：

```bash
pnpm snapshot:generate
```

本地开发与验证：

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm cloudflare:dry-run
```

`pnpm build` 和 `pnpm test` 会自动重新生成并校验快照。快照生成只使用进程内的临时 SQLite 数据库，不会连接或写入 D1。

## Cloudflare Git 部署

在 Cloudflare Workers & Pages 中连接本 Git 仓库，并使用以下设置：

- Root directory：`/`
- Build command：`pnpm build`
- Deploy command：`pnpm cloudflare:deploy`
- Node.js：`22.13.0` 或更高版本
- 包管理器：`pnpm 11.9.0`

部署配置位于 `wrangler.jsonc`。公开 v1.0 部署不需要 D1 绑定，也不需要 API Key、Secret 或其他环境变量。Worker 会由 Cloudflare Assets 提供 `/bootstrap.json`；未配置 D1 时，依赖数据库的写入接口统一返回 HTTP 503。

提交前可运行：

```bash
pnpm cloudflare:dry-run
```

## 可移植性

公开站点的数据来自仓库内已版本化的迁移文件，构建产物不依赖某个 Cloudflare 账户中的数据库。换用新的 Cloudflare 账户或 Git 集成时，无需创建 D1、迁移线上数据或复制变量。

核心位置：

- `scripts/generate-public-snapshot.mjs`：生成并校验公开快照。
- `public/bootstrap.json`：构建时生成的公开只读数据。
- `worker/index.ts`：静态资源服务及可选的内部数据库 API。
- `lib/core.ts`：输入校验、证据处理和报告生成的稳定入口。

## 安全与合规

本项目只用于整理卡片前缀、公开属性、证据和合法业务场景：

- 不得提交、保存或发布完整 PAN（卡号）、CVV/CVC、有效期、支付密码、持卡人身份资料或其他支付凭证。
- 不进行真实支付、自动试卡、批量支付验证或账户接管。
- 不提供规避 KYC、AML、3DS、商户风控、支付验证、平台政策或地区限制的方法。
- BIN/IIN 和第三方资料仅作信息参考；实际可用性应以发卡方、商户及适用法律政策为准。
