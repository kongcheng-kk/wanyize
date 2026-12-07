# 接口文档（学号-姓名-interface）

> 项目：菜鸟驿站（模仿与制作）——《高级网页设计 I》三级项目
> 作者：万逸泽　学号：24001010412　班级：24004　时间：2026-12-07
> 后端：Node.js + Express 4 + SQLite（better-sqlite3）
> 基地址：`http://localhost:3000`（所有接口以 `/api` 开头）

---

## 一、通用约定

### 1. 统一响应格式

所有接口返回 JSON，结构统一为：

```json
{ "code": 0, "message": "ok", "data": { } }
```

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `code` | number | 业务码，`0` 表示成功；非 0 表示失败 |
| `message` | string | 提示信息，成功时为 `ok` 或具体提示 |
| `data` | object / null | 业务数据，失败时为 `null` |

### 2. 状态码约定

| code | HTTP | 含义 | 典型场景 |
| --- | --- | --- | --- |
| 0 | 200 | 成功 | — |
| 400 | 400 | 参数错误 | 缺少必填项、格式不正确 |
| 401 | 401 | 未登录 | 未携带 token、token 过期 |
| 403 | 403 | 无权限 | 普通用户访问后台接口、账号被禁用 |
| 404 | 404 | 资源不存在 | id 不存在、接口路径错误 |
| 409 | 409 | 冲突 | 用户名已被占用、唯一字段重复 |
| 500 | 500 | 服务器内部错误 | 未捕获异常 |
| 502 | 502 | 大模型调用失败 | 上游返回错误或网络异常 |
| 503 | 503 | 大模型未配置 | `.env` 未填写密钥 |

### 3. 鉴权方式

登录成功后返回 JWT `token`，之后需要在请求头携带：

```http
Authorization: Bearer <token>
```

- 需要登录的接口：`/api/parcels/mine`、`POST /api/parcels`、`/api/auth/me`、`PUT /api/auth/profile`、`PUT /api/auth/password`、`/api/comments`（POST）、`/api/favorites/*`
- 需要管理员的接口：`/api/admin/*`（未登录 401，非管理员 403）
- 可选登录的接口：`/api/llm/chat`（带 token 时会把该用户的包裹信息作为上下文）

### 4. 分页参数

列表类接口统一使用 `page`（从 1 开始，默认 1）与 `size`（默认 8，最大 50），返回：

```json
{ "list": [], "total": 48, "page": 1, "size": 8, "totalPages": 6 }
```

---

## 二、接口清单总览（27 个）

| 序号 | 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- | --- |
| 1 | GET | `/api/health` | 健康检查 | 无 |
| 2 | GET | `/api/companies` | 快递公司列表（分类） | 无 |
| 3 | GET | `/api/companies/:id` | 快递公司详情 | 无 |
| 4 | GET | `/api/parcels` | 包裹列表（分页 / 筛选） | 无 |
| 5 | GET | `/api/parcels/search` | 包裹搜索（关键词 + 分页） | 无 |
| 6 | GET | `/api/parcels/track` | 查件（运单号 / 手机号） | 无 |
| 7 | GET | `/api/parcels/mine` | 我的包裹 | 登录 |
| 8 | GET | `/api/parcels/:id` | 包裹详情（含评价、时间轴、相关推荐） | 无 |
| 9 | POST | `/api/parcels` | 寄件下单 | 登录 |
| 10 | POST | `/api/auth/register` | 注册 | 无 |
| 11 | POST | `/api/auth/login` | 登录 | 无 |
| 12 | GET | `/api/auth/me` | 当前登录用户 | 登录 |
| 13 | PUT | `/api/auth/profile` | 修改个人资料 | 登录 |
| 14 | PUT | `/api/auth/password` | 修改密码 | 登录 |
| 15 | GET | `/api/comments` | 评价列表（含平均分） | 无 |
| 16 | POST | `/api/comments` | 提交评价 | 登录 |
| 17 | GET | `/api/favorites` | 我的收藏 | 登录 |
| 18 | POST | `/api/favorites` | 加入收藏 | 登录 |
| 19 | DELETE | `/api/favorites/:parcelId` | 取消收藏 | 登录 |
| 20 | GET | `/api/admin/stats/overview` | 仪表盘统计（图表数据来源） | 管理员 |
| 21 | GET | `/api/admin/:entity` | 后台实体列表（搜索 + 分页） | 管理员 |
| 22 | GET | `/api/admin/:entity/:id` | 后台实体详情 | 管理员 |
| 23 | POST | `/api/admin/:entity` | 后台新增 | 管理员 |
| 24 | PUT | `/api/admin/:entity/:id` | 后台修改 | 管理员 |
| 25 | DELETE | `/api/admin/:entity/:id` | 后台删除 | 管理员 |
| 26 | GET | `/api/llm/status` | 大模型配置状态 | 无 |
| 27 | POST | `/api/llm/chat` | AI 客服问答 | 可选登录 |

