
CREATE TABLE IF NOT EXISTS movies (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  title         TEXT    NOT NULL,            -- 片名
  original_title TEXT   DEFAULT '',          -- 原名/外文名
  year          INTEGER NOT NULL,            -- 上映年份
  director      TEXT    DEFAULT '',          -- 导演
  writers       TEXT    DEFAULT '',          -- 编剧
  actors        TEXT    DEFAULT '[]',        -- 主演（JSON 数组）
  genre         TEXT    DEFAULT '[]',        -- 类型（JSON 数组）
  region        TEXT    DEFAULT '',          -- 制片国家/地区
  language      TEXT    DEFAULT '',          -- 语言
  release_date  TEXT    DEFAULT '',          -- 上映日期
  duration      INTEGER DEFAULT 0,           -- 片长（分钟）
  rating        REAL    DEFAULT 0,           -- 评分（10 分制）
  rating_count  INTEGER DEFAULT 0,           -- 评分人数
  wish_count    INTEGER DEFAULT 0,           -- 想看人数
  synopsis      TEXT    DEFAULT '',          -- 剧情简介
  poster        TEXT    DEFAULT '',          -- 海报路径（本地）
  is_hot        INTEGER DEFAULT 0,           -- 是否正在热映
  created_at    TEXT    DEFAULT (datetime('now','localtime'))
);
CREATE TABLE IF NOT EXISTS celebrities (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,            -- 姓名
  english_name  TEXT    DEFAULT '',          -- 外文名
  profession    TEXT    DEFAULT '',          -- 职业
  gender        TEXT    DEFAULT '',          -- 性别
  birthplace    TEXT    DEFAULT '',          -- 出生地
  birthday      TEXT    DEFAULT '',          -- 出生日期
  works         TEXT    DEFAULT '[]',        -- 代表作品（JSON：[{id,title}])
  bio           TEXT    DEFAULT '',          -- 简介
  photo         TEXT    DEFAULT '',          -- 照片路径（本地）
  created_at    TEXT    DEFAULT (datetime('now','localtime'))
);
CREATE TABLE IF NOT EXISTS reviews (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  movie_id      INTEGER NOT NULL,            -- 关联电影
  username      TEXT    NOT NULL,            -- 评论人
  rating        REAL    DEFAULT 0,           -- 打分（10 分制）
  title         TEXT    DEFAULT '',          -- 评论标题
  content       TEXT    NOT NULL,            -- 评论内容
  likes         INTEGER DEFAULT 0,           -- 有用数
  created_at    TEXT    DEFAULT (datetime('now','localtime'))
);
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT    NOT NULL UNIQUE,     -- 用户名
  password      TEXT    NOT NULL,            -- scrypt 哈希
  signature     TEXT    DEFAULT '',          -- 个性签名
  created_at    TEXT    DEFAULT (datetime('now','localtime'))
);
CREATE TABLE IF NOT EXISTS admins (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT    NOT NULL UNIQUE,     -- 管理员账号
  password      TEXT    NOT NULL,
  created_at    TEXT    DEFAULT (datetime('now','localtime'))
);
CREATE INDEX IF NOT EXISTS idx_reviews_movie ON reviews(movie_id);
