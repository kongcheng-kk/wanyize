# 数据库文档（学号-姓名-database）

> 项目：菜鸟驿站（模仿与制作）——《高级网页设计 I》三级项目
> 作者：万逸泽　学号：24001010412　班级：24004　时间：2026-12-07
> 数据库：SQLite 3（驱动 `better-sqlite3`），文件 `backend/db/wan-station.db`
> 建表脚本：`backend/db/init.sql`　种子数据脚本：`backend/db/seed.js`　导出文件：`backend/db/wan-station-export.sql`
> 命名约定：所有表名、字段名统一以本人姓拼音 `wan_` 开头

---

## 一、数据库概况

| 项目 | 说明 |
| --- | --- |
| 数据库类型 | SQLite（文件型，无需独立服务，路径 A 真实数据库） |
| 字符编码 | UTF-8 |
| 外键约束 | 开启（`PRAGMA foreign_keys = ON`） |
| 日志模式 | WAL（`journal_mode = WAL`） |
| 表数量 | 5 张（用户、快递公司、包裹、评价、收藏） |
| 索引 | 3 个（包裹表的快递公司、用户、状态） |
| 种子数据 | 用户 11 条、快递公司 8 条、包裹 48 条、评价 16 条、收藏 7 条 |

### 实体关系（ER）

```text
wan_user（用户） 1 ──────< N wan_parcel（包裹） >────── 1 wan_company（快递公司）
     │                              │
     │ 1                            │ 1
     │                              │
     N                              N
wan_favorite（收藏）          wan_comment（评价）

wan_favorite = 用户与包裹的"多对多"中间表（UNIQUE(wan_user_id, wan_parcel_id)）
wan_comment  = 用户对包裹的评价（一个包裹可有多条评价）
```

---

## 二、建表 SQL（按执行顺序）

以下内容与 `backend/db/init.sql` 完全一致，执行顺序即下方顺序（先删后建，保证可重复执行）。

