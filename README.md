# 家庭宠物体重记录板

一个面向家庭共享的宠物体重看板。

现在的产品形态是：

- 家人打开同一个链接即可查看数据
- 默认访客为只读模式
- 只有管理员手机号登录后才能新增宠物、上传头像、记录体重
- 支持新增更多宠物、头像、总览趋势和单宠物详情
- 手机端是第一优先级，桌面端在此基础上增强展示

## 技术栈

- React + Vite + TypeScript
- 腾讯云 CloudBase
  - 文档型数据库
  - 云存储
  - 静态网站托管
  - 手机号登录 + 匿名访问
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

3. 填写 CloudBase 环境变量

```env
VITE_CLOUDBASE_ENV=你的CloudBase环境ID
VITE_CLOUDBASE_BUCKET=你的默认存储桶名称
VITE_ADMIN_UID=你的管理员UID
```

4. 启动开发环境

```bash
npm run dev
```

## CloudBase 配置

需要准备 1 个 CloudBase 环境，并完成以下资源配置：

- 文档型数据库集合
  - `pets`
  - `weight_records`
- 云存储
  - 使用环境默认存储桶
- 登录方式
  - 开启匿名登录，用于家人只读访问
  - 开启手机号登录，用于管理员登录

### 数据权限建议

当前项目的目标是：

- 访客可读
- 只有管理员可写

因此 CloudBase 规则需要和这个目标保持一致：

- `pets`
  - 允许读取
  - 只允许管理员 `uid` 写入
- `weight_records`
  - 允许读取
  - 只允许管理员 `uid` 写入
- 头像存储桶
  - 允许读取头像
  - 只允许管理员上传或删除

前端也做了管理员写入保护，但真正的权限边界仍然应该落在 CloudBase 规则里。

## 如何获取管理员 UID

`VITE_ADMIN_UID` 用来告诉前端“哪个 CloudBase 用户才是真正的管理员”。

推荐流程：

1. 先在 CloudBase 控制台开启手机号登录
2. 用你的管理员手机号在网页里登录一次
3. 回到 CloudBase 控制台的用户管理，找到这个手机号对应的用户
4. 复制该用户的 `uid`
5. 把它填到 `VITE_ADMIN_UID`

填好之后：

- 你用这个手机号登录，会进入管理员模式
- 其他手机号即使登录成功，也只会被识别成非管理员
- 家人不登录时仍然可以直接查看数据

## 部署

推荐直接部署到 CloudBase 静态网站托管。

构建配置：

- Install Command: `npm install`
- Build Command: `npm run build`
- Output Directory: `dist`

部署环境变量：

- `VITE_CLOUDBASE_ENV`
- `VITE_CLOUDBASE_BUCKET`
- `VITE_ADMIN_UID`

部署完成后：

- 家人可通过同一个公网链接查看
- 只有管理员手机号登录后可编辑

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

- 项目已经从“共享链接直接可写”调整为“访客只读 + 管理员手机号登录可写”
- 数据层会拒绝非管理员写操作，避免只靠 UI 隐藏按钮
- 手机端布局已经针对单手操作和纵向滚动做了收紧
- jsdom 测试里仍会看到 Recharts 的宽高 warning，但不会阻塞测试通过
- 生产构建仍有 chunk size warning，但当前不会阻塞产物生成
