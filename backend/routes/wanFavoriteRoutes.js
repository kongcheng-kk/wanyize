/* ============================================================================
 * 文件名：wanFavoriteRoutes.js（我的收藏）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 接口：GET    /api/favorites             我的收藏列表（需 token）
 *       POST   /api/favorites             加入收藏（需 token）
 *       DELETE /api/favorites/:parcelId   取消收藏（需 token）
 * ==========================================================================*/
const express = require('express');
const { wanDb, wanOk, wanFail } = require('../db');
const { wanRequireAuth } = require('../middleware/wanAuth');

const router = express.Router();

router.get('/', wanRequireAuth, (req, res) => {
  const list = wanDb.prepare(
    `SELECT f.wan_id AS wan_fav_id, f.wan_created_at AS wan_fav_time,
            p.wan_id, p.wan_tracking_no, p.wan_receiver_name, p.wan_status, p.wan_cabinet,
            p.wan_pickup_code, p.wan_in_time, p.wan_cover,
            c.wan_name AS wan_company_name, c.wan_code AS wan_company_code
     FROM wan_favorite f
     JOIN wan_parcel p ON p.wan_id = f.wan_parcel_id
     LEFT JOIN wan_company c ON c.wan_id = p.wan_company_id
     WHERE f.wan_user_id = ?
     ORDER BY f.wan_id DESC`
  ).all(req.wanUser.wan_id);
  return wanOk(res, { list, total: list.length });
});

router.post('/', wanRequireAuth, (req, res) => {
  const parcelId = Number((req.body || {}).parcelId);
  if (!Number.isInteger(parcelId) || parcelId <= 0) return wanFail(res, 400, '参数 parcelId 无效');
  const parcel = wanDb.prepare('SELECT wan_id FROM wan_parcel WHERE wan_id = ?').get(parcelId);
  if (!parcel) return wanFail(res, 404, '包裹不存在');

  wanDb.prepare(
    'INSERT OR IGNORE INTO wan_favorite (wan_user_id, wan_parcel_id) VALUES (?, ?)'
  ).run(req.wanUser.wan_id, parcelId);
  return wanOk(res, { parcelId }, '已加入收藏');
});

router.delete('/:parcelId', wanRequireAuth, (req, res) => {
  const parcelId = Number(req.params.parcelId);
  if (!Number.isInteger(parcelId) || parcelId <= 0) return wanFail(res, 400, '参数 parcelId 无效');
  wanDb.prepare('DELETE FROM wan_favorite WHERE wan_user_id = ? AND wan_parcel_id = ?')
    .run(req.wanUser.wan_id, parcelId);
  return wanOk(res, { parcelId }, '已取消收藏');
});

module.exports = router;
