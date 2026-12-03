/* 万逸泽的电影 —— 列表页：多维筛选 + URL 参数同步 + 分页 + 图片懒加载 */
"use strict";

const WAN_GENRES = ["全部", "剧情", "喜剧", "动画", "科幻", "悬疑", "犯罪", "爱情", "奇幻", "冒险", "动作", "家庭", "古装", "历史", "传记", "西部", "灾难", "惊悚"];
const WAN_YEARS  = ["全部", "2023", "2020年代", "2010年代", "2000年代", "90年代"];
const WAN_REGIONS = ["全部", "中国大陆", "中国香港", "美国", "日本", "法国", "英国"];
const WAN_SORTS   = { "综合排序": "", "高分优先": "rating", "最新上映": "time", "热度优先": "hot", "片名": "title" };

const wan_state = {
  genre: wan_query("genre") || "全部",
  year: wan_query("year") || "全部",
  region: wan_query("region") || "全部",
  sort: wan_query("sort") || "综合排序",
  is_hot: wan_query("is_hot") === "1",
  page: Number(wan_query("page")) || 1,
  q: wan_query("q") || ""
};

/* ---------- 渲染筛选条 ---------- */
function wan_render_filters() {
  const wan_make = (box, items, key, use_active) => {
    document.getElementById(box).innerHTML = items.map(it => {
      const wan_val = use_active ? it : (it === "全部" ? "" : it);
      return `<button class="${wan_state[key] === (use_active ? it : (it === "全部" ? "全部" : it)) ? "wan_active" : ""}"
                 data-val="${wan_val}">${it}</button>`;
    }).join("");
    document.getElementById(box).addEventListener("click", e => {
      const btn = e.target.closest("button"); if (!btn) return;
      [...e.currentTarget.children].forEach(b => b.classList.remove("wan_active"));
      btn.classList.add("wan_active");
      wan_state[key] = btn.textContent.trim();
      wan_state.page = 1;
      wan_load(true);
    });
  };
  wan_make("wan_f_genre", WAN_GENRES, "genre", true);
  wan_make("wan_f_year", WAN_YEARS, "year", true);
  wan_make("wan_f_region", WAN_REGIONS, "region", true);
  wan_make("wan_f_sort", Object.keys(WAN_SORTS), "sort", false);
}

/* ---------- 年代 → 年份区间转换 ---------- */
function wan_year_param() {
  const y = wan_state.year;
  if (y === "全部") return null;
  if (/^\d{4}$/.test(y)) return y;
  if (y === "90年代") { return { from: 1990, to: 1999 }; }
  const wan_decade = parseInt(y);
  if (!isNaN(wan_decade)) return { from: wan_decade, to: wan_decade + 9 };
  return null;
}

