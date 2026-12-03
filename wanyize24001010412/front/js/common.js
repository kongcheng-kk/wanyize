/* =========================================================
   万逸泽的电影 —— 公共脚本
   命名规范：JS 变量 / 函数以本人姓氏拼音 wan 开头
   依赖：assets/icons.svg（本地自定义 SVG 图标库）
   ========================================================= */
"use strict";

/* ---------- 服务器地址 ---------- */
const WAN_API_BASE = "/api";

/* ---------- 1. fetch 请求封装 ---------- */
async function wan_request(path, options = {}) {
  const wan_opt = {
    method: options.method || "GET",
    headers: { "Content-Type": "application/json" }
  };
  const wan_token = wan_store.get("wan_token");
  if (wan_token) wan_opt.headers["Authorization"] = "Bearer " + wan_token;
  if (options.body) wan_opt.body = JSON.stringify(options.body);
  try {
    const wan_res = await fetch(WAN_API_BASE + path, wan_opt);
    const wan_data = await wan_res.json();
    if (wan_res.status === 401) {          // 未登录 / token 失效
      wan_store.remove("wan_token");
      return { code: 401, message: "未登录或登录已过期", data: null };
    }
    return wan_data;
  } catch (wan_err) {
    console.error("请求失败:", wan_err);
    return { code: -1, message: "网络异常，请稍后再试", data: null };
  }
}

/* ---------- 2. 本地存储工具 ---------- */
const wan_store = {
  get(wan_key, wan_def = null) {
    try { return JSON.parse(localStorage.getItem(wan_key)) ?? wan_def; }
    catch (e) { return wan_def; }
  },
  set(wan_key, wan_val) { localStorage.setItem(wan_key, JSON.stringify(wan_val)); },
  remove(wan_key) { localStorage.removeItem(wan_key); },
  /* 搜索历史（最多保存 10 条） */
  pushHistory(wan_word) {
    let wan_list = wan_store.get("wan_search_history", []);
    wan_list = wan_list.filter(w => w !== wan_word);
    wan_list.unshift(wan_word);
    if (wan_list.length > 10) wan_list.length = 10;
    wan_store.set("wan_search_history", wan_list);
  },
  clearHistory() { wan_store.remove("wan_search_history"); },
  /* 浏览历史（最多保存 20 条，详情页自动记录） */
  pushBrowse(wan_movie) {
    let wan_list = wan_store.get("wan_browse_history", []);
    wan_list = wan_list.filter(m => m.id !== wan_movie.id);
    wan_list.unshift({ id: wan_movie.id, title: wan_movie.title, poster: wan_movie.poster, rating: wan_movie.rating });
    if (wan_list.length > 20) wan_list.length = 20;
    wan_store.set("wan_browse_history", wan_list);
  },
  /* 想看收藏（本地存储 + 乐观更新） */
  toggleWish(wan_movie) {
    let wan_list = wan_store.get("wan_wish_list", []);
    const wan_idx = wan_list.findIndex(m => m.id === wan_movie.id);
    if (wan_idx > -1) { wan_list.splice(wan_idx, 1); wan_store.set("wan_wish_list", wan_list); return false; }
    wan_list.unshift({ id: wan_movie.id, title: wan_movie.title, poster: wan_movie.poster, rating: wan_movie.rating });
    wan_store.set("wan_wish_list", wan_list);
    return true;
  },
  isWished(wan_id) { return wan_store.get("wan_wish_list", []).some(m => m.id === wan_id); }
};

/* ---------- 3. Toast 轻提示 ---------- */
function wan_toast(wan_msg, wan_type = "success") {
  let wan_wrap = document.querySelector(".wan_toast_wrap");
  if (!wan_wrap) {
    wan_wrap = document.createElement("div");
    wan_wrap.className = "wan_toast_wrap";
    document.body.appendChild(wan_wrap);
  }
  const wan_icon = wan_type === "error" ? "wan-i-warn" : "wan-i-check";
  const wan_el = document.createElement("div");
  wan_el.className = "wan_toast " + (wan_type === "error" ? "wan_error" : "wan_success");
  wan_el.innerHTML = `<svg class="wan_icon"><use href="assets/icons.svg#${wan_icon}"/></svg><span>${wan_msg}</span>`;
  wan_wrap.appendChild(wan_el);
  setTimeout(() => {
    wan_el.classList.add("wan_out");
    setTimeout(() => wan_el.remove(), 320);
  }, 2400);
}

