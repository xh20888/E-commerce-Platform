# 电子商务平台前端

基于 Vue 3 的电子商务平台前端项目，包含后台管理系统和商城前台两个独立工程。

## 项目结构

```text
ecommerce-frontend/
├─ ebusiness-admin/     # 后台管理项目，Vite 构建
├─ ebusiness-before/    # 商城前台项目，Vue CLI 构建
├─ docs/                # 设计文档（待补充）
└─ README.md
```

## 环境要求

- Node.js 20.19 或更高版本（当前使用 Node.js 24）
- npm

## 安装依赖

两个项目需要分别安装依赖：

```bash
cd ebusiness-admin
npm install

cd ../ebusiness-before
npm install
```

## 本地启动

### 后台管理

```bash
cd ebusiness-admin
npm run dev
```

默认访问地址：<http://localhost:5173>

### 商城前台

```bash
cd ebusiness-before
npm run serve
```

默认访问地址：<http://localhost:8080>

## 构建

```bash
cd ebusiness-admin
npm run build

cd ../ebusiness-before
npm run build
```

## 当前阶段

阶段 1：工程底座已完成。

- 两个项目已可独立启动和构建
- 已接入 Vue Router、Element Plus
- 后台管理页面、商城前台页面均已建立占位路由
- 页面布局、全局样式和基础组件骨架已就绪
- mock 数据和模拟接口将在后续阶段实现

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
