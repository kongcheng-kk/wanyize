/* 万逸泽的电影 —— 影人列表：搜索过滤（前端过滤 + 接口查询） */
"use strict";

async function wan_load_celebs(kw = "") {
  const wan_grid = document.getElementById("wan_celeb_grid");
  const wan_res = await wan_request("/celebrities" + (kw ? "?q=" + encodeURIComponent(kw) : ""));
  if (wan_res.code !== 0) { wan_grid.innerHTML = `<div class="wan_empty">${wan_icon("wan-i-warn", 40)}<p>加载失败</p></div>`; return; }
  if (!wan_res.data.length) { wan_grid.innerHTML = `<div class="wan_empty">${wan_icon("wan-i-user", 44)}<p>没有匹配的影人</p></div>`; return; }
  wan_grid.innerHTML = wan_res.data.map((c, i) => `
    <a class="wan_celeb_card_lg wan_rise" style="animation-delay:${i * 0.05}s" href="celebrity.html?id=${c.id}">
      <img src="${c.photo}" alt="${wan_escape(c.name)}">
      <div class="wan_cl_main">
        <h3>${wan_escape(c.name)} <em>${wan_escape(c.english_name)}</em></h3>
        <span class="wan_cl_prof">${wan_escape(c.profession)}</span>
        <p>${wan_escape(c.bio.slice(0, 46))}……</p>
        <div class="wan_cl_works">代表作品：
          ${c.works.map(w => `<span class="wan_tag">${wan_escape(w.title)}</span>`).join(" ")}
        </div>
      </div>
    </a>`).join("");
}

document.getElementById("wan_celeb_kw").addEventListener("input", wan_debounce(e => {
  wan_load_celebs(e.target.value.trim());
}, 300));

wan_load_celebs();
