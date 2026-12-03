/* 万逸泽的电影 —— 详情页：URL 传参 ?id= 按主键加载数据（三级页面硬性要求） */
"use strict";

const wan_id = Number(wan_query("id"));

(async function wan_load_detail() {
  if (!wan_id) { wan_toast("缺少电影 id 参数", "error"); setTimeout(() => location.href = "list.html", 1200); return; }
  const wan_res = await wan_request(`/movies/${wan_id}`);
  if (wan_res.code !== 0) {
    document.querySelector(".wan_detail_skeleton").innerHTML =
      `<div class="wan_empty">${wan_icon("wan-i-warn", 46)}<p>电影不存在（id=${wan_id}）</p><a class="wan_btn wan_btn_ghost wan_btn_sm" style="margin-top:14px" href="list.html">返回列表</a></div>`;
    return;
  }
  const m = wan_res.data;

  /* 记录浏览历史（本地存储） */
  wan_store.pushBrowse({ id: m.id, title: m.title, poster: m.poster, rating: m.rating });

  /* 设置标题 */
  document.title = `${m.title} (${m.year}) —— 万逸泽的电影`;

  const wan_actor_tags = (m.actors || []).map(a => {
    const c = (m.celebrities || []).find(x => x.name === a);
    return c ? `<a class="wan_actor wan_actor_link" href="celebrity.html?id=${c.id}" title="查看影人">${wan_escape(a)}</a>` : `<span class="wan_actor">${wan_escape(a)}</span>`;
  }).join(" / ");

  const wan_genre_tags = (m.genre || []).map(g => `<a class="wan_tag" href="list.html?genre=${encodeURIComponent(g)}">${g}</a>`).join(" ");
  const wan_celeb_cards = (m.celebrities || []).map(c => `
    <a class="wan_celeb_card wan_rise" href="celebrity.html?id=${c.id}">
      <img src="${c.photo}" alt="${wan_escape(c.name)}">
      <div class="wan_celeb_name">${wan_escape(c.name)}</div>
      <div class="wan_celeb_role">${wan_escape(c.profession.split(" / ")[0])}</div>
    </a>`).join("");

  const wan_wished = wan_store.isWished(m.id);
  const wan_seen = wan_store.get("wan_seen_list", []).some(x => x.id === m.id);

  document.getElementById("wan_detail_wrap").innerHTML = `
  <div class="wan_detail_hero">
    <div class="wan_container wan_detail_head">
      <div class="wan_detail_poster">
        <img src="${m.poster}" alt="${wan_escape(m.title)} 海报">
        <span class="wan_detail_year">${m.year}</span>
      </div>
      <div class="wan_detail_info">
        <h1>${wan_escape(m.title)} <span class="wan_title_en">${wan_escape(m.original_title)}</span></h1>
        <div class="wan_detail_rate">
          <div class="wan_rate_num">${m.rating.toFixed(1)}</div>
          <div class="wan_rate_side">
            ${wan_stars(m.rating, true)}
            <div class="wan_rate_meta">${m.rating_count.toLocaleString()} 人评分 · 影评 ${m.review_count} 条 · 均分 ${m.review_avg || "--"}</div>
          </div>
        </div>
        <ul class="wan_detail_meta">
          <li><b>导演</b>${(m.celebrities || []).some(c => c.name === m.director)
              ? `<a href="celebrity.html?id=${m.celebrities.find(c => c.name === m.director).id}">${wan_escape(m.director)}</a>`
              : wan_escape(m.director)}</li>
          <li><b>编剧</b>${wan_escape(m.writers)}</li>
          <li><b>主演</b>${wan_actor_tags}</li>
          <li><b>类型</b>${wan_genre_tags}</li>
          <li><b>地区</b>${wan_escape(m.region)}　<b>语言</b>${wan_escape(m.language)}</li>
          <li><b>上映</b>${wan_escape(m.release_date)}　<b>片长</b>${m.duration} 分钟</li>
        </ul>
        <div class="wan_detail_actions">
          <button class="wan_btn ${wan_wished ? "wan_btn_primary" : "wan_btn_ghost"}" id="wan_btn_wish">
            ${wan_icon("wan-i-heart")} ${wan_wished ? "已想看" : "想看"}（${((m.wish_count + (wan_wished ? 1 : 0)) / 10000).toFixed(1)}万）
          </button>
          <button class="wan_btn ${wan_seen ? "wan_btn_primary" : "wan_btn_ghost"}" id="wan_btn_seen">
            ${wan_icon("wan-i-eye")} ${wan_seen ? "已看过" : "看过"}
          </button>
          <button class="wan_btn wan_btn_ghost" id="wan_btn_share">${wan_icon("wan-i-comment")} 写评论</button>
        </div>
      </div>
    </div>
  </div>

  <div class="wan_container wan_detail_body">
    <div class="wan_detail_main">
      <section class="wan_card wan_rise">
        <div class="wan_section_head"><h2><svg><use href="assets/icons.svg#wan-i-film"/></svg>剧情简介</h2></div>
        <p class="wan_synopsis" id="wan_synopsis">${wan_escape(m.synopsis)}</p>
        <div class="wan_synopsis_toggle" id="wan_syn_toggle">展开 ▾</div>
      </section>

      <section class="wan_card wan_rise wan_rise_1">
        <div class="wan_section_head"><h2><svg><use href="assets/icons.svg#wan-i-user"/></svg>演职员</h2></div>
        <div class="wan_celeb_row">${wan_celeb_cards || '<div class="wan_empty" style="padding:24px">暂无影人资料</div>'}</div>
      </section>

      <!-- Tab：评论 / 相关推荐 -->
      <section class="wan_card wan_rise wan_rise_2">
        <div class="wan_tabs wan_detail_tabs" id="wan_detail_tabs">
          <button class="wan_active" data-tab="reviews">评论 (${m.review_count})</button>
          <button data-tab="related">相关推荐</button>
        </div>
        <div id="wan_tab_reviews">
          <form class="wan_review_form" id="wan_review_form">
            <div class="wan_review_rate_row">
              <span>我的评分</span>
              <div class="wan_rate_input" id="wan_rate_input">
                ${[1, 2, 3, 4, 5].map(i => `<svg data-v="${i * 2}"><use href="assets/icons.svg#wan-i-star-o"/></svg>`).join("")}
              </div>
              <b id="wan_rate_show">未评分</b>
            </div>
            <input type="text" id="wan_review_title" maxlength="40" placeholder="评论标题（选填）">
            <textarea id="wan_review_content" maxlength="600" placeholder="写下你的观后感……（登录后可发布）"></textarea>
            <div class="wan_review_foot">
              <span class="wan_form_msg" id="wan_review_msg"></span>
              <button class="wan_btn wan_btn_primary" type="submit">${wan_icon("wan-i-edit")} 发布评论</button>
            </div>
          </form>
          <div id="wan_review_list"></div>
        </div>
        <div id="wan_tab_related" style="display:none">
          <div class="wan_grid wan_grid_related">
            ${(m.related || []).map((r, i) => `
              <a class="wan_movie_card wan_rise" style="animation-delay:${i * 0.05}s" href="detail.html?id=${r.id}">
                <div class="wan_movie_poster"><img data-src="${r.poster}" alt="${wan_escape(r.title)}">
                  <span class="wan_movie_score">${r.rating.toFixed(1)}</span></div>
                <div class="wan_movie_info">
                  <div class="wan_movie_name">${wan_escape(r.title)}</div>
                  <div class="wan_movie_meta">${r.year}</div>
                  <div class="wan_movie_starline">${wan_stars(r.rating)}<span class="wan_rate_text">${r.rating.toFixed(1)}</span></div>
                </div>
              </a>`).join("")}
          </div>
        </div>
      </section>
    </div>

    <aside class="wan_detail_side">
      <section class="wan_card">
        <div class="wan_section_head" style="margin-bottom:10px"><h2 style="font-size:16px"><svg><use href="assets/icons.svg#wan-i-chart"/></svg>影片数据</h2></div>
        <ul class="wan_side_stats">
          <li><span>评分人数</span><b>${m.rating_count.toLocaleString()}</b></li>
          <li><span>想看人数</span><b>${(m.wish_count / 10000).toFixed(1)} 万</b></li>
          <li><span>评论条数</span><b>${m.review_count}</b></li>
          <li><span>片长</span><b>${m.duration} 分钟</b></li>
        </ul>
      </section>
      <section class="wan_card wan_rise_1">
        <div class="wan_section_head" style="margin-bottom:10px"><h2 style="font-size:16px"><svg><use href="assets/icons.svg#wan-i-film"/></svg>同类型高分</h2></div>
        <ol class="wan_rank_list" id="wan_side_same"></ol>
      </section>
    </aside>
  </div>`;

  /* ---------- 想看 / 看过（本地存储 + 乐观更新 + 动画） ---------- */
  const wan_btn_wish = document.getElementById("wan_btn_wish");
  wan_btn_wish.addEventListener("click", () => {
    const wan_now = wan_store.toggleWish({ id: m.id, title: m.title, poster: m.poster, rating: m.rating });
    wan_btn_wish.classList.toggle("wan_btn_primary", wan_now);
    wan_btn_wish.classList.toggle("wan_btn_ghost", !wan_now);
    wan_btn_wish.innerHTML = `${wan_icon("wan-i-heart")} ${wan_now ? "已想看" : "想看"}（${((m.wish_count + (wan_now ? 1 : 0)) / 10000).toFixed(1)}万）`;
    wan_btn_wish.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 260 });
    wan_toast(wan_now ? "已加入想看列表" : "已取消想看");
  });
  const wan_btn_seen = document.getElementById("wan_btn_seen");
  wan_btn_seen.addEventListener("click", () => {
    let wan_list = wan_store.get("wan_seen_list", []);
    const wan_idx = wan_list.findIndex(x => x.id === m.id);
    if (wan_idx > -1) wan_list.splice(wan_idx, 1); else wan_list.unshift({ id: m.id, title: m.title, poster: m.poster, rating: m.rating });
    wan_store.set("wan_seen_list", wan_list);
    const wan_now = wan_idx === -1;
    wan_btn_seen.classList.toggle("wan_btn_primary", wan_now);
    wan_btn_seen.classList.toggle("wan_btn_ghost", !wan_now);
    wan_btn_seen.innerHTML = `${wan_icon("wan-i-eye")} ${wan_now ? "已看过" : "看过"}`;
    wan_toast(wan_now ? "已标记看过" : "已取消看过");
  });

  /* ---------- 简介展开 / 收起 ---------- */
  const wan_syn = document.getElementById("wan_synopsis");
  const wan_syn_btn = document.getElementById("wan_syn_toggle");
  wan_syn.classList.add("wan_clamp");
  wan_syn_btn.addEventListener("click", () => {
    const wan_open = wan_syn.classList.toggle("wan_clamp");
    wan_syn_btn.textContent = wan_open ? "展开 ▾" : "收起 ▴";
  });

  /* ---------- 详情页 Tab 切换 ---------- */
  const wan_tabs = document.getElementById("wan_detail_tabs");
  wan_tabs.addEventListener("click", e => {
    const btn = e.target.closest("button"); if (!btn) return;
    [...wan_tabs.children].forEach(b => b.classList.remove("wan_active"));
    btn.classList.add("wan_active");
    document.getElementById("wan_tab_reviews").style.display = btn.dataset.tab === "reviews" ? "" : "none";
    document.getElementById("wan_tab_related").style.display = btn.dataset.tab === "related" ? "" : "none";
    if (btn.dataset.tab === "related") {
      document.querySelectorAll("#wan_tab_related img[data-src]").forEach(img => { img.src = img.dataset.src; delete img.dataset.src; });
    }
  });
  document.getElementById("wan_btn_share").addEventListener("click", () => {
    document.getElementById("wan_review_form").scrollIntoView({ behavior: "smooth", block: "center" });
    document.getElementById("wan_review_content").focus();
  });

  /* ---------- 评论加载 ---------- */
  await wan_load_reviews(m);
  /* ---------- 侧栏同类型高分 ---------- */
  const wan_same = await wan_request(`/movies?genre=${encodeURIComponent(m.genre[0] || "剧情")}&sort=rating&pageSize=8`);
  if (wan_same.code === 0) {
    document.getElementById("wan_side_same").innerHTML = wan_same.data.list
      .filter(x => x.id !== m.id).slice(0, 6).map((x, i) => `
      <li><a href="detail.html?id=${x.id}">
        <span class="wan_rank_no ${i < 3 ? "wan_hot_no" : ""}">${i + 1}</span>
        <span class="wan_rank_title">${wan_escape(x.title)}</span>
        <span class="wan_rank_score">${x.rating.toFixed(1)}</span></a></li>`).join("");
  }
})();

