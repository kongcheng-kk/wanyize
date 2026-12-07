/* ============================================================================
 * 文件名：wanCompanyRoutes.js（快递公司 / 分类）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 接口：GET /api/companies      全部快递公司（含每个公司的包裹数量）
 *       GET /api/companies/:id  单个公司详情
 * ==========================================================================*/
const express = require('express');
const { wanDb, wanOk, wanFail } = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  const list = wanDb.prepare(
    `SELECT c.wan_id, c.wan_name, c.wan_code, c.wan_logo, c.wan_phone, c.wan_desc, c.wan_sort,
            (SELECT COUNT(*) FROM wan_parcel p WHERE p.wan_company_id = c.wan_id) AS wan_parcel_count
     FROM wan_company c
     WHERE c.wan_status = 1
     ORDER BY c.wan_sort ASC, c.wan_id ASC`
  ).all();
  return wanOk(res, { list, total: list.length });
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return wanFail(res, 400, '参数 id 无效');
  const company = wanDb.prepare(
    `SELECT c.wan_id, c.wan_name, c.wan_code, c.wan_logo, c.wan_phone, c.wan_desc, c.wan_sort,
            (SELECT COUNT(*) FROM wan_parcel p WHERE p.wan_company_id = c.wan_id) AS wan_parcel_count
     FROM wan_company c WHERE c.wan_id = ?`
  ).get(id);
  if (!company) return wanFail(res, 404, '快递公司不存在');
  return wanOk(res, { company });
});

module.exports = router;
