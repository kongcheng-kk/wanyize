/* 万逸泽的电影 —— 影人详情（URL 传参 ?id= 加载） */
"use strict";

(async function wan_load_celebrity() {
  const wan_id = Number(wan_query("id"));
  if (!wan_id) { wan_toast("缺少影人 id", "error"); setTimeout(() => location.href = "celebrities.html", 1000); return; }
  const wan_res = await wan_request(`/celebrities/${wan_id}`);
  const box = document.getElementById("wan_celeb_detail");
  if (wan_res.code !== 0) {
    box.innerHTML = `<div class="wan_empty">${wan_icon("wan-i-warn", 44)}<p>影人不存在</p></div>`;
    return;
  }
  const c = wan_res.data;
  document.title = `${c.name} —— 万逸泽的电影`;
  box.innerHTML = `
  <div class="wan_celeb_hero wan_card wan_rise">
    <img class="wan_ch_photo" src="${c.photo}" alt="${wan_escape(c.name)}">
    <div class="wan_ch_info">
      <h1>${wan_escape(c.name)} <em>${wan_escape(c.english_name)}</em></h1>
      <div class="wan_ch_tags">
        <span class="wan_tag">${wan_escape(c.profession)}</span>
        ${c.gender ? `<span class="wan_tag">${wan_escape(c.gender)}</span>` : ""}
      </div>
      <ul class="wan_ch_meta">
        ${c.birthday ? `<li><b>出生</b>${wan_escape(c.birthday)}</li>` : ""}
        ${c.birthplace ? `<li><b>出生地</b>${wan_escape(c.birthplace)}</li>` : ""}
        <li><b>代表作品</b>${c.works.map(w => `<a href="detail.html?id=${w.id}">${wan_escape(w.title)}</a>`).join(" / ") || "--"}</li>
      </ul>
      <p class="wan_ch_bio">${wan_escape(c.bio)}</p>
    </div>
  </div>
  <div class="wan_section_head" style="margin:24px 0 14px"><h2><svg><use href="assets/icons.svg#wan-i-film"/></svg>参与影片</h2></div>
  <div class="wan_grid wan_grid_celeb">
    ${(c.works || []).map((w, i) => `
      <a class="wan_movie_card wan_rise" style="animation-delay:${i * 0.06}s" href="detail.html?id=${w.id}">
        <div class="wan_movie_poster"><img data-src="${w.poster}" alt="${wan_escape(w.title)}">
          <span class="wan_movie_score">${w.rating.toFixed(1)}</span></div>
        <div class="wan_movie_info">
          <div class="wan_movie_name">${wan_escape(w.title)}</div>
          <div class="wan_movie_meta">${w.year} / ${(w.genre || []).join(" ")}</div>
          <div class="wan_movie_starline">${wan_stars(w.rating)}<span class="wan_rate_text">${w.rating.toFixed(1)}</span></div>
        </div>
      </a>`).join("")}
  </div>`;
  const wan_io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { if (en.target.dataset.src) { en.target.src = en.target.dataset.src; delete en.target.dataset.src; } wan_io.unobserve(en.target); }
  }), { rootMargin: "140px" });
  box.querySelectorAll("img[data-src]").forEach(img => wan_io.observe(img));
})();