/* ================= 评论相关 ================= */
async function wan_load_reviews(m) {
  const wan_box = document.getElementById("wan_review_list");
  const wan_res = await wan_request(`/movies/${m.id}/reviews`);
  if (wan_res.code !== 0 || !wan_res.data.length) {
    wan_box.innerHTML = `<div class="wan_empty" style="padding:34px">${wan_icon("wan-i-comment", 40)}<p>还没有评论，快来抢沙发</p></div>`;
    return;
  }
  wan_box.innerHTML = wan_res.data.map(r => `
    <div class="wan_review_item wan_rise">
      <div class="wan_review_head">
        <span class="wan_avatar wan_review_avatar">${wan_escape(r.username.slice(0, 1).toUpperCase())}</span>
        <div class="wan_review_who">
          <b>${wan_escape(r.username)}</b>
          <span class="wan_review_time">${wan_escape(r.created_at)}</span>
        </div>
        <div class="wan_review_rate">${wan_stars(r.rating)}<i>${Number(r.rating).toFixed(1)}</i></div>
      </div>
      ${r.title ? `<h4 class="wan_review_title">${wan_escape(r.title)}</h4>` : ""}
      <p class="wan_review_content">${wan_escape(r.content)}</p>
      <div class="wan_review_foot">
        <button class="wan_like_btn" data-id="${r.id}">${wan_icon("wan-i-heart")} 有用 <span>${r.likes}</span></button>
      </div>
    </div>`).join("");

  /* 点赞（乐观更新 + 动画） */
  wan_box.addEventListener("click", async e => {
    const btn = e.target.closest(".wan_like_btn"); if (!btn) return;
    if (btn.classList.contains("wan_liked")) return;
    const rid = Number(btn.dataset.id);
    const span = btn.querySelector("span");
    span.textContent = Number(span.textContent) + 1;              // 乐观更新
    btn.classList.add("wan_liked");
    btn.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 240 });
    const wan_res2 = await wan_request(`/reviews/${rid}/like`);
    if (wan_res2.code === 0) span.textContent = wan_res2.data.likes;
  });
}

