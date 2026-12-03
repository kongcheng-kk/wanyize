/* 万逸泽的电影 —— 影人实体管理：列表 / 搜索 / 分页 / 新增 / 编辑 / 删除 */
"use strict";

const WAN_CELEB_PAGE = { kw: "", page: 1, pageSize: 8 };
const wan_json_parse = s => { try { return JSON.parse(s || "[]"); } catch (e) { return []; } };

async function wa_load_celebs() {
  const wan_res = await wan_admin_request(
    `/admin/celebrities?kw=${encodeURIComponent(WAN_CELEB_PAGE.kw)}&page=${WAN_CELEB_PAGE.page}&pageSize=${WAN_CELEB_PAGE.pageSize}`);
  const wan_body = document.getElementById("wa_celeb_rows");
  if (wan_res.code !== 0) { wan_body.innerHTML = `<tr><td colspan="7" class="wa_empty">${wan_escape(wan_res.message)}</td></tr>`; return; }
  const { list, total, page, pageSize } = wan_res.data;
  if (!list.length) { wan_body.innerHTML = `<tr><td colspan="7" class="wa_empty">没有匹配的影人</td></tr>`; }
  else {
    wan_body.innerHTML = list.map(c => {
      const works = wan_json_parse(c.works);
      return `
      <tr class="wa_rise">
        <td><img class="wa_img_round" src="${wan_escape(c.photo)}" alt="" onerror="this.style.visibility='hidden'"></td>
        <td><b>${wan_escape(c.name)}</b></td>
        <td style="color:#6b7570">${wan_escape(c.english_name)}</td>
        <td>${wan_escape(c.profession)}</td>
        <td style="color:#6b7570">${wan_escape(c.birthplace)}</td>
        <td>${works.map(w => `<span class="wa_badge">${wan_escape(w.title)}</span>`).join(" ") || '<span class="wa_badge wa_badge_off">暂无</span>'}</td>
        <td><div class="wa_op">
          <button class="wa_edit" data-id="${c.id}" title="编辑">${wan_admin_icon("wan-i-edit")}</button>
          <button class="wa_del wan_del" data-id="${c.id}" data-title="${wan_escape(c.name)}" title="删除">${wan_admin_icon("wan-i-trash")}</button>
        </div></td>
      </tr>`;
    }).join("");
  }
  wan_admin_pager(document.getElementById("wa_celeb_pager"), total, pageSize, page, p => { WAN_CELEB_PAGE.page = p; wa_load_celebs(); });
}