```sql
PRAGMA foreign_keys = ON;

-- 1. 用户表 wan_user
DROP TABLE IF EXISTS wan_favorite;
DROP TABLE IF EXISTS wan_comment;
DROP TABLE IF EXISTS wan_parcel;
DROP TABLE IF EXISTS wan_company;
DROP TABLE IF EXISTS wan_user;

CREATE TABLE wan_user (
  wan_id           INTEGER PRIMARY KEY AUTOINCREMENT,   -- 主键
  wan_username     TEXT    NOT NULL UNIQUE,             -- 登录用户名（唯一）
  wan_password     TEXT    NOT NULL,                    -- bcrypt 加密后的密码
  wan_realname     TEXT    NOT NULL DEFAULT '',         -- 真实姓名
  wan_phone        TEXT    NOT NULL DEFAULT '',         -- 手机号
  wan_email        TEXT    NOT NULL DEFAULT '',         -- 邮箱
  wan_address      TEXT    NOT NULL DEFAULT '',         -- 默认收货地址
  wan_role         TEXT    NOT NULL DEFAULT 'user',     -- 角色：user / admin
  wan_avatar       TEXT    NOT NULL DEFAULT '',         -- 头像文件名
  wan_status       INTEGER NOT NULL DEFAULT 1,          -- 1 正常 0 禁用
  wan_created_at   TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- 2. 快递公司（分类）表 wan_company
CREATE TABLE wan_company (
  wan_id           INTEGER PRIMARY KEY AUTOINCREMENT,
  wan_name         TEXT    NOT NULL UNIQUE,             -- 公司名称
  wan_code         TEXT    NOT NULL UNIQUE,             -- 公司编码
  wan_logo         TEXT    NOT NULL DEFAULT '',         -- 本地 logo 文件名
  wan_phone        TEXT    NOT NULL DEFAULT '',         -- 客服电话
  wan_desc         TEXT    NOT NULL DEFAULT '',         -- 公司简介
  wan_sort         INTEGER NOT NULL DEFAULT 0,          -- 排序权重
  wan_status       INTEGER NOT NULL DEFAULT 1
);

-- 3. 包裹表 wan_parcel
CREATE TABLE wan_parcel (
  wan_id             INTEGER PRIMARY KEY AUTOINCREMENT,
  wan_tracking_no    TEXT    NOT NULL UNIQUE,           -- 运单号
  wan_company_id     INTEGER NOT NULL,                  -- 所属快递公司（外键）
  wan_user_id        INTEGER,                           -- 所属用户（外键，可为空）
  wan_receiver_name  TEXT    NOT NULL,                  -- 收件人姓名
  wan_receiver_phone TEXT    NOT NULL,                  -- 收件人手机号
  wan_pickup_code    TEXT    NOT NULL DEFAULT '',       -- 取件码
  wan_cabinet        TEXT    NOT NULL DEFAULT '',       -- 货架/柜格号
  wan_status         TEXT    NOT NULL DEFAULT 'pending',-- pending 待取件 / picked 已取件 / shipping 派送中 / returning 退回中
  wan_weight         REAL    NOT NULL DEFAULT 0,        -- 重量（kg）
  wan_size           TEXT    NOT NULL DEFAULT '',       -- 尺寸
  wan_origin         TEXT    NOT NULL DEFAULT '',       -- 寄件地
  wan_cover          TEXT    NOT NULL DEFAULT '',       -- 列表卡片封面图（本地 images/ 下的文件名）
  wan_remark         TEXT    NOT NULL DEFAULT '',       -- 备注
  wan_in_time        TEXT    NOT NULL DEFAULT (datetime('now','localtime')), -- 入库时间
  wan_out_time       TEXT    NOT NULL DEFAULT '',       -- 取件时间
  wan_created_at     TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  FOREIGN KEY (wan_company_id) REFERENCES wan_company(wan_id) ON DELETE CASCADE,
  FOREIGN KEY (wan_user_id)    REFERENCES wan_user(wan_id)    ON DELETE SET NULL
);

CREATE INDEX idx_wan_parcel_company ON wan_parcel(wan_company_id);
CREATE INDEX idx_wan_parcel_user    ON wan_parcel(wan_user_id);
CREATE INDEX idx_wan_parcel_status  ON wan_parcel(wan_status);

-- 4. 服务评价表 wan_comment
CREATE TABLE wan_comment (
  wan_id           INTEGER PRIMARY KEY AUTOINCREMENT,
  wan_parcel_id    INTEGER NOT NULL,                    -- 关联包裹（外键）
  wan_user_id      INTEGER NOT NULL,                    -- 评价用户（外键）
  wan_rating       INTEGER NOT NULL DEFAULT 5,          -- 评分 1~5
  wan_content      TEXT    NOT NULL,                    -- 评价内容
  wan_reply        TEXT    NOT NULL DEFAULT '',         -- 驿站回复
  wan_created_at   TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  FOREIGN KEY (wan_parcel_id) REFERENCES wan_parcel(wan_id) ON DELETE CASCADE,
  FOREIGN KEY (wan_user_id)   REFERENCES wan_user(wan_id)   ON DELETE CASCADE
);

-- 5. 收藏表 wan_favorite
CREATE TABLE wan_favorite (
  wan_id           INTEGER PRIMARY KEY AUTOINCREMENT,
  wan_user_id      INTEGER NOT NULL,
  wan_parcel_id    INTEGER NOT NULL,
  wan_created_at   TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE (wan_user_id, wan_parcel_id),
  FOREIGN KEY (wan_user_id)   REFERENCES wan_user(wan_id)   ON DELETE CASCADE,
  FOREIGN KEY (wan_parcel_id) REFERENCES wan_parcel(wan_id) ON DELETE CASCADE
);
```

---

## 三、表结构说明

