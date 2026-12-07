/* ============================================================================
 * 文件名：server.js（后端入口）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 启动：cd backend && npm install && npm run seed && npm start
 * 访问：http://localhost:3000
 * ==========================================================================*/
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const { wanDb } = require('./db');
const wanAuthRoutes = require('./routes/wanAuthRoutes');
const wanParcelRoutes = require('./routes/wanParcelRoutes');
const wanCompanyRoutes = require('./routes/wanCompanyRoutes');
const wanCommentRoutes = require('./routes/wanCommentRoutes');
const wanFavoriteRoutes = require('./routes/wanFavoriteRoutes');
const wanAdminRoutes = require('./routes/wanAdminRoutes');
const wanLlmRoutes = require('./routes/wanLlmRoutes');

const WAN_PORT = Number(process.env.WAN_PORT) || 3000;
const WAN_ROOT = path.join(__dirname, '..');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

/* --------------------------- 简易访问日志 --------------------------- */
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    const start = Date.now();
    res.on('finish', () => {
      console.log(`[${new Date().toLocaleTimeString('zh-CN')}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`);
    });
  }
  next();
});

/* ------------------------------- 接口 ------------------------------- */
app.get('/api/health', (req, res) => {
  res.json({ code: 0, message: 'ok', data: { status: 'up', time: new Date().toISOString() } });
});
app.use('/api/auth', wanAuthRoutes);
app.use('/api/parcels', wanParcelRoutes);
app.use('/api/companies', wanCompanyRoutes);
app.use('/api/comments', wanCommentRoutes);
app.use('/api/favorites', wanFavoriteRoutes);
app.use('/api/admin', wanAdminRoutes);
app.use('/api/llm', wanLlmRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, message: `接口不存在：${req.method} ${req.originalUrl}`, data: null });
});

/* ----------------------------- 静态资源 ----------------------------- */
// 前端页面与静态资源统一由后端托管，便于本地一键运行；后端源码与文档目录不对外暴露
app.use((req, res, next) => {
  if (/^\/(backend|docs|data)(\/|$)/.test(req.path)) {
    return res.status(403).send('Forbidden');
  }
  next();
});
app.use(express.static(WAN_ROOT, { extensions: ['html'] }));

/* ----------------------------- 错误处理 ----------------------------- */
app.use((err, req, res, next) => {
  console.error('[server error]', err);
  res.status(500).json({ code: 500, message: '服务器内部错误', data: null });
});

app.listen(WAN_PORT, () => {
  console.log('======================================================');
  console.log(' 菜鸟驿站（模仿与制作）后端服务已启动');
  console.log(' 作者：万逸泽  学号：24001010412  班级：24004');
  console.log(` 前台地址：http://localhost:${WAN_PORT}`);
  console.log(` 后台地址：http://localhost:${WAN_PORT}/admin/login.html`);
  console.log('======================================================');
});