> `:entity` 取值：`parcels`（包裹）、`companies`（快递公司）、`users`（用户）、`comments`（评价）。

---

## 三、接口明细

### 1. 健康检查

- **方法 / 路径**：`GET /api/health`
- **请求参数**：无
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": { "status": "up", "time": "2026-12-07T07:42:26.762Z" }
}
```

---

### 2. 快递公司列表（分类）

- **方法 / 路径**：`GET /api/companies`
- **用途**：首页"合作快递公司"、列表页 Tab 分类、寄件页下拉框
- **请求参数**：无
- **响应字段**：`wan_parcel_count` 为该公司在库包裹数量（子查询实时统计）
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_id": 1,
        "wan_name": "顺丰速运",
        "wan_code": "SF",
        "wan_logo": "",
        "wan_phone": "95538",
        "wan_desc": "顺丰速运，国内直营时效件标杆，次日达覆盖全国主要城市。",
        "wan_sort": 1,
        "wan_parcel_count": 9
      }
    ],
    "total": 8
  }
}
```

---

### 3. 快递公司详情

- **方法 / 路径**：`GET /api/companies/:id`
- **路径参数**：`id`（公司主键，正整数）
- **失败**：`id` 非法 → `400 参数 id 无效`；不存在 → `404 快递公司不存在`
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "company": {
      "wan_id": 1, "wan_name": "顺丰速运", "wan_code": "SF", "wan_logo": "",
      "wan_phone": "95538", "wan_desc": "顺丰速运，国内直营时效件标杆，次日达覆盖全国主要城市。",
      "wan_sort": 1, "wan_parcel_count": 9
    }
  }
}
```

---

### 4. 包裹列表（分页 + 筛选）

- **方法 / 路径**：`GET /api/parcels`
- **用途**：列表页、首页"最新入库包裹"
- **查询参数**：

| 参数 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `page` | number | 否 | 1 | 页码 |
| `size` | number | 否 | 8 | 每页条数（1–50） |
| `companyId` | number | 否 | — | 按快递公司筛选 |
| `status` | string | 否 | — | 按状态筛选：`pending` / `picked` / `shipping` / `returning` |
| `userId` | number | 否 | — | 按用户筛选 |

- **排序**：入库时间倒序
- **响应示例**（`GET /api/parcels?page=1&size=1`）：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_id": 46,
        "wan_tracking_no": "SF000020261698",
        "wan_company_id": 1,
        "wan_user_id": 3,
        "wan_receiver_name": "张伟",
        "wan_receiver_phone": "13910203040",
        "wan_pickup_code": "02-07-2702",
        "wan_cabinet": "C-03-08",
        "wan_status": "picked",
        "wan_weight": 11.1,
        "wan_size": "大件（5-20kg）",
        "wan_origin": "湖北省武汉市",
        "wan_cover": "parcel7.jpg",
        "wan_remark": "",
        "wan_in_time": "2026-12-07 14:58:00",
        "wan_out_time": "2026-12-08 16:58:00",
        "wan_created_at": "2026-12-06 08:58:00",
        "wan_company_name": "顺丰速运",
        "wan_company_code": "SF",
        "wan_company_phone": "95538",
        "wan_username": "zhangwei"
      }
    ],
    "total": 48,
    "page": 1,
    "size": 1,
    "totalPages": 48
  }
}
```