function wa_celeb_modal(celeb) {
  const is_edit = !!celeb;
  const c = celeb || { name: "", english_name: "", profession: "导演", gender: "男", birthplace: "", birthday: "", works: [], bio: "", photo: "/assets/images/avatars/1.svg" };
  const mask = document.createElement("div");
  mask.className = "wan_modal_mask";
  mask.innerHTML = `
  <div class="wan_modal">
    <div class="wan_modal_head"><h3>${is_edit ? "编辑影人" : "新增影人"}</h3>
      <button class="wan_modal_close wa_close">${wan_admin_icon("wan-i-close")}</button></div>
    <div class="wan_modal_body">
      <form class="wa_form" id="wa_celeb_form">
        <div><label>姓名 *</label><input name="name" value="${wan_escape(c.name)}" maxlength="20"></div>
        <div><label>外文名</label><input name="english_name" value="${wan_escape(c.english_name)}" maxlength="40"></div>
        <div><label>职业</label><input name="profession" value="${wan_escape(c.profession)}" placeholder="导演 / 演员 / 编剧"></div>
        <div><label>性别</label><select name="gender">
          <option value="男" ${c.gender === "男" ? "selected" : ""}>男</option>
          <option value="女" ${c.gender === "女" ? "selected" : ""}>女</option>
        </select></div>
        <div><label>出生日期</label><input name="birthday" value="${wan_escape(c.birthday)}" placeholder="1952-08-12"></div>
        <div><label>出生地</label><input name="birthplace" value="${wan_escape(c.birthplace)}" placeholder="北京, 中国"></div>
        <div><label>照片路径</label><input name="photo" value="${wan_escape(c.photo)}" placeholder="/assets/images/avatars/1.svg"></div>
        <div><label>代表作品（片名用 / 分隔，需已收录）</label><input name="works_text" value="${wan_escape(c.works.map(w => w.title).join(" / "))}"></div>
        <div class="wa_full"><label>简介</label><textarea name="bio" maxlength="300">${wan_escape(c.bio)}</textarea></div>
        <div class="wa_form_msg" id="wa_celeb_form_msg"></div>
      </form>
    </div>
    <div class="wan_modal_foot">
      <button class="wan_btn wan_btn_ghost wan_btn_sm wa_close">取消</button>
      <button class="wan_btn wan_btn_primary wan_btn_sm" id="wa_celeb_save">保存</button>
    </div>
  </div>`;
  document.body.appendChild(mask);
  mask.querySelectorAll(".wa_close").forEach(b => b.addEventListener("click", () => mask.remove()));
  mask.addEventListener("click", e => { if (e.target === mask) mask.remove(); });

  document.getElementById("wa_celeb_save").addEventListener("click", async () => {
    const fd = Object.fromEntries(new FormData(document.getElementById("wa_celeb_form")).entries());
    if (!fd.name.trim()) { document.getElementById("wa_celeb_form_msg").textContent = "姓名不能为空"; return; }
    /* 代表作品：按片名查库转成 [{id,title}] */
    const wan_titles = fd.works_text.split(/[\/,，、]/).map(s => s.trim()).filter(Boolean);
    const wan_movies_res = await wan_admin_request("/admin/movies?kw=&page=1&pageSize=1000");
    const wan_movies = wan_movies_res.code === 0 ? wan_movies_res.data.list : [];
    const works = wan_titles.map(t => {
      const hit = wan_movies.find(m => m.title.includes(t) || t.includes(m.title));
      return hit ? { id: hit.id, title: hit.title } : null;
    }).filter(Boolean);
    const body = { ...fd, works };
    delete body.works_text;
    const wan_res = is_edit
      ? await wan_admin_request(`/admin/celebrities/${c.id}`, { method: "PUT", body })
      : await wan_admin_request("/admin/celebrities", { method: "POST", body });
    if (wan_res.code !== 0) { document.getElementById("wa_celeb_form_msg").textContent = wan_res.message; return; }
    mask.remove();
    wan_admin_toast(is_edit ? "修改已保存" : "新增成功");
    wa_load_celebs();
  });
}

document.getElementById("wa_celeb_rows").addEventListener("click", async e => {
  const edit_btn = e.target.closest(".wa_edit");
  if (edit_btn) {
    const wan_res = await wan_admin_request(`/admin/celebrities?kw=&page=1&pageSize=1000`);
    const c = wan_res.data.list.find(x => x.id === Number(edit_btn.dataset.id));
    if (c) wa_celeb_modal({ ...c, works: wan_json_parse(c.works) });
    return;
  }
  const del_btn = e.target.closest(".wa_del");
  if (del_btn) {
    const ok = await wan_admin_confirm(`确定删除影人「${del_btn.dataset.title}」的资料吗？操作不可恢复。`);
    if (!ok) return;
    const wan_res = await wan_admin_request(`/admin/celebrities/${del_btn.dataset.id}`, { method: "DELETE" });
    if (wan_res.code !== 0) { wan_admin_toast(wan_res.message, "error"); return; }
    wan_admin_toast("已删除");
    wa_load_celebs();
  }
});
document.getElementById("wa_celeb_add").addEventListener("click", () => wa_celeb_modal(null));

document.getElementById("wa_celeb_kw").addEventListener("input", wan_debounce(e => {
  WAN_CELEB_PAGE.kw = e.target.value.trim();
  WAN_CELEB_PAGE.page = 1;
  wa_load_celebs();
}, 300));

if (wan_admin_guard()) {
  wan_admin_layout("celebrities");
  wa_load_celebs();
}
