/**
 * 万逸泽的电影 —— 后台管理接口路由
 * 管理员登录 / 仪表盘统计 / 电影·影人·评论三实体 CRUD（搜索 + 分页）
 * 除登录外全部经过 wan_require_admin 中间件拦截（未登录返回 401）
 */
"use strict";
const express = require("express");
const { wan_verify_password, wan_sign_token, wan_require_admin } = require("../utils/auth");

function wan_bind_admin_api(app, db) {
  const wan_router = express.Router();
  const wan_json_parse = s => { try { return JSON.parse(s || "[]"); } catch (e) { return []; } };

  /* ============ 管理员登录（单独入口，与前台用户隔离） ============ */
  wan_router.post("/admin/login", (req, res) => {
    const { username, password } = req.body || {};
    const wan_admin = db.prepare("SELECT * FROM admins WHERE username = ?").get(username || "");
    if (!wan_admin || !wan_verify_password(password, wan_admin.password))
      return res.status(400).json({ code: 400, message: "管理员账号或密码错误", data: null });
    res.json({ code: 0, message: "登录成功",
      data: { token: wan_sign_token({ id: wan_admin.id, username: wan_admin.username, role: "admin" }), username: wan_admin.username } });
  });

  /* ============ 以下全部需要管理员登录 ============ */
  wan_router.use("/admin", wan_require_admin);

  /* ---------- 仪表盘统计 ---------- */
  wan_router.get("/admin/stats", (req, res) => {
    const wan_movie_count = db.prepare("SELECT COUNT(*) c FROM movies").get().c;
    const wan_celeb_count = db.prepare("SELECT COUNT(*) c FROM celebrities").get().c;
    const wan_review_count = db.prepare("SELECT COUNT(*) c FROM reviews").get().c;
    const wan_user_count = db.prepare("SELECT COUNT(*) c FROM users").get().c;
    const wan_total_likes = db.prepare("SELECT COALESCE(SUM(likes),0) s FROM reviews").get().s;
    const wan_avg_rating = db.prepare("SELECT ROUND(AVG(rating),2) r FROM movies").get().r;
    /* 近 7 天评论趋势（仪表盘折线图） */
    const wan_trend = db.prepare(`
      SELECT date(created_at) d, COUNT(*) c FROM reviews
      WHERE created_at >= datetime('now','localtime','-6 days','start of day')
      GROUP BY d ORDER BY d`).all();
    const wan_last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const p = n => String(n).padStart(2, "0");
      const wan_day = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
      const hit = wan_trend.find(t => t.d === wan_day);
      wan_last7.push({ date: wan_day, count: hit ? hit.c : 0 });
    }
    /* 类型分布（饼图） */
    const wan_movies = db.prepare("SELECT genre FROM movies").all();
    const wan_genre_count = {};
    wan_movies.forEach(m => wan_json_parse(m.genre).forEach(g => { wan_genre_count[g] = (wan_genre_count[g] || 0) + 1; }));
    const wan_recent_reviews = db.prepare(`
      SELECT r.id, r.username, r.rating, r.content, r.created_at, m.title movie_title
      FROM reviews r LEFT JOIN movies m ON r.movie_id = m.id ORDER BY r.id DESC LIMIT 5`).all();
    res.json({ code: 0, message: "ok", data: {
      movieCount: wan_movie_count, celebCount: wan_celeb_count, reviewCount: wan_review_count,
      userCount: wan_user_count, totalLikes: wan_total_likes, avgRating: wan_avg_rating,
      reviewTrend: wan_last7,
      genreDist: Object.entries(wan_genre_count).sort((a, b) => b[1] - a[1]).slice(0, 8),
      recentReviews: wan_recent_reviews
    } });
  });

  /* ---------- 电影管理：列表（搜索 + 分页） ---------- */
  wan_router.get("/admin/movies", (req, res) => {
    const q = req.query;
    const wan_kw = (q.kw || "").trim();
    const wan_where = wan_kw ? "WHERE title LIKE ? OR original_title LIKE ? OR director LIKE ? OR actors LIKE ?" : "";
    const wan_args = wan_kw ? [`%${wan_kw}%`, `%${wan_kw}%`, `%${wan_kw}%`, `%${wan_kw}%`] : [];
    const wan_total = db.prepare(`SELECT COUNT(*) c FROM movies ${wan_where}`).get(...wan_args).c;
    const wan_page = Math.max(1, Number(q.page) || 1);
    const wan_size = Math.min(50, Number(q.pageSize) || 8);
    const wan_rows = db.prepare(`SELECT * FROM movies ${wan_where} ORDER BY id DESC LIMIT ? OFFSET ?`)
      .all(...wan_args, wan_size, (wan_page - 1) * wan_size);
    res.json({ code: 0, message: "ok", data: {
      list: wan_rows.map(m => ({ ...m, genre: wan_json_parse(m.genre), actors: wan_json_parse(m.actors) })),
      total: wan_total, page: wan_page, pageSize: wan_size
    } });
  });

  /* ---------- 电影管理：新增 / 修改 / 删除 ---------- */
  const wan_movie_fields = ["title", "original_title", "year", "director", "writers", "actors", "genre",
    "region", "language", "release_date", "duration", "rating", "rating_count", "wish_count", "synopsis", "poster", "is_hot"];
  function wan_pick_movie(body) {
    const b = body || {};
    if (!b.title || !String(b.title).trim()) return null;
    const wan_row = {};
    wan_movie_fields.forEach(f => wan_row[f] = b[f]);
    wan_row.actors = JSON.stringify(Array.isArray(b.actors) ? b.actors : []);
    wan_row.genre = JSON.stringify(Array.isArray(b.genre) ? b.genre : (b.genre ? String(b.genre).split(/[、,，\s]+/).filter(Boolean) : []));
    wan_row.is_hot = b.is_hot ? 1 : 0;
    wan_row.duration = Number(b.duration) || 0;
    wan_row.year = Number(b.year) || 2026;
    wan_row.rating = Number(b.rating) || 0;
    wan_row.rating_count = Number(b.rating_count) || 0;
    wan_row.wish_count = Number(b.wish_count) || 0;
    return wan_row;
  }
  wan_router.post("/admin/movies", (req, res) => {
    const wan_row = wan_pick_movie(req.body);
    if (!wan_row) return res.status(400).json({ code: 400, message: "片名不能为空", data: null });
    const wan_cols = wan_movie_fields.join(",");
    const wan_marks = wan_movie_fields.map(() => "?").join(",");
    const wan_info = db.prepare(`INSERT INTO movies (${wan_cols}) VALUES (${wan_marks})`)
      .run(...wan_movie_fields.map(f => wan_row[f]));
    res.json({ code: 0, message: "新增成功", data: { id: wan_info.lastInsertRowid } });
  });
  wan_router.put("/admin/movies/:id", (req, res) => {
    const wan_row = wan_pick_movie(req.body);
    const wan_id = Number(req.params.id);
    if (!db.prepare("SELECT id FROM movies WHERE id=?").get(wan_id)) return res.status(404).json({ code: 404, message: "电影不存在", data: null });
    if (!wan_row) return res.status(400).json({ code: 400, message: "片名不能为空", data: null });
    db.prepare(`UPDATE movies SET ${wan_movie_fields.map(f => f + "=?").join(",")} WHERE id=?`)
      .run(...wan_movie_fields.map(f => wan_row[f]), wan_id);
    res.json({ code: 0, message: "修改已保存", data: { id: wan_id } });
  });
  wan_router.delete("/admin/movies/:id", (req, res) => {
    const wan_id = Number(req.params.id);
    db.prepare("DELETE FROM reviews WHERE movie_id = ?").run(wan_id);   // 级联删除关联评论
    const wan_info = db.prepare("DELETE FROM movies WHERE id = ?").run(wan_id);
    if (!wan_info.changes) return res.status(404).json({ code: 404, message: "电影不存在", data: null });
    res.json({ code: 0, message: "删除成功", data: null });
  });

  /* ---------- 影人管理 ---------- */
  const wan_celeb_fields = ["name", "english_name", "profession", "gender", "birthplace", "birthday", "works", "bio", "photo"];
  wan_router.get("/admin/celebrities", (req, res) => {
    const q = req.query;
    const wan_kw = (q.kw || "").trim();
    const wan_where = wan_kw ? "WHERE name LIKE ? OR english_name LIKE ? OR profession LIKE ?" : "";
    const wan_args = wan_kw ? [`%${wan_kw}%`, `%${wan_kw}%`, `%${wan_kw}%`] : [];
    const wan_total = db.prepare(`SELECT COUNT(*) c FROM celebrities ${wan_where}`).get(...wan_args).c;
    const wan_page = Math.max(1, Number(q.page) || 1);
    const wan_size = Math.min(50, Number(q.pageSize) || 8);
    const wan_rows = db.prepare(`SELECT * FROM celebrities ${wan_where} ORDER BY id DESC LIMIT ? OFFSET ?`)
      .all(...wan_args, wan_size, (wan_page - 1) * wan_size);
    res.json({ code: 0, message: "ok", data: { list: wan_rows, total: wan_total, page: wan_page, pageSize: wan_size } });
  });
  function wan_pick_celeb(body) {
    const b = body || {};
    if (!b.name || !String(b.name).trim()) return null;
    const wan_row = {};
    wan_celeb_fields.forEach(f => wan_row[f] = b[f]);
    wan_row.works = JSON.stringify(Array.isArray(b.works) ? b.works : []);
    return wan_row;
  }
  wan_router.post("/admin/celebrities", (req, res) => {
    const wan_row = wan_pick_celeb(req.body);
    if (!wan_row) return res.status(400).json({ code: 400, message: "姓名不能为空", data: null });
    const wan_cols = wan_celeb_fields.join(",");
    const wan_info = db.prepare(`INSERT INTO celebrities (${wan_cols}) VALUES (${wan_celeb_fields.map(() => "?").join(",")})`)
      .run(...wan_celeb_fields.map(f => wan_row[f]));
    res.json({ code: 0, message: "新增成功", data: { id: wan_info.lastInsertRowid } });
  });
  wan_router.put("/admin/celebrities/:id", (req, res) => {
    const wan_row = wan_pick_celeb(req.body);
    const wan_id = Number(req.params.id);
    if (!db.prepare("SELECT id FROM celebrities WHERE id=?").get(wan_id)) return res.status(404).json({ code: 404, message: "影人不存在", data: null });
    if (!wan_row) return res.status(400).json({ code: 400, message: "姓名不能为空", data: null });
    db.prepare(`UPDATE celebrities SET ${wan_celeb_fields.map(f => f + "=?").join(",")} WHERE id=?`)
      .run(...wan_celeb_fields.map(f => wan_row[f]), wan_id);
    res.json({ code: 0, message: "修改已保存", data: { id: wan_id } });
  });
  wan_router.delete("/admin/celebrities/:id", (req, res) => {
    const wan_info = db.prepare("DELETE FROM celebrities WHERE id = ?").run(Number(req.params.id));
    if (!wan_info.changes) return res.status(404).json({ code: 404, message: "影人不存在", data: null });
    res.json({ code: 0, message: "删除成功", data: null });
  });

  /* ---------- 评论管理 ---------- */
  wan_router.get("/admin/reviews", (req, res) => {
    const q = req.query;
    const wan_kw = (q.kw || "").trim();
    const wan_where = wan_kw ? "WHERE r.content LIKE ? OR r.username LIKE ? OR m.title LIKE ?" : "";
    const wan_args = wan_kw ? [`%${wan_kw}%`, `%${wan_kw}%`, `%${wan_kw}%`] : [];
    const wan_total = db.prepare(`SELECT COUNT(*) c FROM reviews r LEFT JOIN movies m ON r.movie_id = m.id ${wan_where}`).get(...wan_args).c;
    const wan_page = Math.max(1, Number(q.page) || 1);
    const wan_size = Math.min(50, Number(q.pageSize) || 8);
    const wan_rows = db.prepare(`
      SELECT r.*, m.title movie_title FROM reviews r LEFT JOIN movies m ON r.movie_id = m.id
      ${wan_where} ORDER BY r.id DESC LIMIT ? OFFSET ?`)
      .all(...wan_args, wan_size, (wan_page - 1) * wan_size);
    res.json({ code: 0, message: "ok", data: { list: wan_rows, total: wan_total, page: wan_page, pageSize: wan_size } });
  });
  wan_router.post("/admin/reviews", (req, res) => {
    const b = req.body || {};
    if (!b.movie_id || !db.prepare("SELECT id FROM movies WHERE id=?").get(Number(b.movie_id)))
      return res.status(400).json({ code: 400, message: "请选择有效的电影", data: null });
    if (!b.username || !String(b.username).trim())
      return res.status(400).json({ code: 400, message: "用户名不能为空", data: null });
    if (!b.content || !String(b.content).trim())
      return res.status(400).json({ code: 400, message: "评论内容不能为空", data: null });
    const wan_info = db.prepare(
      "INSERT INTO reviews (movie_id, username, rating, title, content, likes, created_at) VALUES (?,?,?,?,?,?,datetime('now','localtime'))"
    ).run(Number(b.movie_id), String(b.username).trim().slice(0, 16),
          Math.min(10, Math.max(0, Number(b.rating) || 0)),
          String(b.title || "").slice(0, 40), String(b.content).slice(0, 600), Number(b.likes) || 0);
    res.json({ code: 0, message: "新增成功", data: { id: wan_info.lastInsertRowid } });
  });
  wan_router.put("/admin/reviews/:id", (req, res) => {
    const wan_id = Number(req.params.id);
    const b = req.body || {};
    if (b.content != null && !String(b.content).trim()) return res.status(400).json({ code: 400, message: "评论内容不能为空", data: null });
    const wan_old = db.prepare("SELECT * FROM reviews WHERE id=?").get(wan_id);
    if (!wan_old) return res.status(404).json({ code: 404, message: "评论不存在", data: null });
    db.prepare("UPDATE reviews SET rating=?, title=?, content=?, likes=? WHERE id=?").run(
      Math.min(10, Math.max(0, Number(b.rating ?? wan_old.rating) || 0)),
      String(b.title ?? wan_old.title).slice(0, 40),
      String(b.content ?? wan_old.content).slice(0, 600),
      Number(b.likes ?? wan_old.likes) || 0, wan_id);
    res.json({ code: 0, message: "修改已保存", data: { id: wan_id } });
  });
  wan_router.delete("/admin/reviews/:id", (req, res) => {
    const wan_info = db.prepare("DELETE FROM reviews WHERE id = ?").run(Number(req.params.id));
    if (!wan_info.changes) return res.status(404).json({ code: 404, message: "评论不存在", data: null });
    res.json({ code: 0, message: "删除成功", data: null });
  });

  app.use("/api", wan_router);
}

module.exports = { wan_bind_admin_api };
