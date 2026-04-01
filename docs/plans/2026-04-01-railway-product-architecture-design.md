# Railway Product Architecture Design

## Goal

将当前单页静态图谱升级为适合部署在 Railway 的“前端 + API + 数据同步 + Postgres”产品架构，同时完成四个核心页面、关系模式增强、主题筛选、推荐关注、历史增量能力与 Methodology 独立页。

## Chosen Architecture

采用单仓库多职责架构：

1. `app` 服务
   1. Node API 服务
   2. 托管 Vite 构建后的前端静态资源
   3. 暴露所有页面路由与 `/api/*`
2. `sync` 任务
   1. 使用 `xapi` 拉取 X 用户资料、following、followers
   2. 生成 snapshot
   3. 计算主题标签、推荐关系、趋势变化
   4. 写入 Postgres
3. `Postgres`
   1. 存储 profile、relationship、snapshot、diff、manual overrides

## Why This Architecture

1. Railway 原生适合一个项目下运行多个服务和数据库。
2. 相比纯静态 JSON，这个方案能自然支持“本周新增”“最近上升”“推荐下一步关注谁”“版本记录”。
3. 相比完整微服务拆分，这个方案足够轻量，适合当前仓库体量。

## Product Surface

### Pages

1. `/`
   1. 首页
   2. 展示价值说明、热门人物、热门主题、最近新增、最近上升、图谱预览
2. `/rankings`
   1. 榜单页
   2. 展示综合榜、分类榜、主题榜、关系过滤与图谱联动
3. `/profile/:handle`
   1. 人物页
   2. 展示资料、图谱、关系视图、主题标签、推荐关注
4. `/methodology`
   1. 可信度页
   2. 展示收录规则、评分公式、更新时间、最近同步批次、主题标签规则

### API

1. `GET /api/home`
2. `GET /api/rankings`
3. `GET /api/profile/:handle`
4. `GET /api/graph`
5. `GET /api/themes`
6. `GET /api/methodology`

## Data Model

### Core Tables

1. `profiles`
   1. 基础资料
   2. 当前分类
   3. 当前主题标签
2. `relationships`
   1. source_handle
   2. target_handle
   3. relationship_type
   4. snapshot_id
3. `snapshots`
   1. id
   2. created_at
   3. source
   4. node_count
   5. edge_count
4. `profile_snapshot_metrics`
   1. profile_id
   2. snapshot_id
   3. followers
   4. following
   5. inbound_count
   6. outbound_count
   7. mutual_count
   8. influence_score
   9. rank_overall
5. `manual_overrides`
   1. handle
   2. group_override
   3. role_override
   4. associated_override
   5. theme_override

## Frontend Structure

### Route Layout

1. `App.tsx` 只保留路由与全局 layout
2. 页面拆分到 `pages/`
3. 可复用视图拆分到 `components/`
4. 数据访问拆分到 `lib/api.ts`

### Shared UI

1. 全局导航
2. 页面容器
3. 人物卡片
4. 图谱面板
5. 筛选器
6. 关系模式切换器
7. 2D/3D 切换器

## Graph Modes

支持以下模式：

1. `outgoing`
   1. 我关注谁
2. `incoming`
   1. 谁关注我
3. `mutual`
   1. 双向关系
4. `theme`
   1. 同主题强连接

## Recommendation Strategy

第一版采用可解释规则，而不是黑盒模型：

1. 优先 mutual 关系节点
2. 优先同主题高连接节点
3. 优先当前人物二跳邻居中被多位相关人物共同关注的节点
4. 排除当前人物自己与已直接展示过的重复项

## Theme Strategy

在现有 `group` 之外新增细粒度主题标签：

1. Agents
2. Open Source
3. Safety
4. Robotics
5. Infra
6. Multimodal
7. Research
8. Startup

主题标签来源：

1. bio 关键词规则
2. handle / associated / role 规则
3. 手工 override

## Data Sync Strategy

### Input Source

使用 `xapi` 替代当前 RapidAPI 脚本：

1. `twitter.user_by_screen_name`
2. `twitter.following`
3. `twitter.followers`

### Sync Flow

1. 从 seed handles 开始拉取 profile
2. 获取 seed 的 following 列表
3. 根据规则筛选 AI 相关 profile
4. 拉取候选 profile 明细
5. 生成当前 snapshot
6. 对比上一个 snapshot，得出新增与排名变化
7. 写库

## Risk Handling

1. 如果首次没有历史 snapshot，则“最近上升”展示空态。
2. 如果 `xapi` 拉取失败，则保留上一版本 snapshot，不覆盖当前线上数据。
3. 如果某类关系不足，则图谱在该模式下给出说明而不是白屏。

## Testing Strategy

优先测试可验证的核心逻辑：

1. URL 规范化
2. 主题标签推导
3. 关系模式过滤
4. 推荐算法
5. snapshot diff 计算
6. 排名与排序规则

## Delivery Order

1. 先建立后端 API 和数据类型
2. 再拆前端页面
3. 再补图谱增强
4. 最后接入同步脚本与差异能力