/* ---------- 4. 公共页面骨架（导航 + 页脚 + 回到顶部） ---------- */
function wan_render_layout() {
  const wan_path = location.pathname.split("/").pop() || "index.html";
  const wan_user = wan_get_user();
  const wan_header = `
  <header class="wan_topbar">
    <div class="wan_container wan_topbar_inner">
      <a class="wan_logo" href="index.html">
        <span class="wan_logo_icon"><svg><use href="assets/icons.svg#wan-i-film"/></svg></span>
        <span class="wan_logo_text">万逸泽的电影<em>DOUWAN MOVIE</em></span>
      </a>
      <div class="wan_searchbox">
        <input id="wan_nav_search" type="text" placeholder="搜索电影、影人……" maxlength="40">
        <button class="wan_search_btn" id="wan_nav_search_btn" title="搜索">
          <svg width="16" height="16"><use href="assets/icons.svg#wan-i-search"/></svg>
        </button>
      </div>
      <nav class="wan_nav">
        <a href="index.html" class="${wan_path === "index.html" ? "wan_active" : ""}"><svg><use href="assets/icons.svg#wan-i-home"/></svg>首页</a>
        <a href="list.html" class="${wan_path === "list.html" ? "wan_active" : ""}"><svg><use href="assets/icons.svg#wan-i-film"/></svg>分类</a>
        <a href="rank.html" class="${wan_path === "rank.html" ? "wan_active" : ""}"><svg><use href="assets/icons.svg#wan-i-trophy"/></svg>榜单</a>
        <a href="celebrities.html" class="${wan_path === "celebrities.html" ? "wan_active" : ""}"><svg><use href="assets/icons.svg#wan-i-user"/></svg>影人</a>
        <a href="charts.html" class="${wan_path === "charts.html" ? "wan_active" : ""}"><svg><use href="assets/icons.svg#wan-i-chart"/></svg>图表</a>
      </nav>
      <div class="wan_user_entry" id="wan_user_entry">
        ${wan_user
          ? `<a href="profile.html" style="display:flex;align-items:center;gap:8px">
               <span class="wan_avatar">${wan_user.username.slice(0, 1).toUpperCase()}</span>
               <span class="wan_name">${wan_escape(wan_user.username)}</span>
             </a>
             <span class="wan_link_mini" id="wan_logout_btn">退出</span>`
          : `<a class="wan_btn wan_btn_ghost wan_btn_sm" href="login.html">登录</a>
             <a class="wan_btn wan_btn_primary wan_btn_sm" href="register.html">注册</a>`}
      </div>
    </div>
  </header>`;
  const wan_footer = `
  <footer class="wan_footer">
    <div class="wan_container">
      <span class="wan_brand"><svg><use href="assets/icons.svg#wan-i-film"/></svg>万逸泽的电影</span>
      <a href="index.html">首页</a><a href="list.html">分类浏览</a><a href="rank.html">排行榜</a><a href="charts.html">数据图表</a>
      <span class="wan_copy">© 2026 万逸泽 24001010412 · 大连东软信息学院 · 高级网页设计I 三级项目（模仿豆瓣电影）</span>
    </div>
  </footer>
  <button class="wan_backtop" id="wan_backtop" title="回到顶部">
    <svg><use href="assets/icons.svg#wan-i-top"/></svg>
  </button>`;
  document.body.insertAdjacentHTML("afterbegin", wan_header);
  document.body.insertAdjacentHTML("beforeend", wan_footer);

  /* 顶部搜索回车 / 点击 */
  const wan_input = document.getElementById("wan_nav_search");
  if (wan_input) {
    wan_input.addEventListener("keydown", e => {
      if (e.key === "Enter" && wan_input.value.trim()) wan_go_search(wan_input.value.trim());
    });
    document.getElementById("wan_nav_search_btn").addEventListener("click", () => {
      if (wan_input.value.trim()) wan_go_search(wan_input.value.trim());
    });
  }
  /* 退出登录 */
  const wan_logout = document.getElementById("wan_logout_btn");
  if (wan_logout) wan_logout.addEventListener("click", async () => {
    wan_store.remove("wan_token");
    wan_toast("已退出登录");
    setTimeout(() => location.reload(), 600);
  });
  /* 回到顶部（onscroll 效果） */
  const wan_top_btn = document.getElementById("wan_backtop");
  window.addEventListener("scroll", () => {
    window.scrollY > 320 ? wan_top_btn.classList.add("wan_show") : wan_top_btn.classList.remove("wan_show");
  }, { passive: true });
  wan_top_btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

function wan_go_search(wan_word) {
  wan_store.pushHistory(wan_word);
  location.href = `search.html?q=${encodeURIComponent(wan_word)}`;
}

/* ---------- 5. 当前登录用户（解析本地 JWT payload） ---------- */
function wan_get_user() {
  const wan_token = wan_store.get("wan_token");
  if (!wan_token) return null;
  try {
    const wan_payload = JSON.parse(atob(wan_token.split(".")[1]));
    if (wan_payload.exp && wan_payload.exp < Date.now() / 1000) { wan_store.remove("wan_token"); return null; }
    return { id: wan_payload.id, username: wan_payload.username };
  } catch (e) { return null; }
}

/* ---------- 6. 星级渲染 ---------- */
function wan_stars(wan_rating, wan_big = false) {
  const wan_full = Math.round(wan_rating / 2);   // 满分 10 分制 → 5 星
  let wan_html = `<span class="wan_star_rating ${wan_big ? "wan_star_big" : ""}">`;
  for (let i = 1; i <= 5; i++) {
    wan_html += `<svg class="${i <= wan_full ? "wan_on" : ""}"><use href="assets/icons.svg#${i <= wan_full ? "wan-i-star" : "wan-i-star-o"}"/></svg>`;
  }
  return wan_html + "</span>";
}

/* ---------- 7. 工具函数 ---------- */
function wan_query(wan_name) {
  return new URLSearchParams(location.search).get(wan_name);
}
function wan_escape(wan_str) {
  if (wan_str == null) return "";
  return String(wan_str).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function wan_debounce(wan_fn, wan_wait = 300) {
  let wan_timer = null;
  return function (...wan_args) {
    clearTimeout(wan_timer);
    wan_timer = setTimeout(() => wan_fn.apply(this, wan_args), wan_wait);
  };
}
function wan_format_date(wan_ts) {
  const d = new Date(wan_ts);
  const p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
/* 图标快捷方法 */
function wan_icon(wan_name, wan_size = 14) {
  return `<svg width="${wan_size}" height="${wan_size}"><use href="assets/icons.svg#${wan_name}"/></svg>`;
}

/* ---------- 8. 登录守卫（需登录页面使用） ---------- */
function wan_guard_login() {
  if (!wan_get_user()) {
    wan_toast("请先登录", "error");
    setTimeout(() => location.href = "login.html", 900);
    return false;
  }
  return true;
}

/* ---------- 页面初始化 ---------- */
document.addEventListener("DOMContentLoaded", wan_render_layout);