### 1. `wan_user` 用户表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `wan_id` | INTEGER | 主键、自增 | 用户 id |
| `wan_username` | TEXT | 非空、唯一 | 登录用户名（字母开头，4–20 位） |
| `wan_password` | TEXT | 非空 | **bcrypt 加密后的密码**（cost=10），任何接口都不返回 |
| `wan_realname` | TEXT | 默认 `''` | 真实姓名 |
| `wan_phone` | TEXT | 默认 `''` | 手机号 |
| `wan_email` | TEXT | 默认 `''` | 邮箱 |
| `wan_address` | TEXT | 默认 `''` | 默认收货地址 |
| `wan_role` | TEXT | 默认 `user` | 角色：`user` 普通用户 / `admin` 管理员 |
| `wan_avatar` | TEXT | 默认 `''` | 头像文件名 |
| `wan_status` | INTEGER | 默认 1 | 1 正常 / 0 禁用（禁用后无法登录） |
| `wan_created_at` | TEXT | 默认当前时间 | 注册时间 |

### 2. `wan_company` 快递公司表（分类）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `wan_id` | INTEGER | 主键、自增 | 公司 id |
| `wan_name` | TEXT | 非空、唯一 | 公司名称 |
| `wan_code` | TEXT | 非空、唯一 | 公司编码（用于生成运单号前缀与徽标） |
| `wan_logo` | TEXT | 默认 `''` | 本地 logo 文件名 |
| `wan_phone` | TEXT | 默认 `''` | 客服电话 |
| `wan_desc` | TEXT | 默认 `''` | 公司简介 |
| `wan_sort` | INTEGER | 默认 0 | 排序权重（升序） |
| `wan_status` | INTEGER | 默认 1 | 1 启用 / 0 停用（停用后前台不展示） |

### 3. `wan_parcel` 包裹表（核心业务表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `wan_id` | INTEGER | 主键、自增 | 包裹 id |
| `wan_tracking_no` | TEXT | 非空、唯一 | 运单号 |
| `wan_company_id` | INTEGER | 非空、外键 | 所属快递公司 → `wan_company.wan_id`（级联删除） |
| `wan_user_id` | INTEGER | 可空、外键 | 所属用户 → `wan_user.wan_id`（用户删除后置空） |
| `wan_receiver_name` | TEXT | 非空 | 收件人姓名 |
| `wan_receiver_phone` | TEXT | 非空 | 收件人手机号 |
| `wan_pickup_code` | TEXT | 默认 `''` | 取件码（形如 `01-02-1037`） |
| `wan_cabinet` | TEXT | 默认 `''` | 货架号（形如 `A-01-02`） |
| `wan_status` | TEXT | 默认 `pending` | `pending` 待取件 / `picked` 已取件 / `shipping` 派送中 / `returning` 退回中 |
| `wan_weight` | REAL | 默认 0 | 重量（kg） |
| `wan_size` | TEXT | 默认 `''` | 规格：小于 1kg / 1–5kg / 5–20kg / 大于 20kg |
| `wan_origin` | TEXT | 默认 `''` | 寄件地 |
| `wan_cover` | TEXT | 默认 `''` | 封面图（`images/` 下的文件名） |
| `wan_remark` | TEXT | 默认 `''` | 备注（如"易碎品，请轻拿轻放"） |
| `wan_in_time` | TEXT | 默认当前时间 | 入库时间 |
| `wan_out_time` | TEXT | 默认 `''` | 取件时间（未取件为空串） |
| `wan_created_at` | TEXT | 默认当前时间 | 下单时间 |

索引：`idx_wan_parcel_company(wan_company_id)`、`idx_wan_parcel_user(wan_user_id)`、`idx_wan_parcel_status(wan_status)`

