/**
 * 万逸泽的电影 —— 服务器入口
 * Express + better-sqlite3，静态资源服务 front/ 目录
 * 启动：node app.js   （首次启动自动建库并写入种子数据）
 */
"use strict";
const path = require("node:path");
const express = require("express");
const { wan_init_db } = require("./db/init");
const { wan_bind_front_api } = require("./routes/api");
const { wan_bind_admin_api } = require("./routes/admin");

const WAN_PORT = Number(process.env.PORT) || 3000;
const db = wan_init_db();          // 打开（或初始化）数据库

const app = express();
app.use(express.json({ limit: "200kb" }));
app.use(express.static(path.join(__dirname, "..", "front"), { extensions: ["html"] }));

/* 全局统一响应头：本地开发允许跨域携带 Token（若前后端分开部署） */
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

/* 业务路由 */
wan_bind_front_api(app, db);
wan_bind_admin_api(app, db);

/* 404 兜底 */
app.use((req, res) => res.status(404).json({ code: 404, message: "接口不存在: " + req.path, data: null }));

/* 全局错误兜底 */
app.use((err, req, res, next) => {
  console.error("[server error]", err);
  res.status(500).json({ code: 500, message: "服务器内部错误", data: null });
});

app.listen(WAN_PORT, () => {
  console.log("=============================================");
  console.log("  万逸泽的电影 已启动");
  console.log(`  前台:    http://localhost:${WAN_PORT}/`);
  console.log(`  后台:    http://localhost:${WAN_PORT}/admin/login.html`);
  console.log("  管理员:  admin / admin123");
  console.log("  测试用户: xiaowan / 123456");
  console.log("=============================================");
});
