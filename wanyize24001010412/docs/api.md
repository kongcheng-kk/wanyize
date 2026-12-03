# 接口文档 —— 万逸泽的电影

- 基础地址：`http://localhost:3000/api`
- 数据格式：请求与响应均为 JSON（`Content-Type: application/json`）
- 鉴权方式：登录接口返回 `token`（手写 JWT，HMAC-SHA256 签名，有效期 7 天）；需要登录的接口在请求头携带 `Authorization: Bearer <token>`
- 统一响应结构：`{ "code": 0, "message": "ok", "data": ... }`；`code != 0` 表示失败（400 参数错误 / 401 未登录 / 404 不存在 / 500 服务器错误）

## 一、前台接口（14 个）

### 1. GET /api/movies —— 电影列表（多维筛选 + 排序 + 分页）

| 参数 | 类型 | 说明 |
|---|---|---|
| genre | string | 类型筛选（精确匹配 JSON 数组元素），如 `科幻` |
| region | string | 地区模糊匹配，如 `中国` |
| year | int | 上映年份精确匹配 |
| q | string | 关键词（片名/原名/导演/主演 模糊） |
| is_hot | 1 | 只取热映中影片 |
| sort | string | `rating`（默认，高分）/ `time`（最新）/ `hot`（热度）/ `title`（片名） |
| page | int | 页码，默认 1 |
| pageSize | int | 每页数量，默认 12，最大 48 |

响应 `data`：`{ list: MovieCard[], total, page, pageSize }`，MovieCard 字段：`id, title, original_title, year, director, genre[], rating, rating_count, wish_count, duration, poster, release_date, region, is_hot`

### 2. GET /api/movies/:id —— 电影详情

路径参数 `id` 为电影主键（详情页通过 URL `detail.html?id=` 传入）。

响应 `data` 在 MovieCard 基础上增加：`writers, actors[], synopsis, language, celebrities[{id,name,english_name,profession,photo}], related[MovieCard × 6], review_count, review_avg`

### 3. GET /api/search?q= —— 综合搜索

关键词同时搜索电影（片名/原名/导演/主演/类型）与影人（姓名/外文名/职业）。响应 `data`：`{ movies[], celebrities[] }`

### 4. GET /api/search/suggest?q= —— 搜索联想建议

返回最多 8 条 `{id, title, year, rating}`，供搜索框防抖联想下拉。

### 5. GET /api/ranks/:tab —— 榜单

`tab`：`top`（高分榜）/ `weekly`（一周口碑榜，按评分×log(评价人数) 加权）/ `new`（新片榜，2018 年起）。返回 20 条 `{id,title,year,poster,rating,genre[],director,region,rating_count}`。

### 6. GET /api/movies/:id/reviews —— 电影评论列表

按「有用数 + 时间」排序返回该电影全部评论：`[{id, movie_id, username, rating, title, content, likes, created_at}]`

### 7. POST /api/movies/:id/reviews —— 发表评论 🔒需用户登录

请求体：`{ "rating": 8.5, "title": "标题选填", "content": "评论内容（5-600字）" }`

### 8. POST /api/reviews/:id/like —— 评论点赞

点赞数 +1，返回 `{ likes }`（前端做乐观更新）。

### 9. POST /api/auth/register —— 注册

请求体：`{ "username": "3-16位字母数字下划线或中文", "password": "≥6位" }`。成功返回 `token`（注册即登录）。用户名重复返回 400。

### 10. POST /api/auth/login —— 登录

请求体：`{ "username": "...", "password": "..." }`。成功返回 `{ token, username }`。

### 11. GET /api/auth/me —— 当前用户信息 🔒

返回 `{ id, username, signature, created_at }`。

### 12. PUT /api/auth/me —— 更新个性签名 🔒

请求体：`{ "signature": "一句话签名（≤60字）" }`

### 13. GET /api/celebrities 与 GET /api/celebrities/:id —— 影人列表 / 详情

列表支持 `?q=` 按姓名/外文名/职业筛选；详情返回 `works`（代表作品，含电影卡片数据）。

### 14. GET /api/stats —— 图表统计数据

返回 `{ genreDist[[类型,数量]...], ratingDist[5], ratingLabels[5], yearDist[[年代,数量]...], regionTop[[地区,数量]...6], movieCount, reviewCount }`

## 二、后台管理接口（15 个，除登录外均 🔒需管理员 Token）

### 15. POST /api/admin/login —— 管理员登录

请求体：`{ "username": "admin", "password": "admin123" }`。管理员 Token 与前台用户 Token 通过 `role` 字段隔离（admin / user），互不通用。

**未登录访问下列任何接口返回 401：`{"code":401,"message":"未登录或无管理员权限"}`（未登录拦截）**

### 16. GET /api/admin/stats —— 仪表盘统计

返回：`movieCount / celebCount / reviewCount / userCount / totalLikes / avgRating / reviewTrend[{date,count}×7] / genreDist / recentReviews[5]`

### 电影管理（17-20）

- `GET /api/admin/movies?kw=&page=&pageSize=` —— 列表（kw 匹配片名/原名/导演/主演）+ 分页
- `POST /api/admin/movies` —— 新增（必填 title；actors/genre 传数组）
- `PUT /api/admin/movies/:id` —— 修改全部字段
- `DELETE /api/admin/movies/:id` —— 删除（级联删除该电影全部评论）

### 影人管理（21-24）

- `GET /api/admin/celebrities?kw=&page=&pageSize=`（kw 匹配姓名/外文名/职业）
- `POST /api/admin/celebrities`（必填 name；works 传 `[{id,title}]`）
- `PUT /api/admin/celebrities/:id`
- `DELETE /api/admin/celebrities/:id`

### 评论管理（25-29）

- `GET /api/admin/reviews?kw=&page=&pageSize=`（kw 匹配内容/用户名/电影名，联表返回 movie_title）
- `POST /api/admin/reviews`（必填 movie_id / username / content）
- `PUT /api/admin/reviews/:id`（可改 rating / title / content / likes）
- `DELETE /api/admin/reviews/:id`

## 三、接口测试示例

```bash
# 列表：科幻类高分第 1 页
curl "http://localhost:3000/api/movies?genre=科幻&sort=rating&page=1"

# 详情
curl "http://localhost:3000/api/movies/9"

# 搜索
curl "http://localhost:3000/api/search?q=诺兰"

# 登录拿 Token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"xiaowan","password":"123456"}'

# 未登录访问管理接口（返回 401，验证拦截）
curl http://localhost:3000/api/admin/stats

# 管理员登录后新增电影
curl -X POST http://localhost:3000/api/admin/movies \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <admin_token>" \
  -d '{"title":"测试电影","year":2026,"genre":["剧情"],"rating":7.5}'
```
