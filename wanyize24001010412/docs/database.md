# 数据库文档 —— 万逸泽的电影

- 数据库：SQLite（better-sqlite3 驱动），文件 `server/db/database.db`
- 建库脚本：`server/db/init.js`（服务首次启动自动执行；也可手动 `npm run init-db`）
- 表结构定义：`server/db/schema.sql`
- 数据导出：`server/db/data-export.json`（种子数据的 JSON 导出，供检查）
- 测试数据：24 部电影 / 10 位影人 / 28 条评论 / 2 个前台用户 / 1 个管理员

## 一、ER 关系

```
users(用户) ──1:N──> reviews(评论) <──N:1── movies(电影) <──N:1── celebrities(影人)
                        │                        │
                        └── username 冗余存储      └── actors/genre 存 JSON 数组
admins(管理员)：独立于 users，后台专用
```

- `reviews.movie_id` → `movies.id`（逻辑外键，删除电影时级联删除评论，见 admin.js DELETE 路由）
- `celebrities.works` → JSON 数组 `[{id, title}]`，指向 `movies.id`（代表作品）
- `movies.actors` 与 `celebrities.name` 按姓名匹配，详情页据此把演员名渲染为影人链接
- `reviews.username` 与 `users.username` 逻辑关联（评论表冗余存用户名，便于管理端展示）

## 二、表结构

### 1. movies（电影，后台管理实体 ①）

| 字段 | 类型 | 约束/默认 | 说明 |
|---|---|---|---|
| id | INTEGER | PK AUTOINCREMENT | 电影 ID（详情页 URL ?id= 即此值） |
| title | TEXT | NOT NULL | 片名 |
| original_title | TEXT | '' | 原名/外文名 |
| year | INTEGER | NOT NULL | 上映年份 |
| director | TEXT | '' | 导演 |
| writers | TEXT | '' | 编剧 |
| actors | TEXT | '[]' | 主演，JSON 数组，如 `["吴京","刘德华"]` |
| genre | TEXT | '[]' | 类型，JSON 数组，如 `["科幻","冒险"]` |
| region | TEXT | '' | 制片国家/地区 |
| language | TEXT | '' | 语言 |
| release_date | TEXT | '' | 上映日期 |
| duration | INTEGER | 0 | 片长（分钟） |
| rating | REAL | 0 | 评分（10 分制） |
| rating_count | INTEGER | 0 | 评分人数 |
| wish_count | INTEGER | 0 | 想看人数 |
| synopsis | TEXT | '' | 剧情简介 |
| poster | TEXT | '' | 海报本地路径 `/assets/images/posters/{id}.svg` |
| is_hot | INTEGER | 0 | 1=正在热映（首页热映区） |
| created_at | TEXT | datetime('now') | 入库时间 |

### 2. celebrities（影人，后台管理实体 ②）

| 字段 | 类型 | 约束/默认 | 说明 |
|---|---|---|---|
| id | INTEGER | PK AUTOINCREMENT | 影人 ID |
| name | TEXT | NOT NULL | 姓名 |
| english_name | TEXT | '' | 外文名 |
| profession | TEXT | '' | 职业（导演/演员/编剧…） |
| gender | TEXT | '' | 性别 |
| birthplace | TEXT | '' | 出生地 |
| birthday | TEXT | '' | 出生日期 |
| works | TEXT | '[]' | 代表作品 JSON：`[{"id":9,"title":"流浪地球2"}]` |
| bio | TEXT | '' | 简介 |
| photo | TEXT | '' | 照片本地路径 `/assets/images/avatars/{id}.svg` |
| created_at | TEXT | datetime('now') | 入库时间 |

### 3. reviews（评论，后台管理实体 ③）

| 字段 | 类型 | 约束/默认 | 说明 |
|---|---|---|---|
| id | INTEGER | PK AUTOINCREMENT | 评论 ID |
| movie_id | INTEGER | NOT NULL | 关联电影（逻辑外键 movies.id，删电影级联删评论） |
| username | TEXT | NOT NULL | 评论人（登录用户名） |
| rating | REAL | 0 | 打分（0-10） |
| title | TEXT | '' | 评论标题 |
| content | TEXT | NOT NULL | 评论内容（≤600 字） |
| likes | INTEGER | 0 | 「有用」数 |
| created_at | TEXT | datetime('now') | 评论时间 |

**索引**：`idx_reviews_movie ON reviews(movie_id)`

### 4. users（前台用户）

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INTEGER PK | 用户 ID |
| username | TEXT UNIQUE NOT NULL | 用户名（3-16 位字母数字下划线或中文） |
| password | TEXT NOT NULL | 密码，scrypt 加盐哈希，存储格式 `salt:hash`（十六进制） |
| signature | TEXT | 个性签名（≤60 字） |
| created_at | TEXT | 注册时间 |

### 5. admins（后台管理员）

| 字段 | 类型 | 说明 |
|---|---|---|
| id | INTEGER PK | 管理员 ID |
| username | TEXT UNIQUE NOT NULL | 管理员账号 |
| password | TEXT NOT NULL | 密码（scrypt 加盐哈希） |
| created_at | TEXT | 创建时间 |

## 三、账号一览

| 角色 | 用户名 | 密码 | 说明 |
|---|---|---|---|
| 管理员 | admin | admin123 | 后台管理 `admin/login.html` |
| 前台用户 | xiaowan | 123456 | 有种子评论，演示「我的评论」 |
| 前台用户 | moviefan | 123456 | 有种子评论 |

## 四、种子数据说明

- 电影：24 部中外经典 + 2023 热映片，评分 6.4~9.7，覆盖 14 种类型标签、6 个地区，满足筛选/榜单/图表演示需要。
- 影人：10 位（陈凯歌、张国荣、宫崎骏、诺兰、周星驰、姜文、刘德华、梁朝伟、徐峥、吴京），works 关联库内电影。
- 评论：28 条，`created_at` 分布于近 7 天（每天 2~7 条），使后台仪表盘「近 7 天评论趋势」折线图呈现真实波动形态。
- 密码加密：`node:crypto scrypt`，随机 16 字节盐，key 长度 32 字节，`timingSafeEqual` 防时序攻击。
- Token：手写 JWT（header.payload.signature，HMAC-SHA256），payload 含 `{id, username, role, iat, exp}`，有效期 7 天。

## 五、重建数据库

```bash
cd server
rm -f db/database.db db/database.db-wal db/database.db-shm
node db/init.js      # 或直接 node app.js（自动初始化）
```
