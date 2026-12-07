/* ============================================================================
 * 文件名：wanAdminRoutes.js（后台管理接口）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 说明：全部接口需要登录且为 admin 角色，未登录返回 401、无权限返回 403
 * 接口：GET    /api/admin/stats/overview   仪表盘统计（图表数据来源）
 *       GET    /api/admin/:entity          列表（搜索 + 分页）
 *       GET    /api/admin/:entity/:id      详情
 *       POST   /api/admin/:entity          新增
 *       PUT    /api/admin/:entity/:id      修改
 *       DELETE /api/admin/:entity/:id      删除
 *       entity ∈ parcels | companies | users | comments
 * ==========================================================================*/
const express = require('express');
const bcrypt = require('bcryptjs');
const { wanDb, wanOk, wanFail } = require('../db');
const { wanRequireAdmin } = require('../middleware/wanAuth');

const router = express.Router();
router.use(wanRequireAdmin);

/* ------------------------- 实体配置（字段白名单） ------------------------- */
const WAN_ENTITIES = {
  parcels: {
    table: 'wan_parcel',
    pk: 'wan_id',
    searchable: ['p.wan_tracking_no', 'p.wan_receiver_name', 'p.wan_receiver_phone', 'p.wan_cabinet', 'p.wan_origin'],
    order: 'p.wan_in_time DESC, p.wan_id DESC',
    fields: ['wan_tracking_no', 'wan_company_id', 'wan_user_id', 'wan_receiver_name', 'wan_receiver_phone',
      'wan_pickup_code', 'wan_cabinet', 'wan_status', 'wan_weight', 'wan_size', 'wan_origin',
      'wan_cover', 'wan_remark', 'wan_in_time', 'wan_out_time'],
    required: ['wan_tracking_no', 'wan_company_id', 'wan_receiver_name', 'wan_receiver_phone'],
    listSql: `SELECT p.*, c.wan_name AS wan_company_name, c.wan_code AS wan_company_code,
                     u.wan_username AS wan_username
              FROM wan_parcel p
              LEFT JOIN wan_company c ON c.wan_id = p.wan_company_id
              LEFT JOIN wan_user u ON u.wan_id = p.wan_user_id`,
    countSql: `FROM wan_parcel p
               LEFT JOIN wan_company c ON c.wan_id = p.wan_company_id
               LEFT JOIN wan_user u ON u.wan_id = p.wan_user_id`
  },
  companies: {
    table: 'wan_company',
    pk: 'wan_id',
    searchable: ['c.wan_name', 'c.wan_code', 'c.wan_phone', 'c.wan_desc'],
    order: 'c.wan_sort ASC, c.wan_id ASC',
    fields: ['wan_name', 'wan_code', 'wan_logo', 'wan_phone', 'wan_desc', 'wan_sort', 'wan_status'],
    required: ['wan_name', 'wan_code'],
    listSql: `SELECT c.*, (SELECT COUNT(*) FROM wan_parcel p WHERE p.wan_company_id = c.wan_id) AS wan_parcel_count
              FROM wan_company c`,
    countSql: 'FROM wan_company c'
  },
  users: {
    table: 'wan_user',
    pk: 'wan_id',
    searchable: ['u.wan_username', 'u.wan_realname', 'u.wan_phone', 'u.wan_email'],
    order: 'u.wan_id ASC',
    fields: ['wan_username', 'wan_realname', 'wan_phone', 'wan_email', 'wan_address', 'wan_role', 'wan_status'],
    required: ['wan_username'],
    hide: ['wan_password'],
    listSql: `SELECT u.wan_id, u.wan_username, u.wan_realname, u.wan_phone, u.wan_email, u.wan_address,
                     u.wan_role, u.wan_status, u.wan_created_at,
                     (SELECT COUNT(*) FROM wan_parcel p WHERE p.wan_user_id = u.wan_id) AS wan_parcel_count
              FROM wan_user u`,
    countSql: 'FROM wan_user u'
  },
  comments: {
    table: 'wan_comment',
    pk: 'wan_id',
    searchable: ['m.wan_content', 'm.wan_reply'],
    order: 'm.wan_id DESC',
    fields: ['wan_parcel_id', 'wan_user_id', 'wan_rating', 'wan_content', 'wan_reply'],
    required: ['wan_parcel_id', 'wan_user_id', 'wan_content'],
    listSql: `SELECT m.*, u.wan_username, p.wan_tracking_no
              FROM wan_comment m
              LEFT JOIN wan_user u ON u.wan_id = m.wan_user_id
              LEFT JOIN wan_parcel p ON p.wan_id = m.wan_parcel_id`,
    countSql: `FROM wan_comment m
               LEFT JOIN wan_user u ON u.wan_id = m.wan_user_id
               LEFT JOIN wan_parcel p ON p.wan_id = m.wan_parcel_id`
  }
};

