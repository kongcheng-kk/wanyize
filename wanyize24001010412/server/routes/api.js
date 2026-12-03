/**
 * 万逸泽的电影 —— 前台接口路由
 * 列表 / 详情 / 搜索 / 榜单 / 评论 / 点赞 / 注册登录 / 影人 / 图表数据
 */
"use strict";
const express = require("express");
const { wan_hash_password, wan_verify_password, wan_sign_token, wan_verify_token, wan_require_user } = require("../utils/auth");

function wan_bind_front_api(app, db) {
  const wan_router = express.Router();
  const wan_json_parse = s => { try { return JSON.parse(s || "[]"); } catch (e) { return []; } };
  const wan_movie_card = m => ({
    id: m.id, title: m.title, original_title: m.original_title, year: m.year,
    director: m.director, genre: wan_json_parse(m.genre), rating: m.rating,
    rating_count: m.rating_count, wish_count: m.wish_count, duration: m.duration,
    poster: m.poster, release_date: m.release_date, region: m.region, is_hot: !!m.is_hot
  });

  /* ============ 1. 电影列表（多维筛选 + 排序 + 分页 + 搜索） ============ */
  wan_router.get("/movies", (req, res) => {
    const q = req.query;
    const wan_where = []; const wan_args = [];
    if (q.genre)   { wan_where.push("genre LIKE ?");   wan_args.push(`%"${q.genre}"%`); }
    if (q.region)  { wan_where.push("region LIKE ?");  wan_args.push(`%${q.region}%`); }
    if (q.year)    { wan_where.push("year = ?");       wan_args.push(Number(q.year)); }
    if (q.q)       { wan_where.push("(title LIKE ? OR original_title LIKE ? OR director LIKE ? OR actors LIKE ?)");
                     const like = `%${q.q}%`; wan_args.push(like, like, like, like); }
    if (q.is_hot)  { wan_where.push("is_hot = 1"); }
    const wan_where_sql = wan_where.length ? " WHERE " + wan_where.join(" AND ") : "";
    const wan_total = db.prepare(`SELECT COUNT(*) c FROM movies${wan_where_sql}`).get(...wan_args).c;
    const wan_page = Math.max(1, Number(q.page) || 1);
    const wan_size = Math.min(48, Number(q.pageSize) || 12);
    const wan_sort_map = {
      rating: "rating DESC, rating_count DESC",
      time:   "year DESC, release_date DESC",
      hot:    "wish_count DESC, rating_count DESC",
      title:  "title ASC"
    };
    const wan_order = wan_sort_map[q.sort] || wan_sort_map.rating;
    const wan_list = db.prepare(`SELECT * FROM movies${wan_where_sql} ORDER BY ${wan_order} LIMIT ? OFFSET ?`)
      .all(...wan_args, wan_size, (wan_page - 1) * wan_size);
    res.json({ code: 0, message: "ok", data: { list: wan_list.map(wan_movie_card), total: wan_total, page: wan_page, pageSize: wan_size } });
  });

  /* ============ 2. 电影详情（?id= 按主键加载） ============ */
  wan_router.get("/movies/:id", (req, res) => {
    const m = db.prepare("SELECT * FROM movies WHERE id = ?").get(Number(req.params.id));
    if (!m) return res.status(404).json({ code: 404, message: "电影不存在", data: null });
    const wan_actor_names = wan_json_parse(m.actors);
    const wan_celebs = wan_actor_names.length
      ? db.prepare(`SELECT id, name, english_name, profession, photo FROM celebrities WHERE name IN (${wan_actor_names.map(() => "?").join(",")})`)
          .all(...wan_actor_names)
      : [];
    const wan_director_celeb = db.prepare("SELECT id, name, profession, photo FROM celebrities WHERE name = ?").get(m.director);
    if (wan_director_celeb && !wan_celebs.some(c => c.id === wan_director_celeb.id)) wan_celebs.unshift(wan_director_celeb);
    const wan_related = db.prepare(`SELECT * FROM movies WHERE id != ? AND (genre LIKE ? OR director = ?) ORDER BY rating DESC LIMIT 6`)
      .all(m.id, `%"${wan_json_parse(m.genre)[0] || "剧情"}"%`, m.director).map(wan_movie_card);
    const wan_review_stat = db.prepare("SELECT COUNT(*) c, ROUND(AVG(rating),1) avg FROM reviews WHERE movie_id = ?").get(m.id);
    res.json({
      code: 0, message: "ok",
      data: {
        ...wan_movie_card(m), writers: m.writers, actors: wan_actor_names, synopsis: m.synopsis,
        language: m.language, celebrities: wan_celebs, related: wan_related,
        review_count: wan_review_stat.c, review_avg: wan_review_stat.avg || 0
      }
    });
  });

  /* ============ 3. 搜索（电影 + 影人） ============ */
  wan_router.get("/search", (req, res) => {
    const q = (req.query.q || "").trim();
    if (!q) return res.json({ code: 0, message: "ok", data: { movies: [], celebrities: [] } });
    const like = `%${q}%`;
    const wan_movies = db.prepare(
      `SELECT id,title,year,poster,rating,director,genre FROM movies
       WHERE title LIKE ? OR original_title LIKE ? OR director LIKE ? OR actors LIKE ? OR genre LIKE ?
       ORDER BY rating_count DESC LIMIT 20`).all(like, like, like, like, like);
    const wan_celebs = db.prepare(
      `SELECT id,name,english_name,profession,photo FROM celebrities
       WHERE name LIKE ? OR english_name LIKE ? OR profession LIKE ? LIMIT 10`).all(like, like, like);
    res.json({ code: 0, message: "ok", data: { movies: wan_movies.map(m => ({ ...m, genre: wan_json_parse(m.genre) })), celebrities: wan_celebs } });
  });

  /* ============ 3.1 搜索联想建议（防抖调用） ============ */
  wan_router.get("/search/suggest", (req, res) => {
    const q = (req.query.q || "").trim();
    if (!q) return res.json({ code: 0, message: "ok", data: [] });
    const wan_sug = db.prepare(
      `SELECT id, title, year, rating FROM movies WHERE title LIKE ? OR original_title LIKE ? ORDER BY rating_count DESC LIMIT 8`)
      .all(`%${q}%`, `%${q}%`);
    res.json({ code: 0, message: "ok", data: wan_sug });
  });

  /* ============ 4. 榜单 ============ */
  wan_router.get("/ranks/:tab", (req, res) => {
    const wan_tab = req.params.tab;
    const wan_sql_map = {
      top:    "ORDER BY rating DESC, rating_count DESC",
      weekly: "ORDER BY (rating * LOG(rating_count)) DESC",
      new:    "WHERE year >= 2018 ORDER BY year DESC, rating DESC"
    };
    if (!wan_sql_map[wan_tab]) return res.status(400).json({ code: 400, message: "榜单不存在", data: null });
    const wan_rows = db.prepare(`SELECT id,title,year,poster,rating,genre,director,region,rating_count FROM movies ${wan_sql_map[wan_tab]} LIMIT 20`).all();
    res.json({ code: 0, message: "ok", data: wan_rows.map(m => ({ ...m, genre: wan_json_parse(m.genre) })) });
  });

  /* ============ 5. 电影评论（列表 / 发布） ============ */
  wan_router.get("/movies/:id/reviews", (req, res) => {
    const wan_rows = db.prepare("SELECT * FROM reviews WHERE movie_id = ? ORDER BY likes DESC, created_at DESC")
      .all(Number(req.params.id));
    res.json({ code: 0, message: "ok", data: wan_rows });
  });

  wan_router.post("/movies/:id/reviews", wan_require_user, (req, res) => {
    const m = db.prepare("SELECT id, title FROM movies WHERE id = ?").get(Number(req.params.id));
    if (!m) return res.status(404).json({ code: 404, message: "电影不存在", data: null });
    const { rating, title, content } = req.body || {};
    if (!content || !String(content).trim()) return res.status(400).json({ code: 400, message: "评论内容不能为空", data: null });
    const wan_rate = Math.min(10, Math.max(0, Number(rating) || 0));
    const wan_info = db.prepare(
      "INSERT INTO reviews (movie_id, username, rating, title, content, likes, created_at) VALUES (?,?,?,?,?,0,datetime('now','localtime'))"
    ).run(m.id, req.wan_user.username, wan_rate, String(title || "").slice(0, 40), String(content).slice(0, 600));
    res.json({ code: 0, message: "评论发布成功", data: { id: wan_info.lastInsertRowid, movie_id: m.id, username: req.wan_user.username, rating: wan_rate, title: title || "", content, likes: 0, created_at: new Date().toLocaleString("zh-CN") } });
  });

  /* ============ 6. 评论点赞 ============ */
  wan_router.post("/reviews/:id/like", (req, res) => {
    const wan_info = db.prepare("UPDATE reviews SET likes = likes + 1 WHERE id = ?").run(Number(req.params.id));
    if (!wan_info.changes) return res.status(404).json({ code: 404, message: "评论不存在", data: null });
    const wan_likes = db.prepare("SELECT likes FROM reviews WHERE id = ?").get(Number(req.params.id)).likes;
    res.json({ code: 0, message: "点赞成功", data: { likes: wan_likes } });
  });

  /* ============ 7. 注册 / 登录 / 个人信息 ============ */
  wan_router.post("/auth/register", (req, res) => {
    const { username, password } = req.body || {};
    if (!username || !/^[a-zA-Z0-9_\u4e00-\u9fa5]{3,16}$/.test(username))
      return res.status(400).json({ code: 400, message: "用户名需为 3-16 位字母、数字、下划线或中文", data: null });
    if (!password || String(password).length < 6)
      return res.status(400).json({ code: 400, message: "密码长度至少 6 位", data: null });
    const wan_dup = db.prepare("SELECT id FROM users WHERE username = ?").get(username);
    if (wan_dup) return res.status(400).json({ code: 400, message: "用户名已被注册", data: null });
    const wan_info = db.prepare("INSERT INTO users (username, password, signature) VALUES (?,?,?)")
      .run(username, wan_hash_password(password), "");
    res.json({ code: 0, message: "注册成功", data: { token: wan_sign_token({ id: wan_info.lastInsertRowid, username, role: "user" }), username } });
  });

  wan_router.post("/auth/login", (req, res) => {
    const { username, password } = req.body || {};
    const wan_user = db.prepare("SELECT * FROM users WHERE username = ?").get(username || "");
    if (!wan_user || !wan_verify_password(password, wan_user.password))
      return res.status(400).json({ code: 400, message: "用户名或密码错误", data: null });
    res.json({ code: 0, message: "登录成功",
      data: { token: wan_sign_token({ id: wan_user.id, username: wan_user.username, role: "user" }), username: wan_user.username } });
  });

  wan_router.get("/auth/me", wan_require_user, (req, res) => {
    const wan_user = db.prepare("SELECT id, username, signature, created_at FROM users WHERE id = ?").get(req.wan_user.id);
    if (!wan_user) return res.status(401).json({ code: 401, message: "用户不存在", data: null });
    res.json({ code: 0, message: "ok", data: wan_user });
  });

  wan_router.put("/auth/me", wan_require_user, (req, res) => {
    const wan_sig = String((req.body || {}).signature || "").slice(0, 60);
    db.prepare("UPDATE users SET signature = ? WHERE id = ?").run(wan_sig, req.wan_user.id);
    res.json({ code: 0, message: "签名已更新", data: { signature: wan_sig } });
  });

  /* 我的评论（个人中心展示） */
  wan_router.get("/auth/me/reviews", wan_require_user, (req, res) => {
    const wan_rows = db.prepare(`
      SELECT r.*, m.title movie_title, m.poster movie_poster, m.year movie_year
      FROM reviews r LEFT JOIN movies m ON r.movie_id = m.id
      WHERE r.username = ? ORDER BY r.id DESC LIMIT 20`).all(req.wan_user.username);
    res.json({ code: 0, message: "ok", data: wan_rows });
  });

  /* ============ 8. 影人 ============ */
  wan_router.get("/celebrities", (req, res) => {
    const wan_kw = (req.query.q || "").trim();
    const wan_where = wan_kw ? "WHERE name LIKE ? OR english_name LIKE ? OR profession LIKE ?" : "";
    const wan_args = wan_kw ? [`%${wan_kw}%`, `%${wan_kw}%`, `%${wan_kw}%`] : [];
    const wan_rows = db.prepare(`SELECT * FROM celebrities ${wan_where} ORDER BY id`).all(...wan_args);
    res.json({ code: 0, message: "ok", data: wan_rows.map(c => ({
      id: c.id, name: c.name, english_name: c.english_name, profession: c.profession,
      bio: c.bio, photo: c.photo, works: wan_json_parse(c.works)
    })) });
  });

  wan_router.get("/celebrities/:id", (req, res) => {
    const c = db.prepare("SELECT * FROM celebrities WHERE id = ?").get(Number(req.params.id));
    if (!c) return res.status(404).json({ code: 404, message: "影人不存在", data: null });
    const wan_work_ids = wan_json_parse(c.works).map(w => w.id);
    const wan_works = wan_work_ids.length
      ? db.prepare(`SELECT id,title,year,poster,rating,genre FROM movies WHERE id IN (${wan_work_ids.map(() => "?").join(",")})`).all(...wan_work_ids)
      : [];
    res.json({ code: 0, message: "ok", data: {
      id: c.id, name: c.name, english_name: c.english_name, profession: c.profession,
      gender: c.gender, birthplace: c.birthplace, birthday: c.birthday, bio: c.bio, photo: c.photo,
      works: wan_works.map(w => ({ ...w, genre: wan_json_parse(w.genre) }))
    } });
  });

  /* ============ 9. 图表统计数据 ============ */
  wan_router.get("/stats", (req, res) => {
    const wan_movies = db.prepare("SELECT genre, rating, year, region FROM movies").all();
    const wan_genre_count = {};
    wan_movies.forEach(m => wan_json_parse(m.genre).forEach(g => { wan_genre_count[g] = (wan_genre_count[g] || 0) + 1; }));
    const wan_rating_dist = [0, 0, 0, 0, 0];   // <6.5, 6.5-7.5, 7.5-8.5, 8.5-9.5, >=9.5
    wan_movies.forEach(m => {
      const r = m.rating;
      wan_rating_dist[r < 6.5 ? 0 : r < 7.5 ? 1 : r < 8.5 ? 2 : r < 9.5 ? 3 : 4]++;
    });
    const wan_year_dist = {};
    wan_movies.forEach(m => {
      const dec = Math.floor(m.year / 10) * 10;
      wan_year_dist[`${dec}s`] = (wan_year_dist[`${dec}s`] || 0) + 1;
    });
    const wan_region_top = {};
    wan_movies.forEach(m => {
      const r = (m.region || "").split(" / ")[0].trim();
      if (r) wan_region_top[r] = (wan_region_top[r] || 0) + 1;
    });
    res.json({ code: 0, message: "ok", data: {
      genreDist: Object.entries(wan_genre_count).sort((a, b) => b[1] - a[1]),
      ratingDist: wan_rating_dist,
      ratingLabels: ["<6.5", "6.5-7.5", "7.5-8.5", "8.5-9.5", "≥9.5"],
      yearDist: Object.entries(wan_year_dist).sort(),
      regionTop: Object.entries(wan_region_top).sort((a, b) => b[1] - a[1]).slice(0, 6),
      movieCount: wan_movies.length,
      reviewCount: db.prepare("SELECT COUNT(*) c FROM reviews").get().c
    } });
  });

  app.use("/api", wan_router);
}

module.exports = { wan_bind_front_api };
