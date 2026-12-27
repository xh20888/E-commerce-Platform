# 电子商务平台前端

基于 Vue 3 的电子商务平台前端项目，包含后台管理系统、商城前台两个独立工程和一个本地 mock API 服务。后台修改商品或商品类型后，商城前台会通过 SSE 实时更新，无需刷新页面。

## 项目结构

```text
ecommerce-frontend/
├─ ebusiness-admin/     # 后台管理项目，Vite 构建
├─ ebusiness-before/    # 商城前台项目，Vue CLI 构建
├─ mock-server/         # 本地 mock API，商品/类型/订单数据与 SSE 推送
├─ scripts/             # 一键启动脚本
├─ docs/                # 设计文档（待补充）
└─ README.md
```

## 环境要求

- Node.js 20.19 或更高版本（当前使用 Node.js 24）
- npm

## 安装依赖

两个前端项目需要分别安装依赖；mock API 使用 Node.js 内置模块，无需额外安装依赖：

```bash
cd ebusiness-admin
npm install

cd ../ebusiness-before
npm install
```

## 本地启动

### 一键启动（推荐）

在仓库根目录执行：

```bash
npm run dev
```

脚本会依次启动：

- 本地 mock API：<http://127.0.0.1:3000>
- 后台管理：<http://localhost:5173>
- 商城前台：<http://localhost:8080>

按 `Ctrl+C` 可以一次停止三个服务。

### 分别启动

```bash
# 终端 1：mock API
node mock-server/server.js

# 终端 2：后台管理
cd ebusiness-admin
npm run dev

# 终端 3：商城前台
cd ebusiness-before
npm run serve
```

默认访问地址：后台 <http://localhost:5173>，商城 <http://localhost:8080>。

## 商品数据联动

- 后台商品与类型的新增、编辑、删除、上下架都会请求 `/api`；`ebusiness-admin` 和 `ebusiness-before` 的开发服务器会把 `/api` 代理到 `http://127.0.0.1:3000`。
- 商品和类型数据由 `mock-server` 维护，并持久化到 `mock-server/data/catalog.json`（首次启动自动生成）。
- 商城启动时拉取所有在售商品，同时订阅 `/api/catalog/stream` 的 SSE 事件。后台发生商品或类型变更后，首页、商品列表、商品详情、购物车中的失效商品会自动同步。
- 订单由本地 mock API 统一创建、查询和更新，并持久化到 `mock-server/data/orders.json`；商城购物车、收藏和登录状态仍保存在浏览器 localStorage 中。
- 生产部署时，需要把 `/api` 反向代理到 mock API，或分别通过环境变量 `VITE_API_BASE`（后台）和 `VUE_APP_API_BASE`（商城）指向 API 地址；也可以把 `mock-server` 替换为真实后端，只要保持上述接口结构即可。

## 构建

```bash
# 后台管理
npm run build:admin

# 商城前台
npm run build:shop
```

也可以分别进入两个项目执行 `npm run build`。

## 当前阶段

- 两个前端项目已接入本地 mock API，可独立启动和构建
- 后台管理已完成管理员登录、类型管理、商品管理、订单管理、销量统计和订单统计页面
- 后台商品/类型数据与商城商品目录已打通，后台修改后会实时同步到商城前台
- 订单通过共享 Mock API 持久化；购物车、收藏和登录状态仍使用浏览器 localStorage
- 后台演示账号：`admin`，密码：`123456`；未登录访问后台会跳转到登录页
- 商城前台页面与本地演示交互已完成

## 页面路由

### 后台管理

- `/login` 管理员登录
- `/categories` 类型管理
- `/products` 商品管理
- `/orders` 订单管理
- `/stats/sales` 销量统计
- `/stats/orders` 订单统计

### 商城前台

- `/` 首页
- `/products` 商品列表
- `/products/:id` 商品详情
- `/login` 登录
- `/register` 注册
- `/cart` 购物车
- `/checkout` 确认订单
- `/orders` 我的订单
- `/orders/:id` 订单详情
- `/favorites` 我的收藏
- `/profile` 个人信息
