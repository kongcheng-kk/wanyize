/* 万逸泽的电影 —— 电影实体管理：列表 / 搜索 / 分页 / 新增 / 编辑 / 删除 */
"use strict";

const WAN_MOVIE_PAGE = { kw: "", page: 1, pageSize: 8 };

/* ---------- 列表加载 ---------- */
async function wa_load_movies() {
  const wan_res = await wan_admin_request(
    `/admin/movies?kw=${encodeURIComponent(WAN_MOVIE_PAGE.kw)}&page=${WAN_MOVIE_PAGE.page}&pageSize=${WAN_MOVIE_PAGE.pageSize}`);
  const wan_body = document.getElementById("wa_movie_rows");
  if (wan_res.code !== 0) { wan_body.innerHTML = `<tr><td colspan="9" class="wa_empty">${wan_escape(wan_res.message)}</td></tr>`; return; }
  const { list, total, page, pageSize } = wan_res.data;
  if (!list.length) { wan_body.innerHTML = `<tr><td colspan="9" class="wa_empty">没有匹配的电影</td></tr>`; }
  else {
    wan_body.innerHTML = list.map(m => `
      <tr class="wa_rise">
        <td><img src="${wan_escape(m.poster)}" alt="" onerror="this.style.visibility='hidden'"></td>
        <td><b>${wan_escape(m.title)}</b><div style="color:#9aa5a0;font-size:12px">${wan_escape(m.original_title)}</div></td>
        <td>${m.year}</td>
        <td>${wan_escape(m.director)}</td>
        <td>${(m.genre || []).map(g => `<span class="wa_badge">${wan_escape(g)}</span>`).join(" ")}</td>
        <td class="wa_score">${Number(m.rating).toFixed(1)}</td>
        <td style="color:#6b7570">${m.rating_count.toLocaleString()}</td>
        <td>${m.is_hot ? '<span class="wa_badge">热映中</span>' : '<span class="wa_badge wa_badge_off">已下映</span>'}</td>
        <td><div class="wa_op">
          <button class="wa_edit" data-id="${m.id}" title="编辑">${wan_admin_icon("wan-i-edit")}</button>
          <button class="wa_del wan_del" data-id="${m.id}" data-title="${wan_escape(m.title)}" title="删除">${wan_admin_icon("wan-i-trash")}</button>
        </div></td>
      </tr>`).join("");
  }
  wan_admin_pager(document.getElementById("wa_movie_pager"), total, pageSize, page, p => { WAN_MOVIE_PAGE.page = p; wa_load_movies(); });
}

