/* ============================================================================
 * 文件名：wanCommentRoutes.js（服务评价）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 接口：GET  /api/comments       评价列表（可按 parcelId 过滤）
 *       POST /api/comments       提交评价（需 token）
 * ==========================================================================*/
const express = require('express');
const { wanDb, wanOk, wanFail } = require('../db');
const { wanRequireAuth } = require('../middleware/wanAuth');

const router = express.Router();

router.get('/', (req, res) => {
  const parcelId = req.query.parcelId ? Number(req.query.parcelId) : 0;
  const size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 8));
  const whereSql = parcelId ? 'WHERE m.wan_parcel_id = ?' : '';
  const args = parcelId ? [parcelId] : [];

  const list = wanDb.prepare(
    `SELECT m.wan_id, m.wan_parcel_id, m.wan_user_id, m.wan_rating, m.wan_content, m.wan_reply,
            m.wan_created_at, u.wan_username, u.wan_realname, p.wan_tracking_no
     FROM wan_comment m
     LEFT JOIN wan_user u ON u.wan_id = m.wan_user_id
     LEFT JOIN wan_parcel p ON p.wan_id = m.wan_parcel_id
     ${whereSql}
     ORDER BY m.wan_id DESC LIMIT ?`
  ).all(...args, size);

  const stat = wanDb.prepare(
    `SELECT COUNT(*) AS wan_total, ROUND(AVG(m.wan_rating), 1) AS wan_avg
     FROM wan_comment m ${whereSql}`
  ).get(...args);

  return wanOk(res, { list, total: stat.wan_total, avgRating: stat.wan_avg || 0 });
});

router.post('/', wanRequireAuth, (req, res) => {
  const { parcelId, rating, content } = req.body || {};
  const pid = Number(parcelId);
  if (!Number.isInteger(pid) || pid <= 0) return wanFail(res, 400, '参数 parcelId 无效');
  if (!content || String(content).trim().length < 5) return wanFail(res, 400, '评价内容不少于 5 个字');
  const rate = Math.min(5, Math.max(1, Number(rating) || 5));

  const parcel = wanDb.prepare('SELECT wan_id FROM wan_parcel WHERE wan_id = ?').get(pid);
  if (!parcel) return wanFail(res, 404, '包裹不存在');

  const info = wanDb.prepare(
    `INSERT INTO wan_comment (wan_parcel_id, wan_user_id, wan_rating, wan_content) VALUES (?, ?, ?, ?)`
  ).run(pid, req.wanUser.wan_id, rate, String(content).trim());

  const comment = wanDb.prepare(
    `SELECT m.wan_id, m.wan_parcel_id, m.wan_rating, m.wan_content, m.wan_reply, m.wan_created_at,
            u.wan_username, u.wan_realname
     FROM wan_comment m LEFT JOIN wan_user u ON u.wan_id = m.wan_user_id WHERE m.wan_id = ?`
  ).get(info.lastInsertRowid);
  return wanOk(res, { comment }, '评价提交成功');
});

module.exports = router;
