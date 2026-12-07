/* ============================================================================
 * 文件名：index.js（数据库连接）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 说明：better-sqlite3 单例连接，供各路由复用
 * ==========================================================================*/
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, 'wan-station.db');
const wanDb = new Database(DB_PATH);
wanDb.pragma('journal_mode = WAL');
wanDb.pragma('foreign_keys = ON');

/**
 * 统一响应封装：{ code, message, data }
 * @param {number} code 业务码，0 表示成功
 * @param {string} message 提示信息
 * @param {*} data 业务数据
 */
function wanResp(code, message, data) {
  return { code, message, data: data === undefined ? null : data };
}

/** 成功响应 */
const wanOk = (res, data, message = 'ok') => res.json(wanResp(0, message, data));

/** 失败响应 */
const wanFail = (res, code, message) => res.status(code === 401 || code === 403 ? code : 200)
  .json(wanResp(code, message, null));

module.exports = { wanDb, wanResp, wanOk, wanFail, DB_PATH };