const wanEntity = (req, res, next) => {
  const cfg = WAN_ENTITIES[req.params.entity];
  if (!cfg) return wanFail(res, 404, '实体不存在');
  req.wanCfg = cfg;
  next();
};

/* ------------------------------ 仪表盘统计 ------------------------------ */
router.get('/stats/overview', (req, res) => {
  const one = (sql) => wanDb.prepare(sql).get();
  const all = (sql) => wanDb.prepare(sql).all();

  const totals = {
    wan_parcel_total: one('SELECT COUNT(*) AS c FROM wan_parcel').c,
    wan_parcel_pending: one("SELECT COUNT(*) AS c FROM wan_parcel WHERE wan_status = 'pending'").c,
    wan_parcel_picked: one("SELECT COUNT(*) AS c FROM wan_parcel WHERE wan_status = 'picked'").c,
    wan_user_total: one('SELECT COUNT(*) AS c FROM wan_user').c,
    wan_company_total: one('SELECT COUNT(*) AS c FROM wan_company').c,
    wan_comment_total: one('SELECT COUNT(*) AS c FROM wan_comment').c,
    wan_comment_avg: one('SELECT ROUND(AVG(wan_rating),1) AS a FROM wan_comment').a || 0
  };

  const byCompany = all(
    `SELECT c.wan_name AS wan_name, COUNT(p.wan_id) AS wan_count
     FROM wan_company c LEFT JOIN wan_parcel p ON p.wan_company_id = c.wan_id
     GROUP BY c.wan_id ORDER BY wan_count DESC`
  );

  const byStatus = all(
    `SELECT wan_status AS wan_status, COUNT(*) AS wan_count FROM wan_parcel GROUP BY wan_status`
  ).map((r) => ({
    wan_status: r.wan_status,
    wan_count: r.wan_count,
    wan_label: { pending: '待取件', picked: '已取件', shipping: '派送中', returning: '退回中' }[r.wan_status] || r.wan_status
  }));

  const byDay = all(
    `SELECT substr(wan_in_time, 1, 10) AS wan_day, COUNT(*) AS wan_count
     FROM wan_parcel GROUP BY wan_day ORDER BY wan_day DESC LIMIT 7`
  ).reverse();

  const byRating = all(
    `SELECT wan_rating AS wan_rating, COUNT(*) AS wan_count FROM wan_comment GROUP BY wan_rating ORDER BY wan_rating DESC`
  );

  return wanOk(res, { totals, byCompany, byStatus, byDay, byRating });
});

/* -------------------------------- 列表 -------------------------------- */
router.get('/:entity', wanEntity, (req, res) => {
  const cfg = req.wanCfg;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 8));
  const offset = (page - 1) * size;
  const kw = String(req.query.kw || '').trim();

  const where = [];
  const args = [];
  if (kw && cfg.searchable.length) {
    where.push(`(${cfg.searchable.map((f) => `${f} LIKE ?`).join(' OR ')})`);
    cfg.searchable.forEach(() => args.push(`%${kw}%`));
  }
  if (req.query.status && cfg.table === 'wan_parcel') {
    where.push('p.wan_status = ?');
    args.push(String(req.query.status));
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const total = wanDb.prepare(`SELECT COUNT(*) AS c ${cfg.countSql} ${whereSql}`).get(...args).c;
  const list = wanDb.prepare(
    `${cfg.listSql} ${whereSql} ORDER BY ${cfg.order} LIMIT ? OFFSET ?`
  ).all(...args, size, offset);

  return wanOk(res, { list, total, page, size, totalPages: Math.ceil(total / size), kw });
});

