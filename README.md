<p align="center">
  <img src="web/public/brand/webmind-logo.png" alt="WebMind logo" width="220" />
</p>

<h1 align="center">WebMind</h1>

<p align="center">
  让复杂网站具备自然语言导航、页面操作和数据分析能力的智能交互层
</p>

<p align="center">
  <strong>Intent-aware navigation</strong> ·
  <strong>Controlled UI actions</strong> ·
  <strong>Contextual data analysis</strong>
</p>

---

## WebMind 是什么

WebMind 是一个面向现代网站的 AI 智能交互层。它不是简单地在网站右下角放一个聊天窗口，而是让网站本身能够理解用户想找什么、想看什么、想做什么，并在受控边界内完成页面跳转、弹窗打开、功能高亮、筛选设置、当前数据分析和图表总结。

第一阶段的目标不是做“万能 AI 操作网站”，而是做一个可控、可演示、可落地的智能网站交互层：

> 用户用自然语言描述需求，WebMind 帮他找到入口、完成页面动作、分析当前数据，并把操作过程保持可解释、可确认、可审计。

## 为什么需要 WebMind

| 痛点 | WebMind 的解法 |
| --- | --- |
| 用户找不到功能入口 | 用自然语言查找菜单、页面、按钮、弹窗，并可直接定位或高亮 |
| 用户不会设置复杂筛选 | 把“最近 7 天未付款订单”转换为结构化筛选条件 |
| 用户看不懂当前列表数据 | 基于当前页面数据集做聚合、趋势、占比和 TopN 分析 |
| AI 操作网页风险高 | 通过 Page Manifest、Action Registry、权限、确认和日志控制边界 |

## 核心能力

| 能力 | 说明 | 第一阶段形态 |
| --- | --- | --- |
| 功能入口查找 | 根据用户描述找到对应页面、菜单或按钮 | 跳转页面、高亮入口、展示路径 |
| 页面导航与 UI 操作 | 执行预先注册的低风险页面动作 | navigate、openModal、openDrawer、switchTab |
| 自然语言筛选 | 将自然语言转换为筛选条件 | 日期、状态、金额等列表筛选 |
| 当前列表分析 | 读取当前页面 datasetId 和筛选条件 | count、sum、groupBy、topN、trend |
| 图表与总结 | 输出可控图表配置和摘要结论 | 柱状图、折线图、饼图、表格 |
| 操作说明生成 | 告诉用户如何完成某个系统操作 | 操作路径、入口说明、页面引导 |
| 安全确认与日志 | 记录用户意图、动作、参数和执行结果 | 简单确认弹窗与日志结构 |

## 产品架构

```mermaid
graph TD
  User["User 自然语言输入"] --> Panel["WebMind Panel"]
  Panel --> Orchestrator["AI Orchestrator 意图编排"]

  Orchestrator --> Manifest["Page Manifest 页面能力描述"]
  Orchestrator --> Registry["Action Registry 动作白名单"]
  Orchestrator --> Dataset["Dataset API 页面数据集"]

  Registry --> Executor["UI Action Executor"]
  Executor --> Website["Website UI 页面/弹窗/筛选器"]

  Dataset --> Analysis["Analysis API 聚合分析"]
  Analysis --> Chart["Chart Spec 受控图表配置"]
  Chart --> Panel

  Executor --> Audit["Audit Log 操作日志"]
  Analysis --> Audit
```

## 用户交互流程

```mermaid
flowchart TD
  A["用户输入：帮我找最近 7 天未付款订单"] --> B["WebMind 读取当前 Page Manifest"]
  B --> C{"意图类型"}
  C -->|功能查找| D["选择已注册 Action"]
  C -->|页面筛选| E["生成筛选参数"]
  C -->|数据分析| F["请求 Dataset 聚合分析"]
  C -->|操作说明| G["返回操作路径说明"]

  D --> H["执行 UI Action"]
  E --> H
  F --> I["生成 Chart Spec 与摘要"]
  G --> J["展示回复"]

  H --> J
  I --> J
  J --> K["记录操作日志"]
```

## 推荐 Demo 场景

### 1. 找功能入口

用户输入：

```text
我想导出订单数据
```

WebMind 执行：

```text
跳转订单列表 -> 高亮导出按钮 -> 打开导出弹窗或展示操作路径
```

### 2. 自然语言筛选

用户输入：

```text
帮我找出最近 7 天未付款且金额大于 1000 的订单
```

WebMind 执行：

