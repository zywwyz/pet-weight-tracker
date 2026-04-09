# 家庭宠物体重记录板

一个面向家庭共享的宠物体重看板。

当前版本的产品形态是：

- 家人打开同一个链接即可查看和记录数据
- 不需要登录
- 支持新增更多宠物、头像、总览趋势和单宠物详情
- 手机端是第一优先级，桌面端在此基础上增强展示

## 技术栈

- React + Vite + TypeScript
- Supabase
  - Postgres 数据库
  - Storage 头像存储
- Recharts
- React Hook Form + Zod

## 本地启动

1. 安装依赖

```bash
npm install
```

2. 复制环境变量模板

```bash
cp .env.example .env.local
```

3. 填写 Supabase 环境变量

```env
VITE_SUPABASE_URL=你的 Supabase Project URL
VITE_SUPABASE_ANON_KEY=你的公开 anon / publishable key
VITE_SUPABASE_BUCKET=pet-avatars
```

4. 启动开发环境

```bash
npm run dev
```

如果配置还没填对，页面会直接显示“还差一点配置”，不会白屏。

## Supabase 配置

需要准备 1 个 Supabase 项目，并完成以下配置：

- 执行 [supabase/schema.sql](/Users/bytedance/Documents/codex_projects/personal_tools/supabase/schema.sql)
- 创建公开可访问的 `pet-avatars` bucket
- 允许匿名用户对 `pets`、`weight_records` 和 `pet-avatars` 公开读写

### 数据结构

`pets`

- `id`: uuid
- `name`: text
- `photo_url`: text | null
- `created_at`: timestamptz
- `archived_at`: timestamptz | null

`weight_records`

- `id`: uuid
- `pet_id`: uuid
- `recorded_on`: date
- `weight`: numeric(6, 2)
- `note`: text
- `created_at`: timestamptz

### 权限说明

当前版本是“拿到链接即可读写”模式：

- 所有人可读取宠物和体重记录
- 所有人可新增或修改记录
- 所有人可上传或替换头像

这意味着：

- 家人使用门槛最低
- 链接一旦外传，外部拿到链接的人也能改数据

所以更适合家庭内部共享，而不是公开传播。

## 头像方案

- 宠物头像上传到 Supabase Storage 的 `pet-avatars` bucket
- 数据表里保存头像的公开 URL

## 使用前提

这版方案默认你和家人可以稳定使用 VPN，因此：

- 前端可部署在 Vercel
- 后端可使用 Supabase

如果没有 VPN，访问稳定性可能下降。

## 部署

推荐部署方式：

- 前端：Vercel
- 后端：Supabase

部署前端时，需要同步这 3 个环境变量：

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_SUPABASE_BUCKET`

## 本地测试顺序

1. 在 Supabase 控制台执行 [supabase/schema.sql](/Users/bytedance/Documents/codex_projects/personal_tools/supabase/schema.sql)
2. 把 [`.env.local`](/Users/bytedance/Documents/codex_projects/personal_tools/.env.local) 填成真实值
3. 运行：

```bash
npm run dev
```

4. 浏览器打开 Vite 输出地址后按下面顺序验证：
   - 新增一只宠物
   - 上传头像
   - 新增体重记录
   - 查看总览趋势
   - 刷新页面，确认数据仍然存在

## 脚本

```bash
npm run dev
npm run build
npm run preview
npm run test:run
npm run lint
```

## 验证

发版前建议至少执行：

```bash
npm run test:run
npm run lint
npm run build
```

## 当前说明

- 项目已经切回 `Supabase + Vercel` 路线
- 当前版本不做登录，拿到链接即可读写
- 手机端布局已经针对单手操作和纵向滚动做了收紧
- jsdom 测试里仍会看到 Recharts 的宽高 warning，但不会阻塞测试通过
- 生产构建仍有 chunk size warning，但当前不会阻塞产物生成
