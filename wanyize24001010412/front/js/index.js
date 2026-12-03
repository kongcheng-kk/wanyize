/* 万逸泽的电影 —— 首页脚本：轮播图 / 热映 / 分类Tab / 新片 / 口碑榜 / 标签 */
"use strict";

/* ================= 1. 轮播图（自动播放 + 手动切换 + 指示器） ================= */
const WAN_BANNERS = [
  { img: "assets/images/banners/b1.svg", title: "流浪地球2", link: "detail.html?id=9" },
  { img: "assets/images/banners/b2.svg", title: "长安三万里", link: "detail.html?id=21" },
  { img: "assets/images/banners/b3.svg", title: "星际穿越", link: "detail.html?id=8" },
  { img: "assets/images/banners/b4.svg", title: "哪吒之魔童降世", link: "detail.html?id=11" },
  { img: "assets/images/banners/b5.svg", title: "满江红", link: "detail.html?id=20" },
];
(function wan_init_carousel() {
  const wan_track = document.getElementById("wan_carousel_track");
  const wan_dots = document.getElementById("wan_car_dots");
  wan_track.innerHTML = WAN_BANNERS.map(b =>
    `<a href="${b.link}" class="wan_carousel_item"><img src="${b.img}" alt="${b.title}"></a>`).join("");
  wan_dots.innerHTML = WAN_BANNERS.map((_, i) =>
    `<span class="${i === 0 ? "wan_active" : ""}" data-i="${i}"></span>`).join("");

  let wan_cur = 0, wan_timer = null;
  const wan_go = i => {
    wan_cur = (i + WAN_BANNERS.length) % WAN_BANNERS.length;
    wan_track.style.transform = `translateX(-${wan_cur * 100}%)`;
    [...wan_dots.children].forEach((d, j) => d.classList.toggle("wan_active", j === wan_cur));
  };
  const wan_auto = () => { clearInterval(wan_timer); wan_timer = setInterval(() => wan_go(wan_cur + 1), 4200); };

  document.getElementById("wan_car_prev").addEventListener("click", () => { wan_go(wan_cur - 1); wan_auto(); });
  document.getElementById("wan_car_next").addEventListener("click", () => { wan_go(wan_cur + 1); wan_auto(); });
  wan_dots.addEventListener("click", e => {
    if (e.target.dataset.i != null) { wan_go(+e.target.dataset.i); wan_auto(); }
  });
  wan_auto();
})();

/* ================= 2. 卡片渲染 ================= */
function wan_movie_card_html(m, wan_delay = 0) {
  return `<a class="wan_movie_card wan_rise" style="animation-delay:${wan_delay}s" href="detail.html?id=${m.id}" title="${wan_escape(m.title)}">
    <div class="wan_movie_poster">
      <img data-src="${m.poster}" alt="${wan_escape(m.title)}">
      <span class="wan_movie_score">${m.rating.toFixed(1)}</span>
    </div>
    <div class="wan_movie_info">
      <div class="wan_movie_name">${wan_escape(m.title)}</div>
      <div class="wan_movie_meta">${m.year} / ${(m.genre || []).slice(0, 2).join(" ")}</div>
      <div class="wan_movie_starline">${wan_stars(m.rating)}<span class="wan_rate_text">${m.rating.toFixed(1)}</span></div>
    </div>
  </a>`;
}
function wan_lazy_observe() {
  const wan_io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        const img = en.target;
        if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
        wan_io.unobserve(img);
      }
    });
  }, { rootMargin: "160px" });
  document.querySelectorAll("img[data-src]").forEach(img => wan_io.observe(img));
}

/* ================= 3. 正在热映 ================= */
(async function wan_load_hot() {
  const wan_res = await wan_request("/movies?is_hot=1&sort=hot&pageSize=6");
  const wan_box = document.getElementById("wan_hot_grid");
  if (wan_res.code === 0 && wan_res.data.list.length) {
    wan_box.innerHTML = wan_res.data.list.map((m, i) => wan_movie_card_html(m, i * 0.05)).join("");
    wan_lazy_observe();
  } else {
    wan_box.innerHTML = `<div class="wan_empty">${wan_icon("wan-i-film", 46)}<p>暂无热映影片</p></div>`;
  }
})();

