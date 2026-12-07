-- ============================================================================
-- 文件名：wan-station-export.sql
-- 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
-- 作者：万逸泽   学号：24001010412   班级：24004
-- 导出时间：2026/12/7 15:50:08
-- 说明：SQLite 数据库导出文件，含建表语句与全部数据，导入顺序即文件顺序
-- ============================================================================

PRAGMA foreign_keys = OFF;
BEGIN TRANSACTION;

-- ------------------------------ 1. wan_user ------------------------------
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

INSERT INTO wan_user (wan_id, wan_username, wan_password, wan_realname, wan_phone, wan_email, wan_address, wan_role, wan_avatar, wan_status, wan_created_at) VALUES (1, 'wan_admin', '$2a$10$PB0C4T.NM865qcUliXSgTeSMMC6nITK1.oJi4cU/SrPvUZmCtkgmW', '万逸泽', '13841100412', 'wanyize@wan-station.cn', '辽宁省大连市甘井子区软件园路 8 号', 'admin', '', 1, '2026-12-07 15:48:08');
INSERT INTO wan_user (wan_id, wan_username, wan_password, wan_realname, wan_phone, wan_email, wan_address, wan_role, wan_avatar, wan_status, wan_created_at) VALUES (2, 'wanyize', '$2a$10$84frESjmpJJmAuPF7jHAXezRS6..Cm2EB8VSlXmGxnaailmPg0T3q', '万逸泽', '13841100412', 'wanyize@wan-station.cn', '辽宁省大连市甘井子区软件园路 8 号', 'user', '', 1, '2026-12-07 15:48:08');
INSERT INTO wan_user (wan_id, wan_username, wan_password, wan_realname, wan_phone, wan_email, wan_address, wan_role, wan_avatar, wan_status, wan_created_at) VALUES (3, 'zhangwei', '$2a$10$cqzVJqDbWfxE4l1V3uFBzei09m42TX6g.XXW83F80frqfnqIMG06e', '张伟', '13910203040', 'zhangwei@mail.cn', '北京市海淀区中关村南大街 12 号', 'user', '', 1, '2026-12-07 15:48:08');
INSERT INTO wan_user (wan_id, wan_username, wan_password, wan_realname, wan_phone, wan_email, wan_address, wan_role, wan_avatar, wan_status, wan_created_at) VALUES (4, 'liuyang', '$2a$10$mXWpiYprgmLoInXsqeMpn.Todf4QrOB47dQv0uCUv28mUQ/Kqgz0G', '刘洋', '13720304050', 'liuyang@mail.cn', '上海市浦东新区张江高科园区', 'user', '', 1, '2026-12-07 15:48:08');
INSERT INTO wan_user (wan_id, wan_username, wan_password, wan_realname, wan_phone, wan_email, wan_address, wan_role, wan_avatar, wan_status, wan_created_at) VALUES (5, 'wangfang', '$2a$10$nRyFSTKuT1Kx8YgiCGKPveDftXAM4Xjonw2fP53UXDpc/aaUYgDW6', '王芳', '13630405060', 'wangfang@mail.cn', '广州市天河区珠江新城花城大道', 'user', '', 1, '2026-12-07 15:48:08');
INSERT INTO wan_user (wan_id, wan_username, wan_password, wan_realname, wan_phone, wan_email, wan_address, wan_role, wan_avatar, wan_status, wan_created_at) VALUES (6, 'chenming', '$2a$10$niUlu1cGEmKArXcD.ldrYOLVfljZFowsGcTLeFL3oJbfN6i3l7RJO', '陈明', '13540506070', 'chenming@mail.cn', '深圳市南山区科技园科苑路', 'user', '', 1, '2026-12-07 15:48:08');
INSERT INTO wan_user (wan_id, wan_username, wan_password, wan_realname, wan_phone, wan_email, wan_address, wan_role, wan_avatar, wan_status, wan_created_at) VALUES (7, 'zhaolei', '$2a$10$X5gzgfvydFEUTEa492/2nueW2.LJl.vxxn7pgj5oNDwLNmOLaHRey', '赵磊', '13450607080', 'zhaolei@mail.cn', '杭州市西湖区文三路 258 号', 'user', '', 1, '2026-12-07 15:48:08');
INSERT INTO wan_user (wan_id, wan_username, wan_password, wan_realname, wan_phone, wan_email, wan_address, wan_role, wan_avatar, wan_status, wan_created_at) VALUES (8, 'sunli', '$2a$10$wF9X5psw1LYI6igdGpZhw.pzudY9GCl3c5YQWQ57lhE12xsbttpuq', '孙丽', '13360708090', 'sunli@mail.cn', '成都市武侯区天府大道中段', 'user', '', 1, '2026-12-07 15:48:08');
INSERT INTO wan_user (wan_id, wan_username, wan_password, wan_realname, wan_phone, wan_email, wan_address, wan_role, wan_avatar, wan_status, wan_created_at) VALUES (9, 'zhoujie', '$2a$10$ndcEu2gdnDaDu.ZUwLiwIOmvgHPKeoShQyN5A1FiSqm7Ea4r.P996', '周杰', '13270809010', 'zhoujie@mail.cn', '武汉市洪山区珞喻路 1037 号', 'user', '', 1, '2026-12-07 15:48:08');
INSERT INTO wan_user (wan_id, wan_username, wan_password, wan_realname, wan_phone, wan_email, wan_address, wan_role, wan_avatar, wan_status, wan_created_at) VALUES (10, 'wutong', '$2a$10$5cjHqVWqeaEF.QHdRdy9UeQAzomjhY5YsvU3nmACIuMFFSjhAEc7K', '吴桐', '13180901020', 'wutong@mail.cn', '西安市雁塔区科技路 38 号', 'user', '', 1, '2026-12-07 15:48:08');
INSERT INTO wan_user (wan_id, wan_username, wan_password, wan_realname, wan_phone, wan_email, wan_address, wan_role, wan_avatar, wan_status, wan_created_at) VALUES (11, 'disabled01', '$2a$10$sZH6.ohHJjmjnN9iktqO6.JfV39osL3Uc0WNKecxZ14vgVh/Mg38a', '测试禁用账号', '13090102030', 'disable@mail.cn', '大连市沙河口区', 'user', '', 0, '2026-12-07 15:48:08');

