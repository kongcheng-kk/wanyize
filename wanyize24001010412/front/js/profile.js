/* 万逸泽的电影 —— 个人中心：用户信息 / 签名编辑 / 想看收藏 / 浏览历史 / 我的评论（Tab + 本地存储） */
"use strict";

(async function wan_init_profile() {
  if (!wan_guard_login()) return;      // 登录守卫

  /* ---------- 用户卡 ---------- */
  const wan_me = await wan_request("/auth/me");
  if (wan_me.code !== 0) { wan_toast("请重新登录", "error"); setTimeout(() => location.href = "login.html", 900); return; }
  const u = wan_me.data;
  document.getElementById("wan_user_card").innerHTML = `
    <div class="wan_user_top">
      <span class="wan_avatar wan_user_avatar">${wan_escape(u.username.slice(0, 1).toUpperCase())}</span>
      <div>
        <h2>${wan_escape(u.username)}</h2>
        <span class="wan_user_since">${wan_escape(u.created_at)} 加入</span>
      </div>
    </div>
    <div class="wan_user_sign">
      <span id="wan_sign_text">${u.signature ? wan_escape(u.signature) : "这个人很懒，什么都没写~"}</span>
      <button class="wan_sign_edit" id="wan_sign_edit" title="编辑签名">${wan_icon("wan-i-edit")}</button>
    </div>
    <div class="wan_user_form" id="wan_user_form" style="display:none">
      <input type="text" id="wan_sign_input" maxlength="60" placeholder="一句话介绍自己（60 字以内）" value="${wan_escape(u.signature || "")}">
      <button class="wan_btn wan_btn_primary wan_btn_sm" id="wan_sign_save">保存</button>
    </div>
    <div class="wan_user_stats">
      <div><b id="wan_stat_wish">0</b><span>想看</span></div>
      <div><b id="wan_stat_history">0</b><span>看过历史</span></div>
      <div><b id="wan_stat_reviews">0</b><span>条评论</span></div>
    </div>
    <button class="wan_btn wan_btn_ghost wan_btn_block" id="wan_logout_full">${wan_icon("wan-i-logout")} 退出登录</button>`;

  /* 签名编辑（PUT 接口 + 动画） */
  document.getElementById("wan_sign_edit").addEventListener("click", () => {
    const f = document.getElementById("wan_user_form");
    f.style.display = f.style.display === "none" ? "flex" : "none";
    document.getElementById("wan_sign_input").focus();
  });
  document.getElementById("wan_sign_save").addEventListener("click", async () => {
    const v = document.getElementById("wan_sign_input").value.trim();
    const wan_res = await wan_request("/auth/me", { method: "PUT", body: { signature: v } });
    if (wan_res.code !== 0) { wan_toast(wan_res.message, "error"); return; }
    document.getElementById("wan_sign_text").textContent = v || "这个人很懒，什么都没写~";
    document.getElementById("wan_user_form").style.display = "none";
    wan_toast("签名已保存");
  });
  document.getElementById("wan_logout_full").addEventListener("click", () => {
    wan_store.remove("wan_token");
    wan_toast("已退出登录");
    setTimeout(() => location.href = "login.html", 700);
  });

  /* ---------- Tab 渲染 ---------- */
  const wan_body = document.getElementById("wan_profile_body");
  const wan_update_stats = (w, h, r) => {
    document.getElementById("wan_stat_wish").textContent = w;
    document.getElementById("wan_stat_history").textContent = h;
    document.getElementById("wan_stat_reviews").textContent = r;
  };

  const wan_render_wish = () => {
    const wan_list = wan_store.get("wan_wish_list", []);
    if (!wan_list.length) return `<div class="wan_empty">${wan_icon("wan-i-heart", 44)}<p>还没有想看的电影，去<a href="list.html" style="color:var(--wan_green)">逛逛</a>吧</p></div>`;
    return wan_list.map(m => `
      <a class="wan_p_row" href="detail.html?id=${m.id}">
        <img src="${m.poster}" alt="${wan_escape(m.title)}">
        <div class="wan_p_main">
          <b>${wan_escape(m.title)}</b>
          <span>${wan_stars(m.rating || 0)} ${Number(m.rating || 0).toFixed(1)}</span>
        </div>
        <button class="wan_p_del" data-id="${m.id}" title="移出想看">${wan_icon("wan-i-close")}</button>
      </a>`).join("");
  };

  const wan_render_history = () => {
    const wan_list = wan_store.get("wan_browse_history", []);
    if (!wan_list.length) return `<div class="wan_empty">${wan_icon("wan-i-clock", 44)}<p>暂无浏览记录</p></div>`;
    return wan_list.map(m => `
      <a class="wan_p_row" href="detail.html?id=${m.id}">
        <img src="${m.poster}" alt="${wan_escape(m.title)}">
        <div class="wan_p_main">
          <b>${wan_escape(m.title)}</b>
          <span>${Number(m.rating || 0).toFixed(1)} 分</span>
        </div>
      </a>`).join("");
  };

  let wan_my_reviews = [];
  const wan_render_reviews = () => {
    if (!wan_my_reviews.length) return `<div class="wan_empty">${wan_icon("wan-i-comment", 44)}<p>还没有发表过评论</p></div>`;
    return wan_my_reviews.map(r => `
      <a class="wan_p_review" href="detail.html?id=${r.movie_id}">
        <img src="${r.movie_poster || ""}" alt="">
        <div class="wan_p_main">
          <b>《${wan_escape(r.movie_title || "已删除电影")}》</b>
          <div class="wan_p_rate">${wan_stars(r.rating)}<i>${Number(r.rating).toFixed(1)}</i></div>
          <p>${wan_escape((r.content || "").slice(0, 80))}${(r.content || "").length > 80 ? "……" : ""}</p>
          <span class="wan_p_time">${wan_escape(r.created_at)}</span>
        </div>
      </a>`).join("");
  };

  const wan_render = async tab => {
    if (tab === "reviews" && !wan_my_reviews.length) {
      const wan_res = await wan_request("/auth/me/reviews");
      if (wan_res.code === 0) wan_my_reviews = wan_res.data;
    }
    wan_body.innerHTML = tab === "wish" ? wan_render_wish() : tab === "history" ? wan_render_history() : wan_render_reviews();
    wan_update_stats(wan_store.get("wan_wish_list", []).length,
                     wan_store.get("wan_browse_history", []).length,
                     wan_my_reviews.length);
  };

  document.getElementById("wan_profile_tabs").addEventListener("click", e => {
    const btn = e.target.closest("button"); if (!btn) return;
    [...e.currentTarget.children].forEach(b => b.classList.remove("wan_active"));
    btn.classList.add("wan_active");
    wan_render(btn.dataset.tab);
  });

  /* 想看列表删除（本地存储更新） */
  wan_body.addEventListener("click", e => {
    const del = e.target.closest(".wan_p_del"); if (!del) return;
    e.preventDefault();
    let wan_list = wan_store.get("wan_wish_list", []);
    wan_list = wan_list.filter(m => m.id !== Number(del.dataset.id));
    wan_store.set("wan_wish_list", wan_list);
    wan_toast("已移出想看");
    wan_render("wish");
  });

  wan_render("wish");
})();
