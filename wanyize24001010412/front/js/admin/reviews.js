/* 万逸泽的电影 —— 评论实体管理：列表 / 搜索 / 分页 / 新增 / 编辑 / 删除 */
"use strict";

const WAN_REVIEW_PAGE = { kw: "", page: 1, pageSize: 8 };
let WAN_ALL_MOVIES = [];      // 新增评论时的电影下拉数据

async function wa_load_reviews() {
  const wan_res = await wan_admin_request(
    `/admin/reviews?kw=${encodeURIComponent(WAN_REVIEW_PAGE.kw)}&page=${WAN_REVIEW_PAGE.page}&pageSize=${WAN_REVIEW_PAGE.pageSize}`);
  const wan_body = document.getElementById("wa_review_rows");
  if (wan_res.code !== 0) { wan_body.innerHTML = `<tr><td colspan="8" class="wa_empty">${wan_escape(wan_res.message)}</td></tr>`; return; }
  const { list, total, page, pageSize } = wan_res.data;
  if (!list.length) { wan_body.innerHTML = `<tr><td colspan="8" class="wa_empty">没有匹配的评论</td></tr>`; }
  else {
    wan_body.innerHTML = list.map(r => `
      <tr class="wa_rise">
        <td><b>${wan_escape(r.username)}</b></td>
        <td>${wan_escape(r.movie_title || "--")}</td>
        <td class="wa_score">${Number(r.rating).toFixed(1)}</td>
        <td style="color:#6b7570">${wan_escape(r.title) || "--"}</td>
        <td style="max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#6b7570">${wan_escape(r.content)}</td>
        <td style="color:#6b7570">${r.likes}</td>
        <td style="color:#9aa5a0;font-size:12.5px">${wan_escape(r.created_at)}</td>
        <td><div class="wa_op">
          <button class="wa_edit" data-id="${r.id}" title="编辑">${wan_admin_icon("wan-i-edit")}</button>
          <button class="wa_del wan_del" data-id="${r.id}" data-title="${wan_escape(r.movie_title)}" title="删除">${wan_admin_icon("wan-i-trash")}</button>
        </div></td>
      </tr>`).join("");
  }
  wan_admin_pager(document.getElementById("wa_review_pager"), total, pageSize, page, p => { WAN_REVIEW_PAGE.page = p; wa_load_reviews(); });
}

function wa_review_modal(review) {
  const is_edit = !!review;
  const r = review || { movie_id: (WAN_ALL_MOVIES[0] || {}).id, username: "admin", rating: 8, title: "", content: "", likes: 0 };
  const mask = document.createElement("div");
  mask.className = "wan_modal_mask";
  mask.innerHTML = `
  <div class="wan_modal">
    <div class="wan_modal_head"><h3>${is_edit ? "编辑评论" : "新增评论"}</h3>
      <button class="wan_modal_close wa_close">${wan_admin_icon("wan-i-close")}</button></div>
    <div class="wan_modal_body">
      <form class="wa_form" id="wa_review_form">
        <div><label>电影 *</label><select name="movie_id" ${is_edit ? "disabled" : ""}>
          ${WAN_ALL_MOVIES.map(m => `<option value="${m.id}" ${m.id === Number(r.movie_id) ? "selected" : ""}>${wan_escape(m.title)}</option>`).join("")}
        </select></div>
        <div><label>用户名 *</label><input name="username" value="${wan_escape(r.username)}" maxlength="16"></div>
        <div><label>评分（0-10）</label><input name="rating" type="number" step="0.5" value="${r.rating}" min="0" max="10"></div>
        <div><label>有用数</label><input name="likes" type="number" value="${r.likes}" min="0"></div>
        <div class="wa_full"><label>标题</label><input name="title" value="${wan_escape(r.title)}" maxlength="40"></div>
        <div class="wa_full"><label>内容 *</label><textarea name="content" maxlength="600">${wan_escape(r.content)}</textarea></div>
        <div class="wa_form_msg" id="wa_review_form_msg"></div>
      </form>
    </div>
    <div class="wan_modal_foot">
      <button class="wan_btn wan_btn_ghost wan_btn_sm wa_close">取消</button>
      <button class="wan_btn wan_btn_primary wan_btn_sm" id="wa_review_save">保存</button>
    </div>
  </div>`;
  document.body.appendChild(mask);
  mask.querySelectorAll(".wa_close").forEach(b => b.addEventListener("click", () => mask.remove()));
  mask.addEventListener("click", e => { if (e.target === mask) mask.remove(); });

  document.getElementById("wa_review_save").addEventListener("click", async () => {
    const fd = Object.fromEntries(new FormData(document.getElementById("wa_review_form")).entries());
    if (!fd.username.trim()) { document.getElementById("wa_review_form_msg").textContent = "用户名不能为空"; return; }
    if (!fd.content.trim()) { document.getElementById("wa_review_form_msg").textContent = "评论内容不能为空"; return; }
    const body = {
      username: fd.username.trim(),
      rating: Number(fd.rating) || 0,
      title: fd.title.trim(),
      content: fd.content.trim(),
      likes: Number(fd.likes) || 0
    };
    let wan_res;
    if (is_edit) {
      wan_res = await wan_admin_request(`/admin/reviews/${r.id}`, { method: "PUT", body });
    } else {
      body.movie_id = Number(fd.movie_id);
      wan_res = await wan_admin_request("/admin/reviews", { method: "POST", body });
    }
    if (wan_res.code !== 0) { document.getElementById("wa_review_form_msg").textContent = wan_res.message; return; }
    mask.remove();
    wan_admin_toast(is_edit ? "修改已保存" : "新增成功");
    wa_load_reviews();
  });
}

document.getElementById("wa_review_rows").addEventListener("click", async e => {
  const edit_btn = e.target.closest(".wa_edit");
  if (edit_btn) {
    const wan_res = await wan_admin_request(
      `/admin/reviews?kw=&page=1&pageSize=1000`);
    const r = wan_res.data.list.find(x => x.id === Number(edit_btn.dataset.id));
    if (r) wa_review_modal(r);
    return;
  }
  const del_btn = e.target.closest(".wa_del");
  if (del_btn) {
    const ok = await wan_admin_confirm(`确定删除这条关于《${del_btn.dataset.title}》的评论吗？操作不可恢复。`);
    if (!ok) return;
    const wan_res = await wan_admin_request(`/admin/reviews/${del_btn.dataset.id}`, { method: "DELETE" });
    if (wan_res.code !== 0) { wan_admin_toast(wan_res.message, "error"); return; }
    wan_admin_toast("已删除");
    wa_load_reviews();
  }
});
document.getElementById("wa_review_add").addEventListener("click", () => wa_review_modal(null));

document.getElementById("wa_review_kw").addEventListener("input", wan_debounce(e => {
  WAN_REVIEW_PAGE.kw = e.target.value.trim();
  WAN_REVIEW_PAGE.page = 1;
  wa_load_reviews();
}, 300));

if (wan_admin_guard()) {
  wan_admin_layout("reviews");
  /* 载入电影下拉数据 */
  (async () => {
    const wan_res = await wan_admin_request("/admin/movies?kw=&page=1&pageSize=1000");
    if (wan_res.code === 0) WAN_ALL_MOVIES = wan_res.data.list;
  })();
  wa_load_reviews();
}