-- ------------------------------ 2. wan_company ------------------------------
DROP TABLE IF EXISTS wan_company;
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

INSERT INTO wan_company (wan_id, wan_name, wan_code, wan_logo, wan_phone, wan_desc, wan_sort, wan_status) VALUES (1, '顺丰速运', 'SF', '', '95538', '顺丰速运，国内直营时效件标杆，次日达覆盖全国主要城市。', 1, 1);
INSERT INTO wan_company (wan_id, wan_name, wan_code, wan_logo, wan_phone, wan_desc, wan_sort, wan_status) VALUES (2, '中通快递', 'ZTO', '', '95311', '中通快递，国内网点覆盖最广的加盟制快递之一，价格亲民。', 2, 1);
INSERT INTO wan_company (wan_id, wan_name, wan_code, wan_logo, wan_phone, wan_desc, wan_sort, wan_status) VALUES (3, '圆通速递', 'YTO', '', '95554', '圆通速递，通达系主力，航空件与陆运件并行。', 3, 1);
INSERT INTO wan_company (wan_id, wan_name, wan_code, wan_logo, wan_phone, wan_desc, wan_sort, wan_status) VALUES (4, '韵达快递', 'YD', '', '95546', '韵达快递，电商件占比高，网点下沉深入县域。', 4, 1);
INSERT INTO wan_company (wan_id, wan_name, wan_code, wan_logo, wan_phone, wan_desc, wan_sort, wan_status) VALUES (5, '申通快递', 'STO', '', '95543', '申通快递，老牌通达系企业，末端配送网络成熟。', 5, 1);
INSERT INTO wan_company (wan_id, wan_name, wan_code, wan_logo, wan_phone, wan_desc, wan_sort, wan_status) VALUES (6, '京东物流', 'JD', '', '950616', '京东物流，仓配一体，大件与冷链能力突出。', 6, 1);
INSERT INTO wan_company (wan_id, wan_name, wan_code, wan_logo, wan_phone, wan_desc, wan_sort, wan_status) VALUES (7, '邮政 EMS', 'EMS', '', '11183', '中国邮政速递物流，覆盖全国所有乡镇，偏远地区可达。', 7, 1);
INSERT INTO wan_company (wan_id, wan_name, wan_code, wan_logo, wan_phone, wan_desc, wan_sort, wan_status) VALUES (8, '极兔速递', 'JT', '', '400-820-1666', '极兔速递，东南亚起家的新锐快递，国内件量增长迅速。', 8, 1);