---

### 5. 包裹搜索

- **方法 / 路径**：`GET /api/parcels/search`
- **用途**：搜索结果页（`search.html?kw=顺丰`）
- **查询参数**：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `kw` | string | 是 | 关键词，匹配运单号 / 收件人 / 手机号 / 寄件地 / 快递公司 / 货架号 |
| `page` | number | 否 | 页码，默认 1 |
| `size` | number | 否 | 每页条数，默认 8 |

- **失败**：`kw` 为空 → `400 请输入搜索关键词`
- **响应示例**（`GET /api/parcels/search?kw=顺丰&page=1&size=3`）：

```json
{
  "code": 0,
  "message": "ok",
  "data": { "list": [ { "wan_id": 46, "wan_tracking_no": "SF000020261698", "wan_company_name": "顺丰速运" } ], "total": 9, "page": 1, "size": 3, "totalPages": 3, "kw": "顺丰" }
}
```

---

### 6. 查件（运单号 / 手机号）

- **方法 / 路径**：`GET /api/parcels/track`
- **用途**：首页查件条
- **查询参数**：`no`（必填，运单号或收件人手机号，精确匹配，最多返回 20 条）
- **失败**：`no` 为空 → `400 请输入运单号或手机号`
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": { "list": [ { "wan_id": 46, "wan_tracking_no": "SF000020261698", "wan_pickup_code": "02-07-2702", "wan_cabinet": "C-03-08", "wan_status": "picked" } ], "total": 1, "no": "SF000020261698" }
}
```

---

### 7. 我的包裹

- **方法 / 路径**：`GET /api/parcels/mine`
- **鉴权**：需要登录
- **查询参数**：`page`、`size`、`status`（可选，按状态筛选）
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": { "list": [ { "wan_id": 45, "wan_tracking_no": "YTO000020261685", "wan_receiver_name": "万逸泽", "wan_status": "picked", "wan_pickup_code": "01-06-2665", "wan_cabinet": "C-01-02", "wan_in_time": "2026-12-07 09:45:00" } ], "total": 6, "page": 1, "size": 8, "totalPages": 1 }
}
```

---

### 8. 包裹详情

- **方法 / 路径**：`GET /api/parcels/:id`
- **用途**：详情页（`detail.html?id=3`，URL 传参后按 id 加载）
- **路径参数**：`id`（包裹主键）
- **响应字段**：
  - `parcel`：包裹完整信息（含快递公司、用户名）
  - `comments`：该包裹的评价列表
  - `related`：同快递公司的 4 条相关包裹
  - `track`：物流时间轴（按下单 → 入库 → 取件/退回的时间升序）