/* ================= 评论表单（星级交互 + 登录校验） ================= */
document.addEventListener("DOMContentLoaded", () => {
  /* 星级打分交互 */
  let wan_my_rating = 0;
  const wan_rate_box = document.getElementById("wan_rate_input");
  const wan_rate_show = document.getElementById("wan_rate_show");
  const wan_stars_el = [...wan_rate_box.querySelectorAll("svg")];
  const wan_paint = v => wan_stars_el.forEach(s => {
    const on = Number(s.dataset.v) <= v;
    s.innerHTML = `<use href="assets/icons.svg#${on ? "wan-i-star" : "wan-i-star-o"}"/>`;
  });
  wan_stars_el.forEach(s => {
    s.addEventListener("mouseenter", () => wan_paint(Number(s.dataset.v)));
    s.addEventListener("click", () => {
      wan_my_rating = Number(s.dataset.v);
      wan_rate_show.textContent = wan_my_rating.toFixed(1) + " 分";
      wan_paint(wan_my_rating);
      wan_stars_el.forEach(x => x.classList.add("wan_bounce"));
      setTimeout(() => wan_stars_el.forEach(x => x.classList.remove("wan_bounce")), 420);
    });
  });
  wan_rate_box.addEventListener("mouseleave", () => wan_paint(wan_my_rating));

  /* 提交评论（需登录） */
  const wan_form = document.getElementById("wan_review_form");
  wan_form.addEventListener("submit", async e => {
    e.preventDefault();
    const wan_msg = document.getElementById("wan_review_msg");
    const content = document.getElementById("wan_review_content").value.trim();
    const title = document.getElementById("wan_review_title").value.trim();
    if (!wan_get_user()) { wan_toast("评论前请先登录", "error"); setTimeout(() => location.href = "login.html", 1000); return; }
    if (wan_my_rating === 0) { wan_msg.textContent = "请先点击星星打分"; return; }
    if (content.length < 5) { wan_msg.textContent = "评论内容至少 5 个字"; return; }
    wan_msg.textContent = "";
    const wan_res = await wan_request(`/movies/${wan_id}/reviews`, { method: "POST", body: { rating: wan_my_rating, title, content } });
    if (wan_res.code !== 0) { wan_msg.textContent = wan_res.message; return; }
    wan_toast("评论发布成功");
    wan_form.reset(); wan_my_rating = 0; wan_paint(0); wan_rate_show.textContent = "未评分";
    const wan_again = await wan_request(`/movies/${wan_id}`);
    if (wan_again.code === 0) wan_load_reviews(wan_again.data);
  });
});