-- ------------------------------ 3. wan_parcel ------------------------------
DROP TABLE IF EXISTS wan_parcel;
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

INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (1, 'JD000020261113', 6, 3, '张伟', '13910203040', '02-02-1037', 'A-01-02', 'pending', 6.4, '中件（1-5kg）', '浙江省杭州市', 'parcel2.jpg', '', '2026-11-21 13:13:00', '', '2026-11-20 07:13:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (2, 'YTO000020261126', 3, 4, '刘洋', '13720304050', '03-03-1074', 'A-02-03', 'pending', 7.2, '大件（5-20kg）', '江苏省南京市', 'parcel3.jpg', '', '2026-11-22 10:26:00', '', '2026-11-21 04:26:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (3, 'SF000020261139', 1, 5, '王芳', '13630405060', '04-04-1111', 'B-01-05', 'picked', 1.9, '超大件（>20kg）', '上海市', 'parcel4.jpg', '', '2026-11-23 15:39:00', '2026-11-24 17:39:00', '2026-11-22 09:39:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (4, 'STO000020261152', 5, 6, '陈明', '13540506070', '05-05-1148', 'B-02-06', 'picked', 3.4, '小件（<1kg）', '北京市', 'parcel5.jpg', '', '2026-11-23 12:52:00', '2026-11-24 14:52:00', '2026-11-22 06:52:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (5, 'ZTO000020261165', 2, 7, '赵磊', '13450607080', '', 'C-01-02', 'shipping', 5.8, '中件（1-5kg）', '四川省成都市', 'parcel6.jpg', '易碎品，请轻拿轻放', '2026-11-24 09:05:00', '', '2026-11-23 03:05:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (6, 'EMS000020261178', 7, 8, '孙丽', '13360708090', '07-07-1222', 'C-03-08', 'returning', 6.6, '大件（5-20kg）', '湖北省武汉市', 'parcel7.jpg', '', '2026-11-25 14:18:00', '', '2026-11-24 08:18:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (7, 'YTO000020261191', 3, 9, '周杰', '13270809010', '08-08-1259', 'D-02-11', 'pending', 1.4, '超大件（>20kg）', '山东省青岛市', 'parcel8.jpg', '需要冷藏存放', '2026-11-25 11:31:00', '', '2026-11-24 05:31:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (8, 'SF000020261204', 1, 10, '吴桐', '13180901020', '09-09-1296', 'E-01-04', 'pending', 11, '小件（<1kg）', '福建省厦门市', 'parcel1.jpg', '', '2026-11-26 08:44:00', '', '2026-11-25 02:44:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (9, 'STO000020261217', 5, 2, '万逸泽', '13841100412', '01-10-1333', 'F-02-09', 'pending', 7.6, '中件（1-5kg）', '湖南省长沙市', 'parcel2.jpg', '', '2026-11-26 13:57:00', '', '2026-11-25 07:57:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (10, 'ZTO000020261230', 2, 3, '张伟', '13910203040', '02-11-1370', 'A-01-01', 'picked', 5.4, '大件（5-20kg）', '广东省深圳市', 'parcel3.jpg', '易碎品，请轻拿轻放', '2026-11-27 10:10:00', '2026-11-28 12:10:00', '2026-11-26 04:10:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (11, 'EMS000020261243', 7, 4, '刘洋', '13720304050', '03-12-1407', 'A-01-02', 'picked', 3.9, '超大件（>20kg）', '浙江省杭州市', 'parcel4.jpg', '', '2026-11-27 15:23:00', '2026-11-28 17:23:00', '2026-11-26 09:23:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (12, 'YTO000020261256', 3, 5, '王芳', '13630405060', '', 'A-02-03', 'shipping', 9.9, '小件（<1kg）', '江苏省南京市', 'parcel5.jpg', '', '2026-11-27 12:36:00', '', '2026-11-26 06:36:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (13, 'SF000020261269', 1, 6, '陈明', '13540506070', '05-14-1481', 'B-01-05', 'returning', 8.4, '中件（1-5kg）', '上海市', 'parcel6.jpg', '', '2026-11-28 09:49:00', '', '2026-11-27 03:49:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (14, 'STO000020261282', 5, 7, '赵磊', '13450607080', '06-15-1518', 'B-02-06', 'pending', 1.4, '大件（5-20kg）', '北京市', 'parcel7.jpg', '需要冷藏存放', '2026-11-28 14:02:00', '', '2026-11-27 08:02:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (15, 'ZTO000020261295', 2, 8, '孙丽', '13360708090', '07-16-1555', 'C-01-02', 'pending', 6.5, '超大件（>20kg）', '四川省成都市', 'parcel8.jpg', '易碎品，请轻拿轻放', '2026-11-29 11:15:00', '', '2026-11-28 05:15:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (16, 'EMS000020261308', 7, 9, '周杰', '13270809010', '08-17-1592', 'C-03-08', 'pending', 3.3, '小件（<1kg）', '湖北省武汉市', 'parcel1.jpg', '', '2026-11-29 08:28:00', '', '2026-11-28 02:28:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (17, 'YD000020261321', 4, 10, '吴桐', '13180901020', '09-18-1629', 'D-02-11', 'picked', 8.6, '中件（1-5kg）', '山东省青岛市', 'parcel2.jpg', '', '2026-11-29 13:41:00', '2026-11-30 15:41:00', '2026-11-28 07:41:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (18, 'SF000020261334', 1, 2, '万逸泽', '13841100412', '01-19-1666', 'E-01-04', 'picked', 2.4, '大件（5-20kg）', '福建省厦门市', 'parcel3.jpg', '', '2026-11-30 10:54:00', '2026-12-01 12:54:00', '2026-11-29 04:54:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (19, 'STO000020261347', 5, 3, '张伟', '13910203040', '', 'F-02-09', 'shipping', 7.2, '超大件（>20kg）', '湖南省长沙市', 'parcel4.jpg', '', '2026-11-30 15:07:00', '', '2026-11-29 09:07:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (20, 'ZTO000020261360', 2, 4, '刘洋', '13720304050', '03-01-1740', 'A-01-01', 'returning', 6.3, '小件（<1kg）', '广东省深圳市', 'parcel5.jpg', '易碎品，请轻拿轻放', '2026-11-30 12:20:00', '', '2026-11-29 06:20:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (21, 'EMS000020261373', 7, 5, '王芳', '13630405060', '04-02-1777', 'A-01-02', 'pending', 2.6, '中件（1-5kg）', '浙江省杭州市', 'parcel6.jpg', '需要冷藏存放', '2026-12-01 09:33:00', '', '2026-11-30 03:33:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (22, 'YD000020261386', 4, 6, '陈明', '13540506070', '05-03-1814', 'A-02-03', 'pending', 1.1, '大件（5-20kg）', '江苏省南京市', 'parcel7.jpg', '', '2026-12-01 14:46:00', '', '2026-11-30 08:46:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (23, 'SF000020261399', 1, 7, '赵磊', '13450607080', '06-04-1851', 'B-01-05', 'pending', 11.8, '超大件（>20kg）', '上海市', 'parcel8.jpg', '', '2026-12-01 11:59:00', '', '2026-11-30 05:59:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (24, 'STO000020261412', 5, 8, '孙丽', '13360708090', '07-05-1888', 'B-02-06', 'picked', 12.1, '小件（<1kg）', '北京市', 'parcel1.jpg', '', '2026-12-02 08:12:00', '2026-12-03 10:12:00', '2026-12-01 02:12:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (25, 'ZTO000020261425', 2, 9, '周杰', '13270809010', '08-06-1925', 'C-01-02', 'picked', 1.9, '中件（1-5kg）', '四川省成都市', 'parcel2.jpg', '易碎品，请轻拿轻放', '2026-12-02 13:25:00', '2026-12-03 15:25:00', '2026-12-01 07:25:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (26, 'JT000020261438', 8, 10, '吴桐', '13180901020', '', 'C-03-08', 'shipping', 5.8, '大件（5-20kg）', '湖北省武汉市', 'parcel3.jpg', '', '2026-12-02 10:38:00', '', '2026-12-01 04:38:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (27, 'YD000020261451', 4, 2, '万逸泽', '13841100412', '01-08-1999', 'D-02-11', 'returning', 12, '超大件（>20kg）', '山东省青岛市', 'parcel4.jpg', '', '2026-12-02 15:51:00', '', '2026-12-01 09:51:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (28, 'SF000020261464', 1, 3, '张伟', '13910203040', '02-09-2036', 'E-01-04', 'pending', 2.8, '小件（<1kg）', '福建省厦门市', 'parcel5.jpg', '需要冷藏存放', '2026-12-03 12:04:00', '', '2026-12-02 06:04:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (29, 'JD000020261477', 6, 4, '刘洋', '13720304050', '03-10-2073', 'F-02-09', 'pending', 5.5, '中件（1-5kg）', '湖南省长沙市', 'parcel6.jpg', '', '2026-12-03 09:17:00', '', '2026-12-02 03:17:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (30, 'YTO000020261490', 3, 5, '王芳', '13630405060', '04-11-2110', 'A-01-01', 'pending', 7.1, '大件（5-20kg）', '广东省深圳市', 'parcel7.jpg', '易碎品，请轻拿轻放', '2026-12-03 14:30:00', '', '2026-12-02 08:30:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (31, 'JT000020261503', 8, 6, '陈明', '13540506070', '05-12-2147', 'A-01-02', 'picked', 8.6, '超大件（>20kg）', '浙江省杭州市', 'parcel8.jpg', '', '2026-12-04 11:43:00', '2026-12-05 13:43:00', '2026-12-03 05:43:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (32, 'YD000020261516', 4, 7, '赵磊', '13450607080', '06-13-2184', 'A-02-03', 'picked', 3.9, '小件（<1kg）', '江苏省南京市', 'parcel1.jpg', '', '2026-12-04 08:56:00', '2026-12-05 10:56:00', '2026-12-03 02:56:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (33, 'SF000020261529', 1, 8, '孙丽', '13360708090', '', 'B-01-05', 'shipping', 2.5, '中件（1-5kg）', '上海市', 'parcel2.jpg', '', '2026-12-04 13:09:00', '', '2026-12-03 07:09:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (34, 'JD000020261542', 6, 9, '周杰', '13270809010', '08-15-2258', 'B-02-06', 'returning', 12.3, '大件（5-20kg）', '北京市', 'parcel3.jpg', '', '2026-12-04 10:22:00', '', '2026-12-03 04:22:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (35, 'YTO000020261555', 3, 10, '吴桐', '13180901020', '09-16-2295', 'C-01-02', 'pending', 5.8, '超大件（>20kg）', '四川省成都市', 'parcel4.jpg', '易碎品，请轻拿轻放', '2026-12-05 15:35:00', '', '2026-12-04 09:35:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (36, 'JT000020261568', 8, 2, '万逸泽', '13841100412', '01-17-2332', 'C-03-08', 'pending', 3.3, '小件（<1kg）', '湖北省武汉市', 'parcel5.jpg', '', '2026-12-05 12:48:00', '', '2026-12-04 06:48:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (37, 'YD000020261581', 4, 3, '张伟', '13910203040', '02-18-2369', 'D-02-11', 'pending', 7.1, '中件（1-5kg）', '山东省青岛市', 'parcel6.jpg', '', '2026-12-05 09:01:00', '', '2026-12-04 03:01:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (38, 'ZTO000020261594', 2, 4, '刘洋', '13720304050', '03-19-2406', 'E-01-04', 'picked', 4.5, '大件（5-20kg）', '福建省厦门市', 'parcel7.jpg', '', '2026-12-05 14:14:00', '2026-12-06 16:14:00', '2026-12-04 08:14:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (39, 'JD000020261607', 6, 5, '王芳', '13630405060', '04-20-2443', 'F-02-09', 'picked', 2.3, '超大件（>20kg）', '湖南省长沙市', 'parcel8.jpg', '', '2026-12-06 11:27:00', '2026-12-07 13:27:00', '2026-12-05 05:27:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (40, 'YTO000020261620', 3, 6, '陈明', '13540506070', '', 'A-01-01', 'shipping', 9.8, '小件（<1kg）', '广东省深圳市', 'parcel1.jpg', '易碎品，请轻拿轻放', '2026-12-06 08:40:00', '', '2026-12-05 02:40:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (41, 'SF000020261633', 1, 7, '赵磊', '13450607080', '06-02-2517', 'A-01-02', 'returning', 4.7, '中件（1-5kg）', '浙江省杭州市', 'parcel2.jpg', '', '2026-12-06 13:53:00', '', '2026-12-05 07:53:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (42, 'YD000020261646', 4, 8, '孙丽', '13360708090', '07-03-2554', 'A-02-03', 'pending', 4.7, '大件（5-20kg）', '江苏省南京市', 'parcel3.jpg', '需要冷藏存放', '2026-12-06 10:06:00', '', '2026-12-05 04:06:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (43, 'ZTO000020261659', 2, 9, '周杰', '13270809010', '08-04-2591', 'B-01-05', 'pending', 1.5, '超大件（>20kg）', '上海市', 'parcel4.jpg', '', '2026-12-06 15:19:00', '', '2026-12-05 09:19:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (44, 'JD000020261672', 6, 10, '吴桐', '13180901020', '09-05-2628', 'B-02-06', 'pending', 11.6, '小件（<1kg）', '北京市', 'parcel5.jpg', '', '2026-12-07 12:32:00', '', '2026-12-06 06:32:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (45, 'YTO000020261685', 3, 2, '万逸泽', '13841100412', '01-06-2665', 'C-01-02', 'picked', 3.4, '中件（1-5kg）', '四川省成都市', 'parcel6.jpg', '易碎品，请轻拿轻放', '2026-12-07 09:45:00', '2026-12-08 11:45:00', '2026-12-06 03:45:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (46, 'SF000020261698', 1, 3, '张伟', '13910203040', '02-07-2702', 'C-03-08', 'picked', 11.1, '大件（5-20kg）', '湖北省武汉市', 'parcel7.jpg', '', '2026-12-07 14:58:00', '2026-12-08 16:58:00', '2026-12-06 08:58:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (47, 'STO000020261711', 5, 4, '刘洋', '13720304050', '', 'D-02-11', 'shipping', 6.1, '超大件（>20kg）', '山东省青岛市', 'parcel8.jpg', '', '2026-12-07 11:11:00', '', '2026-12-06 05:11:00');
INSERT INTO wan_parcel (wan_id, wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone, wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark, wan_in_time, wan_out_time, wan_created_at) VALUES (48, 'ZTO000020261724', 2, 5, '王芳', '13630405060', '04-09-2776', 'E-01-04', 'returning', 3.3, '小件（<1kg）', '福建省厦门市', 'parcel1.jpg', '', '2026-12-07 08:24:00', '', '2026-12-06 02:24:00');

-- ------------------------------ 4. wan_comment ------------------------------
DROP TABLE IF EXISTS wan_comment;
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

INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (1, 1, 2, 5, '取件很方便，扫码就能取，驿站小哥态度好。', '', '2026-11-22 21:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (2, 4, 3, 4, '下班过来取件，货架找了一会儿，整体还算顺利。', '感谢您的反馈，我们会持续改进服务。', '2026-11-23 17:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (3, 7, 4, 3, '包裹被放在最上层，够不着，希望下次放低一点。', '', '2026-11-24 13:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (4, 10, 5, 5, '短信通知很及时，取件码一目了然，五星好评。', '已反馈给站点负责人，感谢支持！', '2026-11-25 09:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (5, 13, 6, 4, '排队有点久，高峰期建议增加自助取件设备。', '', '2026-11-26 05:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (6, 16, 7, 5, '寄件价格实惠，打包也很专业，会再来。', '', '2026-11-27 01:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (7, 19, 8, 3, '有一次没收到短信，后来在 App 里查到了取件码。', '感谢您的反馈，我们会持续改进服务。', '2026-11-27 21:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (8, 22, 9, 5, '驿站环境干净，营业时间长，很适合上班族。', '', '2026-11-28 17:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (9, 25, 10, 5, '大件包裹帮忙搬到车上，服务很到位。', '已反馈给站点负责人，感谢支持！', '2026-11-29 13:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (10, 28, 2, 4, '取件码输错了一次，系统提示很明确。', '', '2026-11-30 09:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (11, 31, 3, 3, '希望增加上门送件服务，老人家取件不方便。', '', '2026-12-01 05:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (12, 34, 4, 4, '整体体验不错，比快递柜灵活。', '感谢您的反馈，我们会持续改进服务。', '2026-12-02 01:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (13, 37, 5, 5, '第一次寄件，流程指引清晰，10 分钟搞定。', '', '2026-12-02 21:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (14, 40, 6, 3, '货架编号有点绕，建议在门口放一张平面图。', '已反馈给站点负责人，感谢支持！', '2026-12-03 17:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (15, 43, 7, 5, '夜间取件也开放，很赞。', '', '2026-12-04 13:00:00');
INSERT INTO wan_comment (wan_id, wan_parcel_id, wan_user_id, wan_rating, wan_content, wan_reply, wan_created_at) VALUES (16, 46, 8, 5, '客服回复很快，问题当天就解决了。', '', '2026-12-05 09:00:00');

-- ------------------------------ 5. wan_favorite ------------------------------
DROP TABLE IF EXISTS wan_favorite;
CREATE TABLE wan_favorite (
  wan_id           INTEGER PRIMARY KEY AUTOINCREMENT,
  wan_user_id      INTEGER NOT NULL,
  wan_parcel_id    INTEGER NOT NULL,
  wan_created_at   TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE (wan_user_id, wan_parcel_id),
  FOREIGN KEY (wan_user_id)   REFERENCES wan_user(wan_id)   ON DELETE CASCADE,
  FOREIGN KEY (wan_parcel_id) REFERENCES wan_parcel(wan_id) ON DELETE CASCADE
);

INSERT INTO wan_favorite (wan_id, wan_user_id, wan_parcel_id, wan_created_at) VALUES (1, 2, 1, '2026-11-21 09:00:00');
INSERT INTO wan_favorite (wan_id, wan_user_id, wan_parcel_id, wan_created_at) VALUES (2, 2, 4, '2026-11-21 21:00:00');
INSERT INTO wan_favorite (wan_id, wan_user_id, wan_parcel_id, wan_created_at) VALUES (3, 2, 9, '2026-11-22 09:00:00');
INSERT INTO wan_favorite (wan_id, wan_user_id, wan_parcel_id, wan_created_at) VALUES (4, 2, 17, '2026-11-22 21:00:00');
INSERT INTO wan_favorite (wan_id, wan_user_id, wan_parcel_id, wan_created_at) VALUES (5, 3, 2, '2026-11-23 09:00:00');
INSERT INTO wan_favorite (wan_id, wan_user_id, wan_parcel_id, wan_created_at) VALUES (6, 3, 6, '2026-11-23 21:00:00');
INSERT INTO wan_favorite (wan_id, wan_user_id, wan_parcel_id, wan_created_at) VALUES (7, 4, 3, '2026-11-24 09:00:00');

COMMIT;
PRAGMA foreign_keys = ON;
