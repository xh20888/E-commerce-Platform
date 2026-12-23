# AURORA 霓光集 · 商城前台

基于原仓库 `ebusiness-before` Vue 3 + Vue Router 工程进行的前台功能实现。后台 `ebusiness-admin` 不在本次改动范围内。

## 启动

需要 Node.js 16+（推荐 18/20）与 npm。

```bash
cd ebusiness-before
npm install          # 首次运行必须执行，安装依赖
npm run serve        # 启动开发服务器
```

浏览器打开 `http://localhost:8080`。修改 `src/` 下文件后页面自动热更新。

生产构建：

```bash
npm run build
```

产物在 `dist/`，是纯静态文件，可用任意静态服务器托管（例如 `npx serve dist`）。

> 若 `npm run serve` 报 `vue-cli-service: Permission denied`：这是压缩包解压后
> `node_modules/.bin` 丢失可执行位导致的，执行 `chmod +x node_modules/.bin/*`，
> 或直接删掉 `node_modules` 重新 `npm install`。

## 背景替换说明

背景已替换为「界面图谱」玻璃拟态页面提取的**雪山日出 / 极光天空**背景。

涉及文件：

| 文件 | 作用 |
| --- | --- |
| `src/assets/styles/glassmorphism-bg.jpg` | 主背景图（已含蓝灰渐变叠加，2× 高清竖版） |
| `src/assets/styles/mountains-original.webp` | 站点原始素材（1600×533 横图），备选 |
| `src/assets/styles/main.css` | 末尾「背景替换 · Glassmorphism 山景主题」覆盖块，含背景、玻璃材质与浅色文字适配 |
| `src/App.vue` | 移除原深色主题的 3 个氛围光斑 |
| `src/views/Home.vue` 等 | 少量 scoped / 内联文字颜色改为深色，保证浅底可读 |

背景核心样式（在 `main.css` 末尾）：

```css
.store-app {
  background: linear-gradient(rgba(237,243,247,.24),rgba(237,243,247,.14)),
              url('./glassmorphism-bg.jpg') center 30% / cover fixed no-repeat,
              linear-gradient(#19395b,#152b4e);
}
```

- `fixed` 让长页面滚动时背景不拉伸；手机端自动改为滚动。
- **换回原深色主题**：删除 `main.css` 末尾整个覆盖块，并在 `App.vue` 中恢复 `.ambient` 三个 div。
- **改用原始横图**：把 `.store-app` 的背景换成 `main.css` 末尾注释里给出的备选写法。

## 页面路由

| 路由 | 页面 | 已实现功能 |
| --- | --- | --- |
| `/` | 首页 | 主视觉、分类入口、人气商品推荐 |
| `/products` | 商品列表 | 搜索、分类筛选、价格区间、排序 |
| `/products/:id` | 商品详情 | 商品信息、数量调整、加入购物车、收藏 |
| `/login` | 登录 | 本地演示登录状态 |
| `/register` | 注册 | 表单校验、本地账户注册 |
| `/cart` | 购物车 | 全选、单选、数量修改、移除、合计 |
| `/checkout` | 确认订单 | 收货信息、提交本地模拟订单 |
| `/orders` | 我的订单 | 订单列表与订单状态 |
| `/orders/:id` | 订单详情 | 收货信息、商品明细、订单金额 |
| `/favorites` | 我的收藏 | 收藏商品列表、取消收藏 |
| `/profile` | 个人信息 | 查看和编辑昵称、电话、邮箱、地址 |

## 设计规范

- 雪山日出 / 极光天空照片背景，叠加 `linear-gradient(#adc3d922,#607c9b44)` 蓝灰渐变与浅色雾化层。
- 玻璃面板填充 `#edf3f7b5`（71% 不透明浅蓝白），`backdrop-filter: blur(18px)`。
- 描边为 `1px #ffffff70`，叠加顶部白色内高光与 22px 圆角。
- 文字改为深蓝 `#213d62`，次要文字 `#4b6488`，直接落在照片上的标题带浅色文字阴影。
- 不支持 `backdrop-filter` 时降级为 `#edf3f7f2` 实色底。
- 布局针对桌面、平板与手机宽度做响应式适配。

## 演示数据说明

此版本以本地 mock 商品数据驱动前端交互。购物车、收藏、账户资料和订单写入浏览器 `localStorage`，刷新后保留。首次登录可输入任意账号和密码作为演示身份；完成注册后可用注册邮箱/手机号与密码登录。订单提交仅生成本地模拟订单，不连接支付、物流或真实用户 API。

商品图片使用 Unsplash 图片 URL，需浏览器可访问外网；图片不可用时商品卡片会显示品牌风格的备用底图。