### 4. `wan_comment` 服务评价表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `wan_id` | INTEGER | 主键、自增 | 评价 id |
| `wan_parcel_id` | INTEGER | 非空、外键 | 关联包裹（级联删除） |
| `wan_user_id` | INTEGER | 非空、外键 | 评价用户（级联删除） |
| `wan_rating` | INTEGER | 默认 5 | 评分 1–5 |
| `wan_content` | TEXT | 非空 | 评价内容（不少于 5 个字） |
| `wan_reply` | TEXT | 默认 `''` | 驿站回复（后台可填写，前台可见） |
| `wan_created_at` | TEXT | 默认当前时间 | 评价时间 |

### 5. `wan_favorite` 收藏表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `wan_id` | INTEGER | 主键、自增 | 收藏 id |
| `wan_user_id` | INTEGER | 非空、外键 | 用户 id |
| `wan_parcel_id` | INTEGER | 非空、外键 | 包裹 id |
| `wan_created_at` | TEXT | 默认当前时间 | 收藏时间 |

唯一约束：`UNIQUE (wan_user_id, wan_parcel_id)`，保证同一用户不会重复收藏同一包裹。

---

## 四、测试数据（每表样例）

### 1. `wan_user`（共 11 条）

| wan_id | wan_username | wan_realname | wan_phone | wan_role | wan_status | 密码（明文） |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | wan_admin | 万逸泽 | 13841100412 | admin | 1 | 123456 |
| 2 | wanyize | 万逸泽 | 13841100412 | user | 1 | 123456 |
| 3 | zhangwei | 张伟 | 13910203040 | user | 1 | 123456 |
| 4 | liuyang | 刘洋 | 13720304050 | user | 1 | 123456 |
| 5 | wangfang | 王芳 | 13630405060 | user | 1 | 123456 |
| 6 | chenming | 陈明 | 13540506070 | user | 1 | 123456 |
| 7 | zhaolei | 赵磊 | 13450607080 | user | 1 | 123456 |
| 8 | sunli | 孙丽 | 13360708090 | user | 1 | 123456 |
| 9 | zhoujie | 周杰 | 13270809010 | user | 1 | 123456 |
| 10 | wutong | 吴桐 | 13180901020 | user | 1 | 123456 |
| 11 | disabled01 | 测试禁用账号 | 13090102030 | user | 0 | 123456 |

> 数据库中 `wan_password` 存储的是 bcrypt 哈希，例如 `$2a$10$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`（60 位），不可逆。

### 2. `wan_company`（共 8 条）

| wan_id | wan_name | wan_code | wan_phone | wan_sort | 在库包裹数 |
| --- | --- | --- | --- | --- | --- |
| 1 | 顺丰速运 | SF | 95538 | 1 | 9 |
| 2 | 中通快递 | ZTO | 95311 | 2 | 8 |
| 3 | 圆通速递 | YTO | 95554 | 3 | 7 |
| 4 | 韵达快递 | YD | 95546 | 4 | 6 |
| 5 | 申通快递 | STO | 95543 | 5 | 6 |
| 6 | 京东物流 | JD | 950616 | 6 | 5 |
| 7 | 邮政 EMS | EMS | 11183 | 7 | 4 |
| 8 | 极兔速递 | JT | 400-820-1666 | 8 | 3 |

### 3. `wan_parcel`（共 48 条，节选 6 条）

| wan_id | wan_tracking_no | 快递公司 | 收件人 | 取件码 | 货架号 | 状态 | 重量 | 入库时间 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | JD000020261113 | 京东物流 | 张伟 | 02-02-1037 | A-01-02 | pending | 6.4 kg | 2026-11-21 13:13 |
| 4 | STO000020261152 | 申通快递 | 陈明 | 05-05-1148 | B-02-06 | picked | 3.4 kg | 2026-11-23 12:52 |
| 9 | STO000020261217 | 申通快递 | 万逸泽 | 01-10-1333 | F-02-09 | pending | 7.6 kg | 2026-11-26 13:57 |
| 17 | YD000020261321 | 韵达快递 | 吴桐 | 09-18-1629 | D-02-11 | picked | 8.6 kg | 2026-11-29 13:41 |
| 36 | JT000020261568 | 极兔速递 | 万逸泽 | 01-17-2332 | C-03-08 | pending | 3.3 kg | 2026-12-05 12:48 |
| 46 | SF000020261698 | 顺丰速运 | 张伟 | 02-07-2702 | C-03-08 | picked | 11.1 kg | 2026-12-07 14:58 |