- **失败**：`id` 非法 → `400`；不存在 → `404 包裹不存在`
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "parcel": { "wan_id": 1, "wan_tracking_no": "JD000020261113", "wan_company_name": "京东物流", "wan_receiver_name": "张伟", "wan_cabinet": "A-01-02", "wan_pickup_code": "02-02-1037", "wan_status": "pending", "wan_cover": "parcel2.jpg", "wan_origin": "浙江省杭州市" },
    "comments": [
      { "wan_id": 1, "wan_rating": 5, "wan_content": "取件很方便，扫码就能取，驿站小哥态度好。", "wan_reply": "", "wan_created_at": "2026-11-25 09:00:00", "wan_username": "wanyize", "wan_realname": "万逸泽" }
    ],
    "related": [ { "wan_id": 13, "wan_tracking_no": "JD000020261672", "wan_status": "pending" } ],
    "track": [
      { "wan_time": "2026-11-20 07:13:00", "wan_text": "包裹已下单，等待揽收" },
      { "wan_time": "2026-11-21 13:13:00", "wan_text": "包裹已到达驿站，存放于 A-01-02 货架" }
    ]
  }
}
```

---

### 9. 寄件下单

- **方法 / 路径**：`POST /api/parcels`
- **鉴权**：需要登录
- **请求体**（`application/json`）：

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `companyId` | number | 是 | 快递公司 id |
| `receiverName` | string | 是 | 收件人姓名 |
| `receiverPhone` | string | 是 | 收件人手机号（`/^1[3-9]\d{9}$/`） |
| `origin` | string | 是 | 寄件地 |
| `weight` | number | 否 | 重量（kg），默认 1 |
| `size` | string | 否 | 包裹规格，默认 `中件（1-5kg）` |
| `remark` | string | 否 | 备注 |

- **服务端行为**：自动生成运单号（公司编码 + 12 位时间戳）、取件码（`01-02-1037` 形式）、货架号（`A-01-02` 形式），状态固定为 `pending`
- **响应示例**：

```json
{
  "code": 0,
  "message": "寄件下单成功",
  "data": { "parcel": { "wan_id": 49, "wan_tracking_no": "SF1796643219876", "wan_pickup_code": "05-12-4831", "wan_cabinet": "C-02-06", "wan_status": "pending" } }
}
```

---

### 10. 注册

- **方法 / 路径**：`POST /api/auth/register`
- **请求体**：

| 字段 | 类型 | 必填 | 校验规则 |
| --- | --- | --- | --- |
| `username` | string | 是 | `/^[a-zA-Z][a-zA-Z0-9_]{3,19}$/`（字母开头，4–20 位） |
| `password` | string | 是 | 不少于 6 位，服务端用 bcrypt（cost=10）加密存储 |
| `phone` | string | 是 | `/^1[3-9]\d{9}$/` |
| `realname` | string | 否 | 真实姓名 |
| `email` | string | 否 | 邮箱格式 |

- **失败**：格式错误 → `400`；用户名已存在 → `409 用户名已被占用，请更换`
- **响应示例**：

```json
{
  "code": 0,
  "message": "注册成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "wan_id": 12, "wan_username": "wan_new", "wan_realname": "新用户", "wan_phone": "13800001111", "wan_email": "", "wan_address": "", "wan_role": "user" }
  }
}
```

---

### 11. 登录

- **方法 / 路径**：`POST /api/auth/login`
- **请求体**：`username`、`password`
- **失败**：账号或密码错误 → `401 用户名或密码错误`；账号被禁用 → `403 账号已被禁用，请联系管理员`
- **响应示例**：

```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "wan_id": 1,
      "wan_username": "wan_admin",
      "wan_realname": "万逸泽",
      "wan_phone": "13841100412",
      "wan_email": "wanyize@wan-station.cn",
      "wan_address": "辽宁省大连市甘井子区软件园路 8 号",
      "wan_role": "admin"
    }
  }
}
```

> 响应中**不包含** `wan_password` 字段。

---

### 12. 当前登录用户

- **方法 / 路径**：`GET /api/auth/me`
- **鉴权**：需要登录
- **响应示例**：

```json
{ "code": 0, "message": "ok", "data": { "user": { "wan_id": 1, "wan_username": "wan_admin", "wan_role": "admin", "wan_status": 1 } } }
```

---

### 13. 修改个人资料

- **方法 / 路径**：`PUT /api/auth/profile`
- **鉴权**：需要登录
- **请求体**：`realname`、`phone`、`email`、`address`（均为可选，传哪个改哪个）
- **响应示例**：

```json
{ "code": 0, "message": "资料已保存", "data": { "user": { "wan_id": 2, "wan_username": "wanyize", "wan_realname": "万逸泽", "wan_phone": "13841100412" } } }
```

---

### 14. 修改密码

- **方法 / 路径**：`PUT /api/auth/password`
- **鉴权**：需要登录
- **请求体**：`oldPassword`（原密码）、`newPassword`（不少于 6 位）
- **失败**：原密码错误 → `400 原密码不正确`
- **响应示例**：

```json
{ "code": 0, "message": "密码修改成功", "data": null }
```

---

### 15. 评价列表

- **方法 / 路径**：`GET /api/comments`
- **用途**：首页"用户评价"、详情页评价区
- **查询参数**：`parcelId`（可选，按包裹过滤）、`size`（默认 8，最大 50）
- **响应字段**：`avgRating` 为平均评分（保留 1 位小数）
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_id": 16, "wan_parcel_id": 46, "wan_user_id": 8, "wan_rating": 5,
        "wan_content": "客服回复很快，问题当天就解决了。", "wan_reply": "",
        "wan_created_at": "2026-12-05 09:00:00",
        "wan_username": "sunli", "wan_realname": "孙丽", "wan_tracking_no": "SF000020261698"
      }
    ],
    "total": 16,
    "avgRating": 4.3
  }
}
```

