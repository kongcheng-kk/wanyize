/* ============================================================================
 * 文件名：wanParcelRoutes.js（包裹：列表 / 详情 / 搜索 / 查件 / 寄件）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 接口：GET  /api/parcels            列表（分页 + 分类 + 状态筛选）
 *       GET  /api/parcels/search     关键词搜索（分页）
 *       GET  /api/parcels/track      按运单号 / 手机号查件
 *       GET  /api/parcels/mine       我的包裹（需 token）
 *       GET  /api/parcels/:id        详情
 *       POST /api/parcels            寄件下单（需 token）
 * ==========================================================================*/
const express = require('express');
const { wanDb, wanOk, wanFail } = require('../db');
const { wanRequireAuth } = require('../middleware/wanAuth');

const router = express.Router();

/** 统一的查询字段：包裹 + 快递公司 + 用户名 */
const WAN_PARCEL_SELECT = `
  SELECT p.wan_id, p.wan_tracking_no, p.wan_company_id, p.wan_user_id,
         p.wan_receiver_name, p.wan_receiver_phone, p.wan_pickup_code, p.wan_cabinet,
         p.wan_status, p.wan_weight, p.wan_size, p.wan_origin, p.wan_cover, p.wan_remark,
         p.wan_in_time, p.wan_out_time, p.wan_created_at,
         c.wan_name AS wan_company_name, c.wan_code AS wan_company_code, c.wan_phone AS wan_company_phone,
         u.wan_username AS wan_username
  FROM wan_parcel p
  LEFT JOIN wan_company c ON c.wan_id = p.wan_company_id
  LEFT JOIN wan_user u ON u.wan_id = p.wan_user_id
`;

const wanPage = (req) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 8));
  return { page, size, offset: (page - 1) * size };
};

/** 列表 */
router.get('/', (req, res) => {
  const { page, size, offset } = wanPage(req);
  const where = [];
  const args = [];
  if (req.query.companyId) { where.push('p.wan_company_id = ?'); args.push(Number(req.query.companyId)); }
  if (req.query.status) { where.push('p.wan_status = ?'); args.push(String(req.query.status)); }
  if (req.query.userId) { where.push('p.wan_user_id = ?'); args.push(Number(req.query.userId)); }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const total = wanDb.prepare(`SELECT COUNT(*) AS c FROM wan_parcel p ${whereSql}`).get(...args).c;
  const list = wanDb.prepare(
    `${WAN_PARCEL_SELECT} ${whereSql} ORDER BY p.wan_in_time DESC, p.wan_id DESC LIMIT ? OFFSET ?`
  ).all(...args, size, offset);

  return wanOk(res, { list, total, page, size, totalPages: Math.ceil(total / size) });
});

/** 搜索 */
router.get('/search', (req, res) => {
  const { page, size, offset } = wanPage(req);
  const kw = String(req.query.kw || '').trim();
  if (!kw) return wanFail(res, 400, '请输入搜索关键词');
  const like = `%${kw}%`;
  const whereSql = `WHERE p.wan_tracking_no LIKE ? OR p.wan_receiver_name LIKE ?
                       OR p.wan_receiver_phone LIKE ? OR p.wan_origin LIKE ?
                       OR c.wan_name LIKE ? OR p.wan_cabinet LIKE ?`;
  const args = [like, like, like, like, like, like];

  const total = wanDb.prepare(
    `SELECT COUNT(*) AS c FROM wan_parcel p LEFT JOIN wan_company c ON c.wan_id = p.wan_company_id ${whereSql}`
  ).get(...args).c;
  const list = wanDb.prepare(
    `${WAN_PARCEL_SELECT} ${whereSql} ORDER BY p.wan_in_time DESC LIMIT ? OFFSET ?`
  ).all(...args, size, offset);

  return wanOk(res, { list, total, page, size, totalPages: Math.ceil(total / size), kw });
});

/** 按运单号 / 手机号查件（首页查件框） */
router.get('/track', (req, res) => {
  const no = String(req.query.no || '').trim();
  if (!no) return wanFail(res, 400, '请输入运单号或手机号');
  const list = wanDb.prepare(
    `${WAN_PARCEL_SELECT} WHERE p.wan_tracking_no = ? OR p.wan_receiver_phone = ?
     ORDER BY p.wan_in_time DESC LIMIT 20`
  ).all(no, no);
  return wanOk(res, { list, total: list.length, no });
});

