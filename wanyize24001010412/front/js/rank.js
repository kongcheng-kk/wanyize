/* 万逸泽的电影 —— 榜单页：Tab 切换 / 排名徽章 / 评分数字滚动动画 */
"use strict";

const WAN_RANK_DESC = {
  top:    "按评分从高到低排列，数据来自全站注册用户的真实打分",
  weekly: "按「评分 × log(评价人数)」加权计算本周口碑指数",
  new:    "2018 年及以后上映的影片，按年份与评分排序"
};

async function wan_load_rank(tab) {
  const wan_body = document.getElementById("wan_rank_body");
  wan_body.innerHTML = `<div class="wan_skeleton" style="height:88px"></div>`.repeat(10).join("");
  const wan_res = await wan_request(`/ranks/${tab}`);
  if (wan_res.code !== 0) {
    wan_body.innerHTML = `<div class="wan_empty">${wan_icon("wan-i-warn", 40)}<p>榜单加载失败</p></div>`;
    return;
  }
  wan_body.innerHTML = `
    <p class="wan_rank_desc">${WAN_RANK_DESC[tab]}</p>
    <ol class="wan_rank_rows">${wan_res.data.map((m, i) => `
      <li class="wan_rank_row wan_rise" style="animation-delay:${Math.min(i, 10) * 0.05}s">
        <span class="wan_rank_badge ${i < 3 ? "wan_rank_top" : ""}">${i + 1}</span>
        <a class="wan_rank_poster" href="detail.html?id=${m.id}">
          <img data-src="${m.poster}" alt="${wan_escape(m.title)}">
        </a>
        <div class="wan_rank_info">
          <a class="wan_rank_title" href="detail.html?id=${m.id}">${wan_escape(m.title)}</a>
          <div class="wan_rank_meta">${wan_escape(m.director)} / ${(m.genre || []).join(" / ")} / ${wan_escape(m.region)}</div>
          <div class="wan_rank_meta wan_rank_votes">${(m.rating_count / 10000).toFixed(1)} 万人评价</div>
        </div>
        <div class="wan_rank_rate">
          <div class="wan_rank_score" data-score="${m.rating}">0.0</div>
          ${wan_stars(m.rating)}
        </div>
      </li>`).join("")}</ol>`;

  /* 海报懒加载 */
  const wan_io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { if (en.target.dataset.src) { en.target.src = en.target.dataset.src; delete en.target.dataset.src; } wan_io.unobserve(en.target); }
  }), { rootMargin: "140px" });
  wan_body.querySelectorAll("img[data-src]").forEach(img => wan_io.observe(img));

  /* 评分数字滚动动画（animation 效果之一） */
  wan_body.querySelectorAll(".wan_rank_score").forEach(el => {
    const wan_target = Number(el.dataset.score);
    const wan_start = performance.now();
    const wan_dur = 900 + Math.random() * 500;
    const wan_tick = now => {
      const p = Math.min(1, (now - wan_start) / wan_dur);
      const eased = 1 - Math.pow(1 - p, 3);            // ease-out cubic
      el.textContent = (wan_target * eased).toFixed(1);
      if (p < 1) requestAnimationFrame(wan_tick);
    };
    requestAnimationFrame(wan_tick);
  });
}

document.getElementById("wan_rank_tabs").addEventListener("click", e => {
  const btn = e.target.closest("button"); if (!btn) return;
  document.querySelectorAll("#wan_rank_tabs button").forEach(b => b.classList.remove("wan_active"));
  btn.classList.add("wan_active");
  wan_load_rank(btn.dataset.tab);
});

wan_load_rank("top");