/* ================= 4. 分类 Tab 选项卡 ================= */
(async function wan_load_genre() {
  const wan_grid = document.getElementById("wan_genre_grid");
  const wan_tabs = document.getElementById("wan_genre_tabs");
  const wan_render = async (wan_tab) => {
    wan_grid.innerHTML = `<div class="wan_skeleton" style="height:320px"></div>`.repeat(6).join("");
    let wan_path;
    switch (wan_tab.textContent.trim()) {
      case "最新": wan_path = "/movies?sort=time&pageSize=6"; break;
      case "高分": wan_path = "/movies?sort=rating&pageSize=6"; break;
      case "热门": wan_path = "/movies?sort=hot&pageSize=6"; break;
      default:     wan_path = `/movies?genre=${encodeURIComponent(wan_tab.textContent.trim())}&sort=rating&pageSize=6`;
    }
    const wan_res = await wan_request(wan_path);
    if (wan_res.code === 0 && wan_res.data.list.length) {
      wan_grid.innerHTML = wan_res.data.list.map((m, i) => wan_movie_card_html(m, i * 0.04)).join("");
      wan_lazy_observe();
    } else {
      wan_grid.innerHTML = `<div class="wan_empty">${wan_icon("wan-i-film", 46)}<p>该分类暂无影片</p></div>`;
    }
  };
  wan_tabs.addEventListener("click", e => {
    const btn = e.target.closest("button[data-genre], button");
    if (!btn || btn.tagName !== "BUTTON" || btn.classList.contains("wan_tab_gap")) return;
    [...wan_tabs.querySelectorAll("button")].forEach(b => b.classList.remove("wan_active"));
    btn.classList.add("wan_active");
    wan_render(btn);
  });
  wan_render(wan_tabs.querySelector("button"));
})();

/* ================= 5. 新片速递（行式列表 + 滚动渐入） ================= */
(async function wan_load_new() {
  const wan_res = await wan_request("/ranks/new");
  const wan_box = document.getElementById("wan_new_list");
  if (wan_res.code !== 0) return;
  wan_box.innerHTML = wan_res.data.slice(0, 8).map((m, i) => `
    <a class="wan_list_row" href="detail.html?id=${m.id}">
      <span class="wan_row_idx ${i < 3 ? "wan_top3" : ""}">${i + 1}</span>
      <img data-src="${m.poster}" alt="${wan_escape(m.title)}">
      <div class="wan_row_main">
        <div class="wan_row_title">${wan_escape(m.title)} <span class="wan_row_year">${m.year}</span></div>
        <div class="wan_row_meta">${wan_escape(m.director)} / ${(m.genre || []).join(" ")}</div>
      </div>
      <div class="wan_row_rate">
        <div class="wan_row_score">${m.rating.toFixed(1)}</div>
        <div class="wan_row_votes">${(m.rating_count / 10000).toFixed(0)}万人评</div>
      </div>
    </a>`).join("");
  wan_lazy_observe();
})();

/* ================= 6. 一周口碑榜 ================= */
(async function wan_load_week() {
  const wan_res = await wan_request("/ranks/weekly");
  if (wan_res.code !== 0) return;
  document.getElementById("wan_week_rank").innerHTML = wan_res.data.slice(0, 10).map((m, i) => `
    <li><a href="detail.html?id=${m.id}">
      <span class="wan_rank_no ${i < 3 ? "wan_hot_no" : ""}">${i + 1}</span>
      <span class="wan_rank_title">${wan_escape(m.title)}</span>
      <span class="wan_rank_score">${m.rating.toFixed(1)}</span>
    </a></li>`).join("");
})();

/* ================= 7. 热门标签 ================= */
(function wan_load_tags() {
  const WAN_TAGS = ["科幻", "动画", "喜剧", "剧情", "悬疑", "爱情", "犯罪", "奇幻", "冒险", "动作", "家庭", "古装"];
  document.getElementById("wan_hot_tags").innerHTML = WAN_TAGS.map(t =>
    `<a class="wan_tag" href="list.html?genre=${encodeURIComponent(t)}">${wan_icon("wan-i-tag")} ${t}</a>`).join("");
})();

/* ================= 8. 滚动渐入动画（onscroll + IntersectionObserver） ================= */
(function wan_scroll_reveal() {
  const wan_io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("wan_in"); wan_io.unobserve(en.target); } });
  }, { threshold: 0.08 });
  document.querySelectorAll(".wan_list_row").forEach(el => wan_io.observe(el));
})();
