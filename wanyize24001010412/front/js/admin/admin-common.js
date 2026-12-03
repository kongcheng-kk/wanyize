/* =========================================================
   万逸泽的电影 —— 后台管理公共脚本
   管理员 Token 独立存储；401 自动跳登录页（未登录拦截）
   ========================================================= */
"use strict";

/* ---------- 后台请求封装（自动携带管理员 Token） ---------- */
async function wan_admin_request(path, options = {}) {
  const wan_opt = { method: options.method || "GET", headers: { "Content-Type": "application/json" } };
  const wan_token = localStorage.getItem("wan_admin_token");
  if (wan_token) wan_opt.headers["Authorization"] = "Bearer " + wan_token;
  if (options.body) wan_opt.body = JSON.stringify(options.body);
  try {
    const wan_res = await fetch("/api" + path, wan_opt);
    const wan_data = await wan_res.json();
    if (wan_res.status === 401) {                       // 未登录 / Token 失效 → 拦截跳转
      localStorage.removeItem("wan_admin_token");
      wan_admin_toast("登录已过期，请重新登录", "error");
      setTimeout(() => location.href = "login.html", 900);
      return { code: 401, message: "未登录", data: null };
    }
    return wan_data;
  } catch (e) {
    return { code: -1, message: "网络异常", data: null };
  }
}

/* ---------- 登录守卫：非 login 页调用 ---------- */
function wan_admin_guard() {
  if (!localStorage.getItem("wan_admin_token")) {
    location.href = "login.html";
    return false;
  }
  return true;
}

/* ---------- Toast ---------- */
function wan_admin_toast(msg, type = "success") {
  let wrap = document.querySelector(".wan_toast_wrap");
  if (!wrap) { wrap = document.createElement("div"); wrap.className = "wan_toast_wrap"; document.body.appendChild(wrap); }
  const el = document.createElement("div");
  el.className = "wan_toast " + (type === "error" ? "wan_error" : "wan_success");
  el.innerHTML = `<svg width="16" height="16"><use href="../assets/icons.svg#${type === "error" ? "wan-i-warn" : "wan-i-check"}"/></svg><span>${msg}</span>`;
  wrap.appendChild(el);
  setTimeout(() => { el.classList.add("wan_out"); setTimeout(() => el.remove(), 320); }, 2200);
}

/* ---------- 工具 ---------- */
function wan_escape(s) {
  if (s == null) return "";
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function wan_admin_icon(name, size = 15) {
  return `<svg width="${size}" height="${size}"><use href="../assets/icons.svg#${name}"/></svg>`;
}
function wan_debounce(fn, wait = 300) {
  let t = null;
  return function (...args) { clearTimeout(t); t = setTimeout(() => fn.apply(this, args), wait); };
}

/* ---------- 侧边栏布局注入 ---------- */
function wan_admin_layout(active) {
  const wan_name = localStorage.getItem("wan_admin_name") || "admin";
  document.body.insertAdjacentHTML("afterbegin", `
  <aside class="wa_side">
    <div class="wa_brand">
      <span class="wa_brand_icon"><svg width="20" height="20"><use href="../assets/icons.svg#wan-i-film"/></svg></span>
      <div><b>万逸泽的电影</b><span>后台管理</span></div>
    </div>
    <nav class="wa_nav">
      <a href="dashboard.html" class="${active === "dashboard" ? "wa_active" : ""}">${wan_admin_icon("wan-i-chart")} 仪表盘</a>
      <a href="movies.html" class="${active === "movies" ? "wa_active" : ""}">${wan_admin_icon("wan-i-film")} 电影管理</a>
      <a href="celebrities.html" class="${active === "celebrities" ? "wa_active" : ""}">${wan_admin_icon("wan-i-user")} 影人管理</a>
      <a href="reviews.html" class="${active === "reviews" ? "wa_active" : ""}">${wan_admin_icon("wan-i-comment")} 评论管理</a>
    </nav>
    <div class="wa_side_foot">
      <div class="wa_admin_info"><span class="wa_admin_dot"></span>管理员：${wan_escape(wan_name)}</div>
      <a href="../index.html" target="_blank" class="wa_front_link">${wan_admin_icon("wan-i-home")} 打开前台</a>
      <button id="wa_logout">${wan_admin_icon("wan-i-logout")} 退出登录</button>
    </div>
  </aside>`);
  document.getElementById("wa_logout").addEventListener("click", () => {
    localStorage.removeItem("wan_admin_token");
    localStorage.removeItem("wan_admin_name");
    location.href = "login.html";
  });
}

/* ---------- 表格分页渲染 ---------- */
function wan_admin_pager(box, total, pageSize, page, on_go) {
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) { box.innerHTML = ""; return; }
  let html = `<button ${page === 1 ? "disabled" : ""} data-p="${page - 1}">上一页</button>`;
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 2) html += `<button class="${i === page ? "wa_cur" : ""}" data-p="${i}">${i}</button>`;
    else if (!html.endsWith("…</button>")) html += `<button disabled>…</button>`;
  }
  html += `<button ${page === pages ? "disabled" : ""} data-p="${page + 1}">下一页</button><span>共 ${total} 条 / ${pages} 页</span>`;
  box.innerHTML = html;
  box.onclick = e => {
    const b = e.target.closest("button[data-p]");
    if (!b || b.disabled) return;
    on_go(Number(b.dataset.p));
  };
}

/* ---------- 确认删除弹窗 ---------- */
function wan_admin_confirm(msg) {
  return new Promise(resolve => {
    const mask = document.createElement("div");
    mask.className = "wan_modal_mask";
    mask.innerHTML = `
      <div class="wan_modal" style="width:400px">
        <div class="wan_modal_head"><h3>确认操作</h3></div>
        <div class="wan_modal_body" style="font-size:14.5px;color:#3d453f">${msg}</div>
        <div class="wan_modal_foot">
          <button class="wan_btn wan_btn_ghost wan_btn_sm wa_cancel">取消</button>
          <button class="wan_btn wan_btn_danger wan_btn_sm wa_ok">确认删除</button>
        </div>
      </div>`;
    document.body.appendChild(mask);
    mask.querySelector(".wa_cancel").addEventListener("click", () => { mask.remove(); resolve(false); });
    mask.querySelector(".wa_ok").addEventListener("click", () => { mask.remove(); resolve(true); });
    mask.addEventListener("click", e => { if (e.target === mask) { mask.remove(); resolve(false); } });
  });
}
