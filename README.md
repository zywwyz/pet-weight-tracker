# 家庭宠物体重记录板

一个面向家庭共享的宠物体重看板。

当前版本的产品形态是：

- 家人打开同一个链接即可查看数据
- 默认访客为只读模式
- 只有管理员输入密码后才能新增宠物、编辑资料、记录体重
- 支持新增更多宠物、头像、总览趋势和单宠物详情
- 手机端是第一优先级，桌面端在此基础上增强展示

## 技术栈

- React + Vite + TypeScript
- LeanCloud
  - JavaScript SDK
  - 内建用户系统
  - 数据存储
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

3. 填写 LeanCloud 环境变量

```env
VITE_LEANCLOUD_APP_ID=你的LeanCloudAppID
VITE_LEANCLOUD_APP_KEY=你的LeanCloudAppKey
VITE_LEANCLOUD_SERVER_URL=你的LeanCloudServerURL
VITE_ADMIN_USERNAME=管理员用户名
```

4. 启动开发环境

```bash
npm run dev
```

如果你还没填真实配置，页面现在会直接显示“还差一点配置”，并指出缺的是哪一项，不会再白屏。

## LeanCloud 配置

需要准备 1 个 LeanCloud 应用，并完成以下配置：

- 创建管理员用户
  - 用户名使用 `VITE_ADMIN_USERNAME` 里配置的值
  - 密码由你自己掌握，用来登录管理员模式
- 使用两个数据类
  - `Pet`
  - `WeightRecord`

### 数据结构

`Pet`

- `name`: string
- `photo_url`: string | null
- `archived_at`: string | null

`WeightRecord`

- `pet_id`: string
- `recorded_on`: string
- `weight`: number
- `note`: string

### 权限建议

推荐把数据对象的 ACL 设计成：

- 所有人可读
- 只有创建该对象的管理员用户可写

当前前端实现会在管理员创建宠物和体重记录时自动设置：

- 公开读权限
- 管理员写权限

家人作为访客访问时不需要登录，只读取公开数据。

## 管理员登录

当前版本不再使用手机号验证码。

- 管理员登录方式改为：固定用户名 + 密码
- 用户名通过 `VITE_ADMIN_USERNAME` 配置
- 页面上只输入密码
- 登录成功后才会显示新增宠物、编辑宠物和记录体重的入口

## 本地测试步骤

1. 在 LeanCloud 控制台创建应用
2. 在应用里创建一个用户
   - `username` 必须和 `VITE_ADMIN_USERNAME` 一致
   - `password` 由你自己设置
3. 在数据存储里启用两个 class
   - `Pet`
   - `WeightRecord`
4. 把 [`.env.local`](/Users/bytedance/Documents/codex_projects/personal_tools/.env.local) 填成真实值
5. 运行：

```bash
npm run dev
```

6. 浏览器打开 Vite 输出的本地地址后，按下面顺序验证：
   - 不登录时只能看，不能新增
   - 输入管理员密码后能进入可编辑模式
   - 新增宠物
   - 为宠物新增体重记录
   - 刷新页面后数据仍然存在

## 头像方案

为了保持免费和部署简单：

- 头像图片会直接以小型 `data URL` 形式保存在 `Pet.photo_url`
- 不依赖额外对象存储
- 建议优先上传清晰但体积较小的头像图，避免单张图片过大

## 部署

前端可以继续部署到国内静态托管平台。

只需要把这 4 个环境变量同步到部署平台：

- `VITE_LEANCLOUD_APP_ID`
- `VITE_LEANCLOUD_APP_KEY`
- `VITE_LEANCLOUD_SERVER_URL`
- `VITE_ADMIN_USERNAME`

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

- 项目已经从“访客只读 + 管理员手机号登录可写”切换到“访客只读 + 管理员密码登录可写”
- 默认数据后端已经切到 LeanCloud
- 头像直接保存在数据库文档里，不依赖对象存储
- 手机端布局已经针对单手操作和纵向滚动做了收紧
- jsdom 测试里仍会看到 Recharts 的宽高 warning，但不会阻塞测试通过
- 生产构建仍有 chunk size warning，但当前不会阻塞产物生成
