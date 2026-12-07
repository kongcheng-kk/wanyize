/* ============================================================================
 * 文件名：wanAuthRoutes.js（登录注册接口）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 接口：POST /api/auth/register  注册
 *       POST /api/auth/login     登录
 *       GET  /api/auth/me        当前登录用户（需 token）
 *       PUT  /api/auth/profile   修改个人资料（需 token）
 *       PUT  /api/auth/password  修改密码（需 token）
 * ==========================================================================*/
const express = require('express');
const bcrypt = require('bcryptjs');
const { wanDb, wanOk, wanFail } = require('../db');
const { wanSignToken, wanRequireAuth } = require('../middleware/wanAuth');

const router = express.Router();

const WAN_RE_USERNAME = /^[a-zA-Z][a-zA-Z0-9_]{3,19}$/;
const WAN_RE_PHONE = /^1[3-9]\d{9}$/;
const WAN_RE_EMAIL = /^[\w.\-]+@[\w\-]+(\.[\w\-]+)+$/;

/** 注册 */
router.post('/register', (req, res) => {
  const { username, password, realname, phone, email } = req.body || {};
  if (!WAN_RE_USERNAME.test(username || '')) {
    return wanFail(res, 400, '用户名需以字母开头，4-20 位字母数字下划线');
  }
  if (!password || String(password).length < 6) {
    return wanFail(res, 400, '密码长度不能少于 6 位');
  }
  if (!WAN_RE_PHONE.test(phone || '')) {
    return wanFail(res, 400, '手机号格式不正确');
  }
  if (email && !WAN_RE_EMAIL.test(email)) {
    return wanFail(res, 400, '邮箱格式不正确');
  }
  const exists = wanDb.prepare('SELECT wan_id FROM wan_user WHERE wan_username = ?').get(username);
  if (exists) return wanFail(res, 409, '用户名已被占用，请更换');

  const info = wanDb.prepare(
    `INSERT INTO wan_user (wan_username, wan_password, wan_realname, wan_phone, wan_email, wan_role, wan_status)
     VALUES (?, ?, ?, ?, ?, 'user', 1)`
  ).run(username, bcrypt.hashSync(String(password), 10), realname || '', phone, email || '');

  const user = wanDb.prepare(
    'SELECT wan_id, wan_username, wan_realname, wan_phone, wan_email, wan_address, wan_role FROM wan_user WHERE wan_id = ?'
  ).get(info.lastInsertRowid);

  return wanOk(res, { token: wanSignToken(user), user }, '注册成功');
});

/** 登录 */
router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return wanFail(res, 400, '请输入用户名和密码');

  const user = wanDb.prepare('SELECT * FROM wan_user WHERE wan_username = ?').get(username);
  if (!user) return wanFail(res, 401, '用户名或密码错误');
  if (user.wan_status !== 1) return wanFail(res, 403, '账号已被禁用，请联系管理员');
  if (!bcrypt.compareSync(String(password), user.wan_password)) {
    return wanFail(res, 401, '用户名或密码错误');
  }

  const safeUser = {
    wan_id: user.wan_id,
    wan_username: user.wan_username,
    wan_realname: user.wan_realname,
    wan_phone: user.wan_phone,
    wan_email: user.wan_email,
    wan_address: user.wan_address,
    wan_role: user.wan_role
  };
  return wanOk(res, { token: wanSignToken(user), user: safeUser }, '登录成功');
});

/** 当前登录用户 */
router.get('/me', wanRequireAuth, (req, res) => wanOk(res, { user: req.wanUser }));

/** 修改个人资料 */
router.put('/profile', wanRequireAuth, (req, res) => {
  const { realname, phone, email, address } = req.body || {};
  if (phone && !WAN_RE_PHONE.test(phone)) return wanFail(res, 400, '手机号格式不正确');
  if (email && !WAN_RE_EMAIL.test(email)) return wanFail(res, 400, '邮箱格式不正确');

  wanDb.prepare(
    `UPDATE wan_user SET wan_realname = ?, wan_phone = ?, wan_email = ?, wan_address = ? WHERE wan_id = ?`
  ).run(realname || '', phone || '', email || '', address || '', req.wanUser.wan_id);

  const user = wanDb.prepare(
    'SELECT wan_id, wan_username, wan_realname, wan_phone, wan_email, wan_address, wan_role FROM wan_user WHERE wan_id = ?'
  ).get(req.wanUser.wan_id);
  return wanOk(res, { user }, '资料已保存');
});

/** 修改密码 */
router.put('/password', wanRequireAuth, (req, res) => {
  const { oldPassword, newPassword } = req.body || {};
  if (!newPassword || String(newPassword).length < 6) {
    return wanFail(res, 400, '新密码长度不能少于 6 位');
  }
  const row = wanDb.prepare('SELECT wan_password FROM wan_user WHERE wan_id = ?').get(req.wanUser.wan_id);
  if (!bcrypt.compareSync(String(oldPassword || ''), row.wan_password)) {
    return wanFail(res, 400, '原密码不正确');
  }
  wanDb.prepare('UPDATE wan_user SET wan_password = ? WHERE wan_id = ?')
    .run(bcrypt.hashSync(String(newPassword), 10), req.wanUser.wan_id);
  return wanOk(res, null, '密码修改成功');
});

module.exports = router;