---

### 16. 提交评价

- **方法 / 路径**：`POST /api/comments`
- **鉴权**：需要登录
- **请求体**：

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `parcelId` | number | 是 | 包裹 id |
| `rating` | number | 否 | 1–5 星，默认 5 |
| `content` | string | 是 | 评价内容，不少于 5 个字 |

- **响应示例**：

```json
{
  "code": 0,
  "message": "评价提交成功",
  "data": { "comment": { "wan_id": 17, "wan_parcel_id": 1, "wan_rating": 5, "wan_content": "取件很方便，服务很好！", "wan_username": "wanyize" } }
}
```

---

### 17. 我的收藏

- **方法 / 路径**：`GET /api/favorites`
- **鉴权**：需要登录
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_fav_id": 1, "wan_fav_time": "2026-11-21 09:00:00",
        "wan_id": 1, "wan_tracking_no": "JD000020261113", "wan_receiver_name": "张伟",
        "wan_status": "pending", "wan_cabinet": "A-01-02", "wan_pickup_code": "02-02-1037",
        "wan_in_time": "2026-11-21 13:13:00", "wan_cover": "parcel2.jpg",
        "wan_company_name": "京东物流", "wan_company_code": "JD"
      }
    ],
    "total": 4
  }
}
```

---

### 18. 加入收藏

- **方法 / 路径**：`POST /api/favorites`
- **鉴权**：需要登录
- **请求体**：`parcelId`（必填）
- **说明**：使用 `INSERT OR IGNORE`，重复收藏不会报错
- **响应示例**：

```json
{ "code": 0, "message": "已加入收藏", "data": { "parcelId": 12 } }
```

---

### 19. 取消收藏

- **方法 / 路径**：`DELETE /api/favorites/:parcelId`
- **鉴权**：需要登录
- **响应示例**：

```json
{ "code": 0, "message": "已取消收藏", "data": { "parcelId": 12 } }
```

---

### 20. 仪表盘统计（图表数据来源）

- **方法 / 路径**：`GET /api/admin/stats/overview`
- **鉴权**：管理员
- **用途**：后台仪表盘 4 个 ECharts 图表 + 4 个 KPI 卡片的数据来源
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "totals": {
      "wan_parcel_total": 48, "wan_parcel_pending": 20, "wan_parcel_picked": 14,
      "wan_user_total": 11, "wan_company_total": 8, "wan_comment_total": 16, "wan_comment_avg": 4.3
    },
    "byCompany": [
      { "wan_name": "顺丰速运", "wan_count": 9 },
      { "wan_name": "中通快递", "wan_count": 8 },
      { "wan_name": "圆通速递", "wan_count": 7 },
      { "wan_name": "韵达快递", "wan_count": 6 },
      { "wan_name": "申通快递", "wan_count": 6 },
      { "wan_name": "京东物流", "wan_count": 5 },
      { "wan_name": "邮政 EMS", "wan_count": 4 },
      { "wan_name": "极兔速递", "wan_count": 3 }
    ],
    "byStatus": [
      { "wan_status": "pending", "wan_count": 20, "wan_label": "待取件" },
      { "wan_status": "picked", "wan_count": 14, "wan_label": "已取件" },
      { "wan_status": "returning", "wan_count": 7, "wan_label": "退回中" },
      { "wan_status": "shipping", "wan_count": 7, "wan_label": "派送中" }
    ],
    "byDay": [
      { "wan_day": "2026-12-01", "wan_count": 3 },
      { "wan_day": "2026-12-02", "wan_count": 4 },
      { "wan_day": "2026-12-03", "wan_count": 3 },
      { "wan_day": "2026-12-04", "wan_count": 4 },
      { "wan_day": "2026-12-05", "wan_count": 4 },
      { "wan_day": "2026-12-06", "wan_count": 5 },
      { "wan_day": "2026-12-07", "wan_count": 5 }
    ],
    "byRating": [
      { "wan_rating": 5, "wan_count": 8 },
      { "wan_rating": 4, "wan_count": 4 },
      { "wan_rating": 3, "wan_count": 4 }
    ]
  }
}
```

