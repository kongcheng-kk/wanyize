/* ============================================================================
 * 文件名：wanAdmin.js（后台公共脚本 + 通用实体增删改查）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 说明：后台页面加载时校验 token 与管理员角色，未登录自动跳转登录页；
 *       实体页通过 window.WAN_ENTITY 配置驱动列表、搜索、分页、弹窗表单
 * ==========================================================================*/
(function () {
  'use strict';

  /* ------------------------------ 鉴权拦截 ------------------------------ */
  async function wanAdminGuard() {
    if (!wan.isLogin()) {
      window.location.href = 'login.html';
      return false;
    }
    try {
      const data = await wan.request('api/auth/me', { silent: true });
      if (data.user.wan_role !== 'admin') {
        wan.toast('无管理员权限，正在跳转', 'error');
        setTimeout(() => { window.location.href = '../index.html'; }, 900);
        return false;
      }
      wan.saveLogin(wan.getToken(), data.user);
      const nameEl = document.getElementById('wanAdminName');
      if (nameEl) nameEl.textContent = `${data.user.wan_realname || data.user.wan_username}（管理员）`;
      return true;
    } catch (e) {
      window.location.href = 'login.html';
      return false;
    }
  }

  /* ------------------------------ 退出登录 ------------------------------ */
  function wanInitTopbar() {
    const btn = document.getElementById('wanAdminLogout');
    if (!btn) return;
    btn.addEventListener('click', () => {
      wan.clearLogin();
      wan.toast('已退出登录', 'success');
      setTimeout(() => { window.location.href = 'login.html'; }, 500);
    });
    const front = document.getElementById('wanAdminFront');
    if (front) front.addEventListener('click', () => { window.location.href = '../index.html'; });
  }

  /* ------------------------------ 通用实体页 ------------------------------ */
  function wanEntityPage(cfg) {
    const state = { page: 1, size: 8, kw: '', editing: null };
    const tbody = document.getElementById('wanTbody');
    const pagerEl = document.getElementById('wanPager');
    const kwInput = document.getElementById('wanKw');
    const countEl = document.getElementById('wanCount');
    const modalMask = document.getElementById('wanModal');
    const formEl = document.getElementById('wanEntityForm');

    /* 渲染一行 */
    function renderRow(row) {
      const tds = cfg.columns.map((c) => {
        const val = c.render ? c.render(row) : wan.escape(row[c.key]);
        return `<td class="${c.wrap ? 'wan-td-wrap' : ''}">${val}</td>`;
      }).join('');
      return `<tr>
        ${tds}
        <td>
          <div class="wan-table-actions">
            <button class="wan-link-btn" data-act="edit" data-id="${row.wan_id}" type="button">编辑</button>
            <button class="wan-link-btn wan-link-danger" data-act="del" data-id="${row.wan_id}" type="button">删除</button>
          </div>
        </td>
      </tr>`;
    }

    /* 加载列表 */
    async function load() {
      wan.showLoading(tbody, '加载中…');
      const params = new URLSearchParams({ page: state.page, size: state.size });
      if (state.kw) params.set('kw', state.kw);
      if (cfg.extraQuery) {
        Object.keys(cfg.extraQuery).forEach((k) => params.set(k, cfg.extraQuery[k]));
      }
      try {
        const data = await wan.request(`api/admin/${cfg.entity}?${params.toString()}`);
        countEl.textContent = `共 ${data.total} 条记录`;
        if (!data.list.length) {
          tbody.innerHTML = `<tr><td colspan="${cfg.columns.length + 1}"><div class="wan-empty" style="padding:40px;"><i class="ri-inbox-line"></i><p>暂无数据</p></div></td></tr>`;
        } else {
          tbody.innerHTML = data.list.map(renderRow).join('');
        }
        wan.pager(pagerEl, data.page, data.totalPages, (p) => {
          state.page = p;
          load();
        });
        bindRowActions();
      } catch (e) {
        tbody.innerHTML = `<tr><td colspan="${cfg.columns.length + 1}"><div class="wan-empty" style="padding:40px;"><i class="ri-error-warning-line"></i><p>${wan.escape(e.message)}</p></div></td></tr>`;
      }
    }

    /* 行内操作 */
    function bindRowActions() {
      tbody.querySelectorAll('button[data-act]').forEach((b) => {
        b.addEventListener('click', async () => {
          const id = Number(b.dataset.id);
          if (b.dataset.act === 'edit') {
            openModal(id);
          } else {
            if (!window.confirm('确定要删除这条记录吗？删除后不可恢复。')) return;
            try {
              await wan.request(`api/admin/${cfg.entity}/${id}`, { method: 'DELETE' });
              wan.toast('删除成功', 'success');
              load();
            } catch (e) {
              wan.toast(e.message, 'error');
            }
          }
        });
      });
    }

    /* 生成表单 HTML */
    function buildForm(row) {
      formEl.innerHTML = cfg.fields.map((f) => {
        if (f.onlyAdd && row) return '';
        const val = row ? (row[f.name] === null || row[f.name] === undefined ? '' : row[f.name]) : (f.default || '');
        const req = f.required ? ' <i>*</i>' : '';
        let control = '';
        if (f.type === 'select') {
          const opts = (f.options || []).map((o) => {
            const ov = o.value === undefined ? o : o.value;
            const ol = o.label === undefined ? o : o.label;
            return `<option value="${wan.escape(ov)}" ${String(ov) === String(val) ? 'selected' : ''}>${wan.escape(ol)}</option>`;
          }).join('');
          control = `<select class="wan-select" name="${f.name}" id="wan_f_${f.name}">${opts}</select>`;
        } else if (f.type === 'textarea') {
          control = `<textarea class="wan-textarea" name="${f.name}" id="wan_f_${f.name}" placeholder="${wan.escape(f.placeholder || '')}">${wan.escape(val)}</textarea>`;
        } else {
          control = `<input class="wan-input" type="${f.type || 'text'}" name="${f.name}" id="wan_f_${f.name}" value="${wan.escape(val)}" placeholder="${wan.escape(f.placeholder || '')}">`;
        }
        return `<div class="wan-form-item">
          <label for="wan_f_${f.name}">${wan.escape(f.label)}${req}</label>
          ${control}
          <div class="wan-form-error"></div>
        </div>`;
      }).join('');
    }

    /* 打开弹窗 */
    async function openModal(id) {
      state.editing = id || null;
      document.getElementById('wanModalTitle').textContent = id ? `编辑${cfg.title}` : `新增${cfg.title}`;
      let row = null;
      if (id) {
        try {
          const data = await wan.request(`api/admin/${cfg.entity}/${id}`);
          row = data.row;
        } catch (e) {
          wan.toast(e.message, 'error');
          return;
        }
      }
      if (cfg.beforeForm) await cfg.beforeForm(row);
      buildForm(row);
      modalMask.classList.add('wan-show');
    }

    function closeModal() {
      modalMask.classList.remove('wan-show');
    }

    /* 提交表单 */
    formEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = {};
      let ok = true;
      cfg.fields.forEach((f) => {
        const el = document.getElementById(`wan_f_${f.name}`);
        if (!el) return;
        const v = el.value.trim();
        if (f.required && !v) {
          wan.setError(el, `请填写${f.label}`);
          ok = false;
        } else {
          wan.setError(el, '');
        }
        body[f.name] = f.type === 'number' ? (v === '' ? 0 : Number(v)) : v;
      });
      if (!ok) return;

      try {
        if (state.editing) {
          await wan.request(`api/admin/${cfg.entity}/${state.editing}`, { method: 'PUT', body });
          wan.toast('修改成功', 'success');
        } else {
          await wan.request(`api/admin/${cfg.entity}`, { method: 'POST', body });
          wan.toast('新增成功', 'success');
        }
        closeModal();
        load();
      } catch (err) {
        wan.toast(err.message, 'error');
      }
    });

    /* 事件绑定 */
    document.getElementById('wanAddBtn').addEventListener('click', () => openModal(null));
    document.getElementById('wanModalClose').addEventListener('click', closeModal);
    document.getElementById('wanModalCancel').addEventListener('click', closeModal);
    modalMask.addEventListener('click', (e) => {
      if (e.target === modalMask) closeModal();
    });
    document.getElementById('wanSearchBtn').addEventListener('click', () => {
      state.kw = kwInput.value.trim();
      state.page = 1;
      load();
    });
    kwInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        state.kw = kwInput.value.trim();
        state.page = 1;
        load();
      }
    });
    document.getElementById('wanResetBtn').addEventListener('click', () => {
      kwInput.value = '';
      state.kw = '';
      state.page = 1;
      load();
    });

    load();
  }

  window.wanAdmin = {
    guard: wanAdminGuard,
    initTopbar: wanInitTopbar,
    entityPage: wanEntityPage
  };

  document.addEventListener('DOMContentLoaded', async () => {
    const ok = await wanAdminGuard();
    if (!ok) return;
    wanInitTopbar();
    if (typeof window.wanOnAdminReady === 'function') window.wanOnAdminReady();
  });
})();