/* -------------------------------- 详情 -------------------------------- */
router.get('/:entity/:id', wanEntity, (req, res) => {
  const cfg = req.wanCfg;
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return wanFail(res, 400, '参数 id 无效');
  const row = wanDb.prepare(`SELECT * FROM ${cfg.table} WHERE ${cfg.pk} = ?`).get(id);
  if (!row) return wanFail(res, 404, '记录不存在');
  if (cfg.hide) cfg.hide.forEach((f) => delete row[f]);
  return wanOk(res, { row });
});

/* -------------------------------- 新增 -------------------------------- */
router.post('/:entity', wanEntity, (req, res) => {
  const cfg = req.wanCfg;
  const body = req.body || {};
  for (const f of cfg.required) {
    if (body[f] === undefined || body[f] === null || String(body[f]).trim() === '') {
      return wanFail(res, 400, `缺少必填字段：${f}`);
    }
  }
  const cols = [];
  const vals = [];
  cfg.fields.forEach((f) => {
    if (body[f] !== undefined) { cols.push(f); vals.push(body[f]); }
  });
  if (cfg.table === 'wan_user') {
    if (!body.wan_password || String(body.wan_password).length < 6) {
      return wanFail(res, 400, '新增用户必须设置不少于 6 位的密码');
    }
    cols.push('wan_password');
    vals.push(bcrypt.hashSync(String(body.wan_password), 10));
  }
  if (!cols.length) return wanFail(res, 400, '没有可写入的字段');

  try {
    const info = wanDb.prepare(
      `INSERT INTO ${cfg.table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`
    ).run(...vals);
    const row = wanDb.prepare(`SELECT * FROM ${cfg.table} WHERE ${cfg.pk} = ?`).get(info.lastInsertRowid);
    if (cfg.hide) cfg.hide.forEach((f) => delete row[f]);
    return wanOk(res, { row }, '新增成功');
  } catch (e) {
    return wanFail(res, 409, `新增失败：${e.message}`);
  }
});

/* -------------------------------- 修改 -------------------------------- */
router.put('/:entity/:id', wanEntity, (req, res) => {
  const cfg = req.wanCfg;
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return wanFail(res, 400, '参数 id 无效');
  const exists = wanDb.prepare(`SELECT ${cfg.pk} FROM ${cfg.table} WHERE ${cfg.pk} = ?`).get(id);
  if (!exists) return wanFail(res, 404, '记录不存在');

  const body = req.body || {};
  const sets = [];
  const vals = [];
  cfg.fields.forEach((f) => {
    if (body[f] !== undefined) { sets.push(`${f} = ?`); vals.push(body[f]); }
  });
  if (cfg.table === 'wan_user' && body.wan_password) {
    if (String(body.wan_password).length < 6) return wanFail(res, 400, '密码不少于 6 位');
    sets.push('wan_password = ?');
    vals.push(bcrypt.hashSync(String(body.wan_password), 10));
  }
  if (!sets.length) return wanFail(res, 400, '没有可更新的字段');

  try {
    wanDb.prepare(`UPDATE ${cfg.table} SET ${sets.join(', ')} WHERE ${cfg.pk} = ?`).run(...vals, id);
    const row = wanDb.prepare(`SELECT * FROM ${cfg.table} WHERE ${cfg.pk} = ?`).get(id);
    if (cfg.hide) cfg.hide.forEach((f) => delete row[f]);
    return wanOk(res, { row }, '修改成功');
  } catch (e) {
    return wanFail(res, 409, `修改失败：${e.message}`);
  }
});

/* -------------------------------- 删除 -------------------------------- */
router.delete('/:entity/:id', wanEntity, (req, res) => {
  const cfg = req.wanCfg;
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return wanFail(res, 400, '参数 id 无效');
  const exists = wanDb.prepare(`SELECT ${cfg.pk} FROM ${cfg.table} WHERE ${cfg.pk} = ?`).get(id);
  if (!exists) return wanFail(res, 404, '记录不存在');

  wanDb.prepare(`DELETE FROM ${cfg.table} WHERE ${cfg.pk} = ?`).run(id);
  return wanOk(res, { id }, '删除成功');
});

module.exports = router;