/* ---------- 拉取列表 ---------- */
async function wan_load(wan_push = false) {
  const wan_grid = document.getElementById("wan_list_grid");
  wan_grid.innerHTML = `<div class="wan_skeleton" style="height:320px"></div>`.repeat(12).join("");

  const wan_params = new URLSearchParams();
  if (wan_state.genre !== "全部") wan_params.set("genre", wan_state.genre);
  if (wan_state.region !== "全部") wan_params.set("region", wan_state.region);
  const wan_yp = wan_year_param();
  if (typeof wan_yp === "string") wan_params.set("year", wan_yp);
  if (wan_state.sort !== "综合排序" && WAN_SORTS[wan_state.sort]) wan_params.set("sort", WAN_SORTS[wan_state.sort]);
  if (wan_state.is_hot) wan_params.set("is_hot", "1");
  if (wan_state.q) wan_params.set("q", wan_state.q);
  wan_params.set("page", wan_state.page);
  wan_params.set("pageSize", 12);

  const wan_res = await wan_request("/movies?" + wan_params.toString());
  if (wan_res.code !== 0) {
    wan_grid.innerHTML = `<div class="wan_empty">${wan_icon("wan-i-warn", 46)}<p>加载失败，请刷新重试</p></div>`;
    return;
  }
  const { list, total, page, pageSize } = wan_res.data;
  const wan_kw_text = wan_state.is_hot ? "正在热映 · " : (wan_state.q ? `“${wan_escape(wan_state.q)}”相关 · ` : "");
  document.getElementById("wan_result_count").textContent = `共找到 ${total} 部影片`;
  document.getElementById("wan_result_kw").textContent = wan_kw_text;

  if (!list.length) {
    wan_grid.innerHTML = `<div class="wan_empty">${wan_icon("wan-i-film", 46)}<p>没有符合条件的影片，换个筛选试试</p></div>`;
    document.getElementById("wan_pager").innerHTML = "";
    return;
  }
  wan_grid.innerHTML = list.map((m, i) => `
    <a class="wan_movie_card wan_rise" style="animation-delay:${i * 0.04}s" href="detail.html?id=${m.id}" title="${wan_escape(m.title)}">
      <div class="wan_movie_poster">
        <img data-src="${m.poster}" alt="${wan_escape(m.title)}">
        <span class="wan_movie_score">${m.rating.toFixed(1)}</span>
      </div>
      <div class="wan_movie_info">
        <div class="wan_movie_name">${wan_escape(m.title)}</div>
        <div class="wan_movie_meta">${m.year} / ${wan_escape(m.director)}</div>
        <div class="wan_movie_starline">${wan_stars(m.rating)}<span class="wan_rate_text">${m.rating.toFixed(1)}</span></div>
      </div>
    </a>`).join("");

  /* 图片懒加载（onscroll / IntersectionObserver） */
  const wan_io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        if (en.target.dataset.src) { en.target.src = en.target.dataset.src; delete en.target.dataset.src; }
        wan_io.unobserve(en.target);
      }
    });
  }, { rootMargin: "180px" });
  wan_grid.querySelectorAll("img[data-src]").forEach(img => wan_io.observe(img));

  wan_render_pager(total, pageSize, page);
  if (wan_push) wan_sync_url();
}

/* ---------- 分页器 ---------- */
function wan_render_pager(total, pageSize, page) {
  const wan_pages = Math.ceil(total / pageSize);
  const wan_box = document.getElementById("wan_pager");
  if (wan_pages <= 1) { wan_box.innerHTML = ""; return; }
  let wan_html = `<button ${page === 1 ? "disabled" : ""} data-p="${page - 1}">上一页</button>`;
  const wan_win = 2;
  for (let i = 1; i <= wan_pages; i++) {
    if (i === 1 || i === wan_pages || Math.abs(i - page) <= wan_win) {
      wan_html += `<button class="${i === page ? "wan_cur" : ""}" data-p="${i}">${i}</button>`;
    } else if (wan_html[wan_html.length - 12] !== "…") {
      wan_html += `<button disabled>…</button>`;
    }
  }
  wan_html += `<button ${page === wan_pages ? "disabled" : ""} data-p="${page + 1}">下一页</button>
    <span class="wan_page_info">${page} / ${wan_pages} 页 · 共 ${total} 条</span>`;
  wan_box.innerHTML = wan_html;
  wan_box.onclick = e => {
    const btn = e.target.closest("button[data-p]");
    if (!btn || btn.disabled) return;
    wan_state.page = Number(btn.dataset.p);
    wan_load(true);
    window.scrollTo({ top: 120, behavior: "smooth" });
  };
}

/* ---------- URL 同步（可分享、可收藏的筛选状态） ---------- */
function wan_sync_url() {
  const p = new URLSearchParams();
  if (wan_state.genre !== "全部") p.set("genre", wan_state.genre);
  if (wan_state.year !== "全部") p.set("year", wan_state.year);
  if (wan_state.region !== "全部") p.set("region", wan_state.region);
  if (wan_state.sort !== "综合排序" && WAN_SORTS[wan_state.sort]) p.set("sort", WAN_SORTS[wan_state.sort]);
  if (wan_state.is_hot) p.set("is_hot", "1");
  if (wan_state.q) p.set("q", wan_state.q);
  if (wan_state.page > 1) p.set("page", wan_state.page);
  history.replaceState(null, "", "list.html" + (p.toString() ? "?" + p.toString() : ""));
}

wan_render_filters();
wan_load();
