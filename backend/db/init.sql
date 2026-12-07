-- ============================================================================
-- 文件名：init.sql
-- 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
-- 作者：万逸泽   学号：24001010412   班级：24004
-- 时间：2026-12-07
-- 说明：数据库建表脚本（SQLite），按执行顺序排列；种子数据见 seed.js / wan-dump.sql
-- ============================================================================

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