---

### 21. 后台实体列表（搜索 + 分页）

- **方法 / 路径**：`GET /api/admin/:entity`
- **鉴权**：管理员
- **路径参数**：`entity` ∈ `parcels` | `companies` | `users` | `comments`
- **查询参数**：

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `page` | number | 页码，默认 1 |
| `size` | number | 每页条数，默认 8，最大 50 |
| `kw` | string | 搜索关键词（各实体可搜索字段见下表） |
| `status` | string | 仅 `parcels` 支持，按包裹状态筛选 |

| entity | 可搜索字段 | 默认排序 |
| --- | --- | --- |
| `parcels` | 运单号、收件人、手机号、货架号、寄件地 | 入库时间倒序 |
| `companies` | 公司名称、编码、电话、简介 | 排序权重升序 |
| `users` | 用户名、真实姓名、手机号、邮箱 | id 升序 |
| `comments` | 评价内容、驿站回复 | id 倒序 |

- **响应示例**（`GET /api/admin/users?page=1&size=1`）：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "list": [
      {
        "wan_id": 1, "wan_username": "wan_admin", "wan_realname": "万逸泽",
        "wan_phone": "13841100412", "wan_email": "wanyize@wan-station.cn",
        "wan_address": "辽宁省大连市甘井子区软件园路 8 号",
        "wan_role": "admin", "wan_status": 1, "wan_created_at": "2026-12-07 15:48:08",
        "wan_parcel_count": 0
      }
    ],
    "total": 11, "page": 1, "size": 1, "totalPages": 11, "kw": ""
  }
}
```

> 用户列表**不返回** `wan_password`。

---

### 22. 后台实体详情

- **方法 / 路径**：`GET /api/admin/:entity/:id`
- **鉴权**：管理员
- **响应示例**：

```json
{ "code": 0, "message": "ok", "data": { "row": { "wan_id": 1, "wan_username": "wan_admin", "wan_role": "admin", "wan_status": 1 } } }
```

---

### 23. 后台新增

- **方法 / 路径**：`POST /api/admin/:entity`
- **鉴权**：管理员
- **请求体**：按实体字段白名单提交，只写入白名单内的字段（防止越权写入）

| entity | 必填字段 | 可写字段 |
| --- | --- | --- |
| `parcels` | `wan_tracking_no`、`wan_company_id`、`wan_receiver_name`、`wan_receiver_phone` | 运单号、快递公司、收件人、手机号、取件码、货架号、状态、重量、规格、寄件地、封面、备注、入库时间、取件时间 |
| `companies` | `wan_name`、`wan_code` | 名称、编码、logo、电话、简介、排序、状态 |
| `users` | `wan_username`（另需 `wan_password` ≥ 6 位） | 用户名、密码（bcrypt 加密）、真实姓名、手机号、邮箱、地址、角色、状态 |
| `comments` | `wan_parcel_id`、`wan_user_id`、`wan_content` | 包裹 id、用户 id、评分、内容、驿站回复 |

- **响应示例**：

```json
{ "code": 0, "message": "新增成功", "data": { "row": { "wan_id": 49, "wan_tracking_no": "TEST1796643219876", "wan_status": "pending" } } }
```

---

### 24. 后台修改

- **方法 / 路径**：`PUT /api/admin/:entity/:id`
- **鉴权**：管理员
- **请求体**：需要修改的字段（白名单内），未传的字段保持不变
- **响应示例**：

```json
{ "code": 0, "message": "修改成功", "data": { "row": { "wan_id": 49, "wan_status": "picked", "wan_remark": "接口自测已修改" } } }
```

---

### 25. 后台删除

- **方法 / 路径**：`DELETE /api/admin/:entity/:id`
- **鉴权**：管理员
- **响应示例**：

```json
{ "code": 0, "message": "删除成功", "data": { "id": 49 } }
```

---

### 26. 大模型配置状态

- **方法 / 路径**：`GET /api/llm/status`
- **用途**：AI 客服页顶部状态标签（"在线 · 模型 qwen-plus" / "未配置大模型密钥"）
- **说明**：只返回是否已配置、模型名与域名，**不返回密钥**
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": { "configured": true, "model": "qwen-plus", "baseUrl": "https://dashscope.aliyuncs.com" }
}
```