/* ---------- 新增 / 编辑模态 ---------- */
function wa_movie_modal(movie) {
  const is_edit = !!movie;
  const m = movie || { title: "", original_title: "", year: 2026, director: "", writers: "", actors: "主演A / 主演B", genre: "剧情 / 喜剧", region: "中国大陆", language: "汉语普通话", release_date: "", duration: 120, rating: 8.0, rating_count: 0, wish_count: 0, synopsis: "", poster: "/assets/images/posters/1.svg", is_hot: 0 };
  const mask = document.createElement("div");
  mask.className = "wan_modal_mask";
  mask.innerHTML = `
  <div class="wan_modal">
    <div class="wan_modal_head">
      <h3>${is_edit ? "编辑电影" : "新增电影"}</h3>
      <button class="wan_modal_close wa_close">${wan_admin_icon("wan-i-close")}</button>
    </div>
    <div class="wan_modal_body">
      <form class="wa_form" id="wa_movie_form">
        <div><label>片名 *</label><input name="title" value="${wan_escape(m.title)}" maxlength="40"></div>
        <div><label>原名 / 外文名</label><input name="original_title" value="${wan_escape(m.original_title)}" maxlength="60"></div>
        <div><label>年份</label><input name="year" type="number" value="${m.year}" min="1900" max="2100"></div>
        <div><label>片长（分钟）</label><input name="duration" type="number" value="${m.duration}" min="1" max="600"></div>
        <div><label>导演</label><input name="director" value="${wan_escape(m.director)}" maxlength="30"></div>
        <div><label>编剧</label><input name="writers" value="${wan_escape(m.writers)}" maxlength="60"></div>
        <div><label>主演（用 / 分隔）</label><input name="actors_text" value="${wan_escape(Array.isArray(m.actors) ? m.actors.join(" / ") : m.actors)}" maxlength="80"></div>
        <div><label>类型（用 / 分隔）</label><input name="genre_text" value="${wan_escape(Array.isArray(m.genre) ? m.genre.join(" / ") : m.genre)}" maxlength="40"></div>
        <div><label>地区</label><input name="region" value="${wan_escape(m.region)}" maxlength="30"></div>
        <div><label>语言</label><input name="language" value="${wan_escape(m.language)}" maxlength="30"></div>
        <div><label>上映日期</label><input name="release_date" value="${wan_escape(m.release_date)}" placeholder="2026-01-01"></div>
        <div><label>评分（0-10）</label><input name="rating" type="number" step="0.1" value="${m.rating}" min="0" max="10"></div>
        <div><label>评分人数</label><input name="rating_count" type="number" value="${m.rating_count}" min="0"></div>
        <div><label>想看人数</label><input name="wish_count" type="number" value="${m.wish_count}" min="0"></div>
        <div><label>海报路径</label><input name="poster" value="${wan_escape(m.poster)}" placeholder="/assets/images/posters/1.svg"></div>
        <div><label>状态</label><select name="is_hot">
          <option value="0" ${!m.is_hot ? "selected" : ""}>已下映</option>
          <option value="1" ${m.is_hot ? "selected" : ""}>热映中</option>
        </select></div>
        <div class="wa_full"><label>剧情简介</label><textarea name="synopsis" maxlength="500">${wan_escape(m.synopsis)}</textarea></div>
        <div class="wa_form_msg" id="wa_movie_form_msg"></div>
      </form>
    </div>
    <div class="wan_modal_foot">
      <button class="wan_btn wan_btn_ghost wan_btn_sm wa_close">取消</button>
      <button class="wan_btn wan_btn_primary wan_btn_sm" id="wa_movie_save">保存</button>
    </div>
  </div>`;
  document.body.appendChild(mask);
  mask.querySelectorAll(".wa_close").forEach(b => b.addEventListener("click", () => mask.remove()));
  mask.addEventListener("click", e => { if (e.target === mask) mask.remove(); });

  document.getElementById("wa_movie_save").addEventListener("click", async () => {
    const f = document.getElementById("wa_movie_form");
    const fd = Object.fromEntries(new FormData(f).entries());
    if (!fd.title.trim()) { document.getElementById("wa_movie_form_msg").textContent = "片名不能为空"; return; }
    const body = {
      ...fd,
      year: Number(fd.year) || 2026, duration: Number(fd.duration) || 0,
      rating: Number(fd.rating) || 0, rating_count: Number(fd.rating_count) || 0,
      wish_count: Number(fd.wish_count) || 0, is_hot: Number(fd.is_hot),
      actors: fd.actors_text.split(/[\/,，、]/).map(s => s.trim()).filter(Boolean),
      genre: fd.genre_text.split(/[\/,，、]/).map(s => s.trim()).filter(Boolean)
    };
    delete body.actors_text; delete body.genre_text;
    const wan_res = is_edit
      ? await wan_admin_request(`/admin/movies/${m.id}`, { method: "PUT", body })
      : await wan_admin_request("/admin/movies", { method: "POST", body });
    if (wan_res.code !== 0) { document.getElementById("wa_movie_form_msg").textContent = wan_res.message; return; }
    mask.remove();
    wan_admin_toast(is_edit ? "修改已保存" : "新增成功");
    wa_load_movies();
  });
}

/* ---------- 编辑 / 删除事件 ---------- */
document.getElementById("wa_movie_rows").addEventListener("click", async e => {
  const edit_btn = e.target.closest(".wa_edit");
  if (edit_btn) {
    const wan_res = await wan_admin_request(`/admin/movies?kw=&page=1&pageSize=1000`);
    const m = wan_res.data.list.find(x => x.id === Number(edit_btn.dataset.id));
    if (m) wa_movie_modal(m);
    return;
  }
  const del_btn = e.target.closest(".wa_del");
  if (del_btn) {
    const ok = await wan_admin_confirm(`确定删除电影《${del_btn.dataset.title}》吗？<br>其下关联评论也会一并删除，操作不可恢复。`);
    if (!ok) return;
    const wan_res = await wan_admin_request(`/admin/movies/${del_btn.dataset.id}`, { method: "DELETE" });
    if (wan_res.code !== 0) { wan_admin_toast(wan_res.message, "error"); return; }
    wan_admin_toast("已删除");
    wa_load_movies();
  }
});
document.getElementById("wa_movie_add").addEventListener("click", () => wa_movie_modal(null));

/* ---------- 搜索（防抖） ---------- */
document.getElementById("wa_movie_kw").addEventListener("input", wan_debounce(e => {
  WAN_MOVIE_PAGE.kw = e.target.value.trim();
  WAN_MOVIE_PAGE.page = 1;
  wa_load_movies();
}, 300));

/* ---------- 启动 ---------- */
if (wan_admin_guard()) {
  wan_admin_layout("movies");
  wa_load_movies();
}