/** 我的包裹 */
router.get('/mine', wanRequireAuth, (req, res) => {
  const { page, size, offset } = wanPage(req);
  const status = req.query.status ? String(req.query.status) : '';
  const whereSql = status ? 'WHERE p.wan_user_id = ? AND p.wan_status = ?' : 'WHERE p.wan_user_id = ?';
  const args = status ? [req.wanUser.wan_id, status] : [req.wanUser.wan_id];

  const total = wanDb.prepare(`SELECT COUNT(*) AS c FROM wan_parcel p ${whereSql}`).get(...args).c;
  const list = wanDb.prepare(
    `${WAN_PARCEL_SELECT} ${whereSql} ORDER BY p.wan_in_time DESC LIMIT ? OFFSET ?`
  ).all(...args, size, offset);
  return wanOk(res, { list, total, page, size, totalPages: Math.ceil(total / size) });
});

/** 详情 */
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return wanFail(res, 400, '参数 id 无效');
  const parcel = wanDb.prepare(`${WAN_PARCEL_SELECT} WHERE p.wan_id = ?`).get(id);
  if (!parcel) return wanFail(res, 404, '包裹不存在');

  const comments = wanDb.prepare(
    `SELECT m.wan_id, m.wan_rating, m.wan_content, m.wan_reply, m.wan_created_at, u.wan_username, u.wan_realname
     FROM wan_comment m LEFT JOIN wan_user u ON u.wan_id = m.wan_user_id
     WHERE m.wan_parcel_id = ? ORDER BY m.wan_id DESC`
  ).all(id);

  const related = wanDb.prepare(
    `${WAN_PARCEL_SELECT} WHERE p.wan_company_id = ? AND p.wan_id <> ? ORDER BY p.wan_in_time DESC LIMIT 4`
  ).all(parcel.wan_company_id, id);

  const track = [
    { wan_time: parcel.wan_created_at, wan_text: '包裹已下单，等待揽收' },
    { wan_time: parcel.wan_in_time, wan_text: `包裹已到达驿站，存放于 ${parcel.wan_cabinet} 货架` }
  ];
  if (parcel.wan_status === 'picked') {
    track.push({ wan_time: parcel.wan_out_time, wan_text: '包裹已取件，感谢使用菜鸟驿站' });
  } else if (parcel.wan_status === 'returning') {
    track.push({ wan_time: parcel.wan_in_time, wan_text: '包裹超期未取，正在退回寄件人' });
  } else if (parcel.wan_status === 'shipping') {
    track.push({ wan_time: parcel.wan_in_time, wan_text: '包裹运输中，暂未入库' });
  }

  track.sort((a, b) => String(a.wan_time).localeCompare(String(b.wan_time)));

  return wanOk(res, { parcel, comments, related, track });
});

/** 寄件下单 */
router.post('/', wanRequireAuth, (req, res) => {
  const b = req.body || {};
  const companyId = Number(b.companyId);
  if (!Number.isInteger(companyId) || companyId <= 0) return wanFail(res, 400, '请选择快递公司');
  if (!b.receiverName || !String(b.receiverName).trim()) return wanFail(res, 400, '请填写收件人姓名');
  if (!/^1[3-9]\d{9}$/.test(String(b.receiverPhone || ''))) return wanFail(res, 400, '收件人手机号格式不正确');
  if (!b.origin || !String(b.origin).trim()) return wanFail(res, 400, '请填写寄件地');

  const company = wanDb.prepare('SELECT wan_id, wan_code FROM wan_company WHERE wan_id = ?').get(companyId);
  if (!company) return wanFail(res, 404, '快递公司不存在');

  const trackingNo = `${company.wan_code}${Date.now().toString().slice(-12)}`;
  const pickupCode = `${String(Math.floor(Math.random() * 9) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 20) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
  const cabinet = `${'ABCDEF'[Math.floor(Math.random() * 6)]}-0${Math.floor(Math.random() * 3) + 1}-0${Math.floor(Math.random() * 9) + 1}`;

  const info = wanDb.prepare(
    `INSERT INTO wan_parcel
     (wan_tracking_no, wan_company_id, wan_user_id, wan_receiver_name, wan_receiver_phone,
      wan_pickup_code, wan_cabinet, wan_status, wan_weight, wan_size, wan_origin, wan_cover, wan_remark)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?)`
  ).run(
    trackingNo, companyId, req.wanUser.wan_id,
    String(b.receiverName).trim(), String(b.receiverPhone).trim(),
    pickupCode, cabinet,
    Number(b.weight) || 1,
    String(b.size || '中件（1-5kg）'),
    String(b.origin).trim(),
    `parcel${Math.floor(Math.random() * 8) + 1}.jpg`,
    String(b.remark || '')
  );

  const parcel = wanDb.prepare(`${WAN_PARCEL_SELECT} WHERE p.wan_id = ?`).get(info.lastInsertRowid);
  return wanOk(res, { parcel }, '寄件下单成功');
});

module.exports = router;