---

### 27. AI 客服问答（大模型调用）

- **方法 / 路径**：`POST /api/llm/chat`
- **鉴权**：可选（带 token 时会注入该用户的最近 6 条包裹信息作为上下文）
- **请求体**：

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `question` | string | 是 | 用户问题，1–200 字 |
| `history` | array | 否 | 最近对话历史，最多取后 6 条，元素为 `{ role, content }` |

- **服务端行为**：
  1. 读取 `backend/.env` 中的 `WAN_LLM_BASE_URL`、`WAN_LLM_API_KEY`、`WAN_LLM_MODEL`；
  2. 拼接 system 提示词（客服角色 + 驿站实时数据 + 用户包裹）；
  3. 使用 `fetch` 调用 `${BASE_URL}/chat/completions`（OpenAI 兼容协议，`temperature=0.6`，`max_tokens=600`）；
  4. 返回模型回答，**密钥全程不出后端**。
- **失败**：未配置 → `503`；上游报错 → `502 大模型调用失败（HTTP xxx）`
- **响应示例**：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "answer": "您好！您有一件顺丰包裹 SF000020261698 已到驿站，取件码 02-07-2702，存放在 C-03-08 货架，营业时间 08:00-21:00，请携带取件码前往取件。",
    "model": "qwen-plus",
    "usage": { "prompt_tokens": 412, "completion_tokens": 68, "total_tokens": 480 }
  }
}
```

---

## 四、鉴权拦截验证

| 场景 | 请求 | 期望结果 |
| --- | --- | --- |
| 未登录访问后台接口 | `GET /api/admin/parcels`（无 token） | `401 未登录，请先登录` |
| 普通用户访问后台接口 | `GET /api/admin/parcels`（普通用户 token） | `403 无管理员权限` |
| 未登录访问个人数据 | `GET /api/parcels/mine`（无 token） | `401 未登录，请先登录` |
| token 过期或伪造 | 任意需登录接口 | `401 登录状态已过期，请重新登录` |

前端 `wan.request()` 统一拦截 `code === 401`：清空本地登录态并跳转 `login.html`；后台页面加载时由 `wanAdminGuard()` 校验 token 与 `wan_role === 'admin'`，不通过直接跳转 `admin/login.html`。
