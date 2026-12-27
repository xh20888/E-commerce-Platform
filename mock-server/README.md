# 本地 mock API

后台管理和商城前台共用的商品/类型数据服务。项目没有引入数据库或第三方依赖，只使用 Node.js 内置模块，商品变更会通过 SSE 实时通知商城前台。

## 启动

```bash
node mock-server/server.js
```

默认监听 `http://127.0.0.1:3000`，可通过环境变量 `PORT`、`HOST` 调整。仓库根目录的 `npm run dev` 会自动先启动该服务。

- 初始商品和商品类型来自 `ebusiness-admin/src/mock/products.js`、`ebusiness-admin/src/mock/categories.js`。
- 运行数据保存在 `mock-server/data/catalog.json`，首次启动时自动生成；该文件不纳入版本管理。
- 删除 `mock-server/data/catalog.json` 后重启服务会重新使用初始数据。

## 接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/health` | 健康检查，返回当前数据版本 |
| `GET` | `/api/products` | 商品分页列表，支持 `keyword`、`categoryId`、`status`、`page`、`pageSize` |
| `POST` | `/api/products` | 新增商品 |
| `PUT` | `/api/products/:id` | 编辑商品 |
| `DELETE` | `/api/products/:id` | 删除商品 |
| `POST` | `/api/products/reset` | 恢复初始商品数据 |
| `GET` | `/api/categories` | 商品类型列表，支持 `keyword`；每项带 `productCount` |
| `POST` | `/api/categories` | 新增类型 |
| `PUT` | `/api/categories/:id` | 编辑类型 |
| `DELETE` | `/api/categories/:id` | 删除类型；类型下仍有商品时返回 `409` |
| `POST` | `/api/categories/reset` | 恢复初始类型数据 |
| `GET` | `/api/catalog` | 商城目录，支持 `status=on`；返回类型、商品和版本号 |
| `GET` | `/api/catalog/stream` | SSE 订阅商品目录变更 |

商品编辑请求的核心字段：`name`、`categoryId`、`price`、`stock`、`status`（`on` / `off`）、`description`。商品分页响应结构为 `{ list, total, page, pageSize }`；错误响应结构为 `{ message }`。

商品数据中还保存了前台展示字段：`subtitle`、`originalPrice`、`rating`、`reviews`、`tag`、`color`、`image`、`specs`。后台新增商品时会自动补齐默认值，编辑时保留这些字段。

## SSE 事件

连接 `/api/catalog/stream` 后，服务会发送：

```text
event: connected
data: {"version":0}

event: catalog-changed
data: {"version":1}
```

任意商品或类型的新增、修改、删除、恢复都会广播 `catalog-changed`。商城收到事件后重新请求 `/api/catalog?status=on`，因此首页、列表和详情能自动更新。


## 订单接口

- `GET /api/orders`：分页查询订单，支持 `keyword`、`status`、`page`、`pageSize`。
- `POST /api/orders`：创建订单。
- `GET /api/orders/:id`：查询订单详情。
- `PUT /api/orders/:id`：更新订单状态。
- `DELETE /api/orders/:id`：删除订单。
- `POST /api/orders/reset`：清空订单。
- 订单数据保存在 `mock-server/data/orders.json`，服务重启后仍保留。
