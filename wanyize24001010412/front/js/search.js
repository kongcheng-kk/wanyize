/* 万逸泽的电影 —— 搜索页：即时联想（防抖） / 历史记录（本地存储） / 结果高亮 */
"use strict";

const WAN_HOT_WORDS = ["肖申克", "诺兰", "宫崎骏", "科幻", "喜剧", "张国荣", "悬疑", "动画", "刘德华", "周星驰"];

/* ---------- 历史记录渲染 ---------- */
function wan_render_history() {
  const wan_list = wan_store.get("wan_search_history", []);
  const box = document.getElementById("wan_history_box");
  box.innerHTML = wan_list.length
    ? wan_list.map(w => `<span class="wan_tag">${wan_escape(w)}<i class="wan_tag_del" data-w="${wan_escape(w)}">✕</i></span>`).join("")
    : `<span class="wan_history_empty">暂无搜索历史</span>`;
}
document.getElementById("wan_history_box").addEventListener("click", e => {
  const del = e.target.closest(".wan_tag_del");
  if (del) {
    let wan_list = wan_store.get("wan_search_history", []);
    wan_list = wan_list.filter(w => w !== del.dataset.w);
    wan_store.set("wan_search_history", wan_list);
    wan_render_history();
    e.stopPropagation();
    return;
  }
  const tag = e.target.closest(".wan_tag");
  if (tag) { const w = tag.textContent.replace("✕", "").trim(); if (w) wan_do_search(w); }
});
document.getElementById("wan_clear_history").addEventListener("click", () => {
  wan_store.clearHistory();
  wan_render_history();
  wan_toast("历史已清空");
});

/* ---------- 热门词 ---------- */
document.getElementById("wan_hot_words").innerHTML = WAN_HOT_WORDS.map(w =>
  `<span class="wan_tag">${w}</span>`).join("");
document.getElementById("wan_hot_words").addEventListener("click", e => {
  const tag = e.target.closest(".wan_tag");
  if (tag) wan_do_search(tag.textContent.trim());
});

/* ---------- 即时联想（防抖 250ms） ---------- */
const wan_input = document.getElementById("wan_search_input");
const wan_sug_box = document.getElementById("wan_suggest_box");
const wan_suggest = wan_debounce(async () => {
  const q = wan_input.value.trim();
  if (!q) { wan_sug_box.innerHTML = ""; wan_sug_box.style.display = "none"; return; }
  const wan_res = await wan_request("/search/suggest?q=" + encodeURIComponent(q));
  if (wan_res.code !== 0 || !wan_res.data.length) { wan_sug_box.style.display = "none"; return; }
  wan_sug_box.innerHTML = wan_res.data.map(s =>
    `<a href="detail.html?id=${s.id}"><span>${wan_highlight(s.title, q)}</span><em>${s.year} · ${s.rating.toFixed(1)}分</em></a>`).join("");
  wan_sug_box.style.display = "block";
}, 250);
wan_input.addEventListener("input", wan_suggest);
wan_input.addEventListener("focus", () => { if (wan_sug_box.innerHTML) wan_sug_box.style.display = "block"; });
document.addEventListener("click", e => {
  if (!e.target.closest(".wan_search_big")) wan_sug_box.style.display = "none";
});

/* 回车 / 按钮搜索 */
function wan_do_search(wan_word) {
  wan_word = (wan_word || wan_input.value).trim();
  if (!wan_word) { wan_toast("请输入搜索关键词", "error"); return; }
  wan_store.pushHistory(wan_word);
  history.replaceState(null, "", "search.html?q=" + encodeURIComponent(wan_word));
  wan_render_history();
  wan_run_search(wan_word);
}
document.getElementById("wan_search_go").addEventListener("click", () => wan_do_search());
wan_input.addEventListener("keydown", e => { if (e.key === "Enter") wan_do_search(); });

/* ---------- 高亮 ---------- */
function wan_highlight(text, q) {
  const wan_safe = wan_escape(text);
  const wan_q = wan_escape(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return wan_safe.replace(new RegExp(`(${wan_q})`, "gi"), '<mark class="wan_mark">$1</mark>');
}

/* ---------- 执行搜索 ---------- */
async function wan_run_search(q) {
  document.getElementById("wan_search_count").textContent = `“${q}” 的搜索结果`;
  const wan_movie_box = document.getElementById("wan_search_movies");
  const wan_celeb_box = document.getElementById("wan_search_celebs");
  wan_movie_box.innerHTML = `<div class="wan_skeleton" style="height:300px"></div>`.repeat(6).join("");
  wan_celeb_box.innerHTML = "";
  const wan_res = await wan_request("/search?q=" + encodeURIComponent(q));
  if (wan_res.code !== 0) return;
  const { movies, celebrities } = wan_res.data;

  if (!movies.length && !celebrities.length) {
    document.getElementById("wan_search_count").textContent = `没有找到与 “${q}” 相关的内容`;
    wan_movie_box.innerHTML = `<div class="wan_empty">${wan_icon("wan-i-search", 46)}<p>换个关键词试试，比如「诺兰」「动画」</p></div>`;
    return;
  }
  wan_movie_box.innerHTML = movies.map((m, i) => `
    <a class="wan_movie_card wan_rise" style="animation-delay:${i * 0.04}s" href="detail.html?id=${m.id}">
      <div class="wan_movie_poster"><img data-src="${m.poster}" alt="${wan_escape(m.title)}">
        <span class="wan_movie_score">${m.rating.toFixed(1)}</span></div>
      <div class="wan_movie_info">
        <div class="wan_movie_name">${wan_highlight(m.title, q)}</div>
        <div class="wan_movie_meta">${m.year} / ${wan_highlight(m.director, q)}</div>
        <div class="wan_movie_starline">${wan_stars(m.rating)}<span class="wan_rate_text">${m.rating.toFixed(1)}</span></div>
      </div>
    </a>`).join("");
  const wan_io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { if (en.target.dataset.src) { en.target.src = en.target.dataset.src; delete en.target.dataset.src; } wan_io.unobserve(en.target); }
  }), { rootMargin: "160px" });
  wan_movie_box.querySelectorAll("img[data-src]").forEach(img => wan_io.observe(img));

  if (celebrities.length) {
    wan_celeb_box.innerHTML = `
      <div class="wan_section_head" style="margin:22px 0 12px"><h2><svg><use href="assets/icons.svg#wan-i-user"/></svg>相关影人</h2></div>
      <div class="wan_celeb_result_row">${celebrities.map(c => `
        <a class="wan_celeb_result" href="celebrity.html?id=${c.id}">
          <img src="${c.photo}" alt="${wan_escape(c.name)}">
          <div><b>${wan_highlight(c.name, q)}</b><span>${wan_escape(c.english_name)} · ${wan_escape(c.profession)}</span></div>
        </a>`).join("")}</div>`;
  }
}

/* ---------- 初始化：URL 带参自动搜索 ---------- */
wan_render_history();
const wan_init_q = wan_query("q");
if (wan_init_q) { wan_input.value = wan_init_q; wan_run_search(wan_init_q); }
