/* ============================================================================
 * 文件名：wanProfile.js（个人中心脚本）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 效果：侧边栏面板切换、我的包裹 tab 切换、收藏取消、资料与密码修改（表单校验）
 * ==========================================================================*/
(function () {
  'use strict';

  const wanState = { page: 1, size: 6, status: '' };

  /* ------------------------------ 面板切换 ------------------------------ */
  function wanInitSideNav() {
    const nav = document.getElementById('wanSideNav');
    nav.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        nav.querySelectorAll('button').forEach((b) => b.classList.remove('wan-active'));
        btn.classList.add('wan-active');
        document.querySelectorAll('.wan-panel').forEach((p) => p.classList.remove('wan-active'));
        document.getElementById(btn.dataset.panel).classList.add('wan-active');
        if (btn.dataset.panel === 'wanPanelFavs') wanLoadFavs();
      });
    });
  }

  /* ------------------------------ 用户信息 ------------------------------ */
  async function wanLoadUser() {
    try {
      const data = await wan.request('api/auth/me');
      const u = data.user;
      const name = u.wan_realname || u.wan_username;
      document.getElementById('wanSideAvatar').textContent = name.slice(0, 1);
      document.getElementById('wanSideName').textContent = name;
      document.getElementById('wanSideUser').textContent = `${u.wan_username}${u.wan_role === 'admin' ? ' · 管理员' : ''}`;
      document.getElementById('wanInfoUsername').value = u.wan_username;
      document.getElementById('wanInfoRealname').value = u.wan_realname || '';
      document.getElementById('wanInfoPhone').value = u.wan_phone || '';
      document.getElementById('wanInfoEmail').value = u.wan_email || '';
      document.getElementById('wanInfoAddress').value = u.wan_address || '';
    } catch (e) {
      location.href = `login.html?redirect=${encodeURIComponent(location.pathname)}`;
    }
  }

  /* ------------------------------ 我的包裹 ------------------------------ */
  function wanRow(p) {
    return `
      <div style="display:flex;align-items:center;gap:16px;padding:14px 0;border-bottom:1px solid var(--wan-line);">
        <img src="images/${wan.escape(p.wan_cover || 'parcel1.jpg')}" alt="包裹" style="width:72px;height:56px;object-fit:cover;border-radius:8px;flex-shrink:0;">
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            ${wan.companyHtml(p.wan_company_code, p.wan_company_name)}
            <span>${wan.escape(p.wan_tracking_no)}</span>
          </div>
          <div style="font-size:13px;color:var(--wan-text-sub);margin-top:4px;">
            货架 ${wan.escape(p.wan_cabinet)} · 取件码 ${wan.escape(p.wan_pickup_code || '暂无')} · 入库 ${wan.formatTime(p.wan_in_time)}
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          ${wan.statusHtml(p.wan_status)}
          <a class="wan-btn wan-btn-ghost wan-btn-sm" href="detail.html?id=${p.wan_id}">详情</a>
        </div>
      </div>`;
  }

  async function wanLoadMine() {
    const box = document.getElementById('wanMineList');
    const pager = document.getElementById('wanMinePager');
    wan.showLoading(box);
    const params = new URLSearchParams({ page: wanState.page, size: wanState.size });
    if (wanState.status) params.set('status', wanState.status);
    try {
      const data = await wan.request(`api/parcels/mine?${params.toString()}`);
      document.getElementById('wanMineCount').textContent = `共 ${data.total} 件`;
      if (!data.list.length) {
        wan.showEmpty(box, '还没有包裹，去寄一件吧', 'ri-box-3-line');
        pager.innerHTML = '';
        return;
      }
      box.innerHTML = data.list.map(wanRow).join('');
      wan.pager(pager, data.page, data.totalPages, (p) => {
        wanState.page = p;
        wanLoadMine();
      });
    } catch (e) {
      wan.showEmpty(box, e.message);
    }
  }

  async function wanLoadStats() {
    const box = document.getElementById('wanProfileStats');
    try {
      const [all, pending, picked] = await Promise.all([
        wan.request('api/parcels/mine?page=1&size=1'),
        wan.request('api/parcels/mine?page=1&size=1&status=pending'),
        wan.request('api/parcels/mine?page=1&size=1&status=picked')
      ]);
      const fav = await wan.request('api/favorites');
      box.innerHTML = [
        ['全部包裹', all.total],
        ['待取件', pending.total],
        ['已取件', picked.total],
        ['我的收藏', fav.total]
      ].map(([label, n]) => `<div class="wan-stat-card"><span>${label}</span><b>${n}</b></div>`).join('');
    } catch (e) {
      box.innerHTML = '';
    }
  }

  function wanInitMineTabs() {
    const tabs = document.getElementById('wanMineTabs');
    tabs.querySelectorAll('.wan-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        tabs.querySelectorAll('.wan-tab').forEach((b) => b.classList.remove('wan-active'));
        btn.classList.add('wan-active');
        wanState.status = btn.dataset.status;
        wanState.page = 1;
        wanLoadMine();
      });
    });
  }

  /* ------------------------------ 我的收藏 ------------------------------ */
  async function wanLoadFavs() {
    const box = document.getElementById('wanFavList');
    wan.showLoading(box);
    try {
      const data = await wan.request('api/favorites');
      document.getElementById('wanFavCount').textContent = `共 ${data.total} 件`;
      if (!data.list.length) {
        wan.showEmpty(box, '还没有收藏任何包裹', 'ri-star-line');
        return;
      }
      box.innerHTML = data.list.map((f) => `
        <div style="display:flex;align-items:center;gap:16px;padding:14px 0;border-bottom:1px solid var(--wan-line);">
          <img src="images/${wan.escape(f.wan_cover || 'parcel1.jpg')}" alt="包裹" style="width:72px;height:56px;object-fit:cover;border-radius:8px;flex-shrink:0;">
          <div style="flex:1;min-width:0;">
            <div style="font-weight:600;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              ${wan.companyHtml(f.wan_company_code, f.wan_company_name)}
              <span>${wan.escape(f.wan_tracking_no)}</span>
            </div>
            <div style="font-size:13px;color:var(--wan-text-sub);margin-top:4px;">
              收件人 ${wan.escape(f.wan_receiver_name)} · 货架 ${wan.escape(f.wan_cabinet)} · 收藏于 ${wan.formatTime(f.wan_fav_time)}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            ${wan.statusHtml(f.wan_status)}
            <a class="wan-btn wan-btn-ghost wan-btn-sm" href="detail.html?id=${f.wan_id}">详情</a>
            <button class="wan-btn wan-btn-danger wan-btn-sm wan-fav-del" data-id="${f.wan_id}" type="button">取消收藏</button>
          </div>
        </div>`).join('');

      box.querySelectorAll('.wan-fav-del').forEach((b) => {
        b.addEventListener('click', async () => {
          try {
            await wan.request(`api/favorites/${b.dataset.id}`, { method: 'DELETE' });
            wan.toast('已取消收藏', 'success');
            wanLoadFavs();
            wanLoadStats();
          } catch (e) {
            wan.toast(e.message, 'error');
          }
        });
      });
    } catch (e) {
      wan.showEmpty(box, e.message);
    }
  }

  /* ------------------------------ 资料修改 ------------------------------ */
  function wanInitInfoForm() {
    const form = document.getElementById('wanInfoForm');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const phone = document.getElementById('wanInfoPhone');
      const email = document.getElementById('wanInfoEmail');
      if (phone.value && !/^1[3-9]\d{9}$/.test(phone.value.trim())) {
        wan.setError(phone, '请输入正确的 11 位手机号');
        return;
      }
      wan.setError(phone, '');
      if (email.value && !/^[\w.\-]+@[\w\-]+(\.[\w\-]+)+$/.test(email.value.trim())) {
        wan.setError(email, '邮箱格式不正确');
        return;
      }
      wan.setError(email, '');
      try {
        await wan.request('api/auth/profile', {
          method: 'PUT',
          body: {
            realname: document.getElementById('wanInfoRealname').value.trim(),
            phone: phone.value.trim(),
            email: email.value.trim(),
            address: document.getElementById('wanInfoAddress').value.trim()
          }
        });
        wan.toast('资料已保存', 'success');
        wanLoadUser();
      } catch (err) {
        wan.toast(err.message, 'error');
      }
    });
  }

  /* ------------------------------ 密码修改 ------------------------------ */
  function wanInitPwdForm() {
    const form = document.getElementById('wanPwdForm');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const oldPwd = document.getElementById('wanOldPwd');
      const newPwd = document.getElementById('wanNewPwd');
      const newPwd2 = document.getElementById('wanNewPwd2');
      if (!oldPwd.value) { wan.setError(oldPwd, '请输入原密码'); return; }
      wan.setError(oldPwd, '');
      if (newPwd.value.length < 6) { wan.setError(newPwd, '新密码不少于 6 位'); return; }
      wan.setError(newPwd, '');
      if (newPwd2.value !== newPwd.value) { wan.setError(newPwd2, '两次输入的密码不一致'); return; }
      wan.setError(newPwd2, '');

      try {
        await wan.request('api/auth/password', {
          method: 'PUT',
          body: { oldPassword: oldPwd.value, newPassword: newPwd.value }
        });
        wan.toast('密码修改成功', 'success');
        form.reset();
      } catch (err) {
        wan.toast(err.message, 'error');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!wan.isLogin()) {
      location.href = `login.html?redirect=${encodeURIComponent(location.pathname)}`;
      return;
    }
    wanInitSideNav();
    wanInitMineTabs();
    wanInitInfoForm();
    wanInitPwdForm();
    wanLoadUser();
    wanLoadStats();
    wanLoadMine();
  });
})();