```text
跳转订单列表 -> 打开高级筛选 -> 设置日期/支付状态/金额 -> 刷新列表
```

### 3. 当前列表分析

用户输入：

```text
按地区统计当前订单金额，并画个图
```

WebMind 输出：

```text
华东地区订单金额最高，华南地区排名第二，整体订单金额主要集中在华东和华南。
```

并展示受控 Chart Spec 渲染出的图表。

### 4. 生成汇报

用户输入：

```text
帮我生成一段当前订单情况汇报
```

WebMind 输出当前订单数量、总金额、支付状态占比、地区分布和建议跟进项。

## 第一阶段 MVP

第一阶段聚焦证明 WebMind 可以让网站“会理解、会导航、会筛选、会分析”。

| 模块 | 目标 |
| --- | --- |
| WebMind 右侧 AI 面板 | 提供自然语言入口、回复展示、动作展示和图表展示 |
| Page Manifest | 描述页面是什么、能做什么、有哪些数据 |
| Action Registry | 注册 AI 可以调用的页面动作白名单 |
| UI Action Executor | 在前端执行跳转、打开弹窗、切换 Tab、高亮、筛选等动作 |
| Dataset API | 暴露受控页面数据结构，而不是直接读取 DOM |
| Analysis API | 支持基础聚合分析和当前列表总结 |
| Chart Spec | 让 AI 输出受控图表配置，由前端固定渲染 |
| 安全与日志 | 保留确认、权限、风险等级和操作记录结构 |

## 第一阶段不做

为了安全和落地性，第一阶段明确不做：

- AI 自动删除数据
- AI 自动批量修改数据
- AI 自动提交审批
- AI 自动支付或处理资金相关操作
- AI 自动导出敏感数据
- AI 直接写 SQL
- AI 自由点击 DOM
- AI 跨多个系统自动办事
- AI 自动创建复杂工作流

## 技术栈

| 层级 | 技术 |
| --- | --- |
| 前端 | Vite + React + TypeScript |
| 前端包管理 | Bun |
| 后端 | Python 3.12 + Django + Django REST Framework |
| 后端包管理 | uv |
| 当前健康检查 | `GET /api/health/` |
| 文档 | Markdown + Mermaid |

## 仓库结构

```text
WebMind/
├─ web/                  # 前端应用：Vite + React + TypeScript
├─ backend/              # 后端服务：Django + DRF
├─ docs/                 # 项目说明、职责划分、路线图
├─ web/public/brand/     # WebMind 品牌资源
├─ 目标.md               # 项目目标原始材料
├─ AGENTS.md             # Agent 协作与工程规范
└─ README.md             # 项目入口说明
```

## 环境要求

| 工具 | 版本 |
| --- | --- |
| Node.js | `v22.11.0` |
| Bun | `1.3.14` |
| Python | `3.12.9` |
| uv | `0.11.7` |

如果当前 Node.js 不是 `v22.11.0`，先切换版本：

```powershell
nvm use 22.11.0
```

## 快速启动

前端：

```powershell
cd web
bun install
bun run dev
```

后端：

```powershell
cd backend
uv sync
uv run python manage.py runserver
```

DeepSeek AI 编排环境变量：

```powershell
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_API_KEY=your-deepseek-api-key
DEEPSEEK_MODEL=deepseek-v4-pro
```

后端健康检查：

```text
GET http://127.0.0.1:8000/api/health/
```

预期响应：

```json
{"status":"ok","service":"webmind-api"}
```

## 当前状态

当前仓库已完成：

- Monorepo 初始化
- React + Vite + TypeScript 前端骨架
- Ant Design 前端 UI 框架接入
- 首页、登录页和个人博客页静态 Demo
- DeepSeek OpenAI 兼容 API 的后端 AI 动作编排入口
- 前端 Page Manifest、Action Registry 和 WebMind AI 面板
- Django + DRF 后端骨架
- Bun 与 uv 工具链约定
- WebMind logo 与 favicon 接入
- 后端健康检查接口
- 产品说明、职责划分和路线图文档

后续重点将进入 Demo 页面、WebMind 面板、Page Manifest、Action Registry、Dataset API 和受控图表能力建设。

## 文档导航

- [项目说明](docs/PROJECT_OVERVIEW.md)
- [职责划分](docs/RESPONSIBILITIES.md)
- [开发路线图](docs/ROADMAP.md)
- [原始目标材料](目标.md)
- [Agent 协作规范](AGENTS.md)