状态分布：待取件 20 件、已取件 14 件、退回中 7 件、派送中 7 件。

### 4. `wan_comment`（共 16 条，节选 5 条）

| wan_id | 包裹 id | 用户 | 评分 | 评价内容 | 驿站回复 |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | wanyize | 5 | 取件很方便，扫码就能取，驿站小哥态度好。 | — |
| 2 | 4 | zhangwei | 4 | 下班过来取件，货架找了一会儿，整体还算顺利。 | 感谢您的反馈，我们会持续改进服务。 |
| 3 | 7 | liuyang | 3 | 包裹被放在最上层，够不着，希望下次放低一点。 | — |
| 14 | 40 | chenming | 3 | 货架编号有点绕，建议在门口放一张平面图。 | 已反馈给站点负责人，感谢支持！ |
| 16 | 46 | sunli | 5 | 客服回复很快，问题当天就解决了。 | — |

评分分布：5 星 8 条、4 星 4 条、3 星 4 条，平均分 4.3。

### 5. `wan_favorite`（共 7 条）

| wan_id | wan_user_id | wan_parcel_id | wan_created_at | 说明 |
| --- | --- | --- | --- | --- |
| 1 | 2 | 1 | 2026-11-21 09:00:00 | wanyize 收藏包裹 JD000020261113（待取件） |
| 2 | 2 | 4 | 2026-11-21 21:00:00 | wanyize 收藏包裹 STO000020261152（已取件） |
| 3 | 2 | 9 | 2026-11-22 09:00:00 | wanyize 收藏包裹 STO000020261217（待取件） |
| 4 | 2 | 17 | 2026-11-22 21:00:00 | wanyize 收藏包裹 YD000020261321（已取件） |
| 5 | 3 | 2 | 2026-11-23 09:00:00 | zhangwei 收藏包裹 YTO000020261126（待取件） |
| 6 | 3 | 6 | 2026-11-23 21:00:00 | zhangwei 收藏包裹 ZTO000020261165（派送中） |
| 7 | 4 | 3 | 2026-11-24 09:00:00 | liuyang 收藏包裹 SF000020261139（已取件） |

---

## 五、初始化与导出

### 1. 重建数据库并写入种子数据

```bash
cd backend
npm run seed
```

`seed.js` 会先执行 `init.sql`（DROP + CREATE），再按"快递公司 → 用户 → 包裹 → 评价 → 收藏"的顺序写入测试数据。

### 2. 导出数据库

```bash
cd backend
node db/wanDump.js
```

导出结果：`backend/db/wan-station-export.sql`（含建表语句与全部 INSERT 数据），可直接用 `sqlite3` 导入其他环境。

### 3. 常用查询示例

```sql
-- 各快递公司包裹数量（仪表盘柱状图数据来源）
SELECT c.wan_name, COUNT(p.wan_id) AS wan_count
FROM wan_company c LEFT JOIN wan_parcel p ON p.wan_company_id = c.wan_id
GROUP BY c.wan_id ORDER BY wan_count DESC;

-- 近 7 天入库数量（仪表盘折线图数据来源）
SELECT substr(wan_in_time, 1, 10) AS wan_day, COUNT(*) AS wan_count
FROM wan_parcel GROUP BY wan_day ORDER BY wan_day DESC LIMIT 7;

-- 包裹详情（含快递公司与用户）
SELECT p.*, c.wan_name AS wan_company_name, u.wan_username
FROM wan_parcel p
LEFT JOIN wan_company c ON c.wan_id = p.wan_company_id
LEFT JOIN wan_user u ON u.wan_id = p.wan_user_id
WHERE p.wan_id = 1;
```
