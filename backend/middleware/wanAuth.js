/* ============================================================================
 * 文件名：wanAuth.js（鉴权中间件）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 说明：JWT 校验。token 由登录接口签发，前端存 localStorage 并在请求头携带
 * ==========================================================================*/
const jwt = require('jsonwebtoken');
const { wanDb, wanFail } = require('../db');

const WAN_JWT_SECRET = process.env.WAN_JWT_SECRET || 'wan-station-24001010412-secret';
const WAN_JWT_EXPIRES = process.env.WAN_JWT_EXPIRES || '7d';

/** 签发 token */
function wanSignToken(user) {
  return jwt.sign(
    { wanId: user.wan_id, wanUsername: user.wan_username, wanRole: user.wan_role },
    WAN_JWT_SECRET,
    { expiresIn: WAN_JWT_EXPIRES }
  );
}

/** 从请求头 / query 中取 token */
function wanPickToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  if (req.query && req.query.token) return String(req.query.token);
  return '';
}

/** 必须登录 */
function wanRequireAuth(req, res, next) {
  const token = wanPickToken(req);
  if (!token) return wanFail(res, 401, '未登录，请先登录');
  try {
    const payload = jwt.verify(token, WAN_JWT_SECRET);
    const user = wanDb.prepare(
      'SELECT wan_id, wan_username, wan_realname, wan_phone, wan_email, wan_address, wan_role, wan_status FROM wan_user WHERE wan_id = ?'
    ).get(payload.wanId);
    if (!user) return wanFail(res, 401, '登录状态已失效，请重新登录');
    if (user.wan_status !== 1) return wanFail(res, 403, '账号已被禁用');
    req.wanUser = user;
    next();
  } catch (e) {
    return wanFail(res, 401, '登录状态已过期，请重新登录');
  }
}

/** 必须是管理员 */
function wanRequireAdmin(req, res, next) {
  wanRequireAuth(req, res, () => {
    if (req.wanUser.wan_role !== 'admin') return wanFail(res, 403, '无管理员权限');
    next();
  });
}

/** 可选登录：有 token 且有效时注入 req.wanUser，没有或无效也不拦截（用于 AI 客服等公开接口） */
function wanOptionalAuth(req, res, next) {
  const token = wanPickToken(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, WAN_JWT_SECRET);
    const user = wanDb.prepare(
      'SELECT wan_id, wan_username, wan_realname, wan_phone, wan_email, wan_address, wan_role, wan_status FROM wan_user WHERE wan_id = ?'
    ).get(payload.wanId);
    if (user && user.wan_status === 1) req.wanUser = user;
  } catch (e) {
    /* token 无效时按未登录处理 */
  }
  next();
}

module.exports = { wanSignToken, wanRequireAuth, wanRequireAdmin, wanOptionalAuth, WAN_JWT_SECRET };
