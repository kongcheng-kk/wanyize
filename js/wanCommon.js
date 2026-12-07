/* ============================================================================
 * 文件名：wanCommon.js（公共脚本，所有页面引用）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 说明：封装统一请求、登录态、提示、分页、页头页脚交互等公共能力
 * ==========================================================================*/
(function () {
  'use strict';

  /* --------------------------- 基础配置 --------------------------- */
  const wanScriptSrc = (document.currentScript && document.currentScript.src) || '';
  const WAN_BASE = wanScriptSrc.replace(/js\/wanCommon\.js.*$/, '') || './';
  const WAN_TOKEN_KEY = 'wan_station_token';
  const WAN_USER_KEY = 'wan_station_user';
  const WAN_HISTORY_KEY = 'wan_station_search_history';

  const wanStatusMap = {
    pending: { text: '待取件', icon: 'ri-time-line' },
    picked: { text: '已取件', icon: 'ri-checkbox-circle-line' },
    shipping: { text: '派送中', icon: 'ri-truck-line' },
    returning: { text: '退回中', icon: 'ri-arrow-go-back-line' }
  };

  /* ----------------------------- 工具 ----------------------------- */
  function wanEscape(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function wanFormatTime(str) {
    if (!str) return '—';
    return String(str).replace('T', ' ').slice(0, 16);
  }

  function wanStatusHtml(status) {
    const s = wanStatusMap[status] || { text: status || '未知', icon: 'ri-question-line' };
    return `<span class="wan-status wan-status-${wanEscape(status)}"><i class="${s.icon}"></i>${s.text}</span>`;
  }

  function wanCompanyHtml(code, name) {
    return `<span class="wan-company-badge wan-cp-${wanEscape(code)}">${wanEscape(name || code)}</span>`;
  }

  function wanStars(rating) {
    const n = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    let html = '<span class="wan-stars">';
    for (let i = 1; i <= 5; i++) {
      html += i <= n ? '<i class="ri-star-fill"></i>' : '<i class="ri-star-line"></i>';
    }
    return html + '</span>';
  }

  function wanQuery(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  /* --------------------------- 提示组件 --------------------------- */
  function wanToast(message, type) {
    let wrap = document.querySelector('.wan-toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'wan-toast-wrap';
      document.body.appendChild(wrap);
    }
    const icons = { success: 'ri-checkbox-circle-fill', error: 'ri-error-warning-fill', info: 'ri-information-fill' };
    const t = type || 'info';
    const el = document.createElement('div');
    el.className = `wan-toast wan-toast-${t}`;
    el.innerHTML = `<i class="${icons[t] || icons.info}"></i><span>${wanEscape(message)}</span>`;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity .3s, transform .3s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(-10px)';
      setTimeout(() => el.remove(), 320);
    }, 2400);
  }

  /* --------------------------- 登录态 --------------------------- */
  function wanGetToken() {
    return localStorage.getItem(WAN_TOKEN_KEY) || '';
  }

  function wanGetUser() {
    try {
      return JSON.parse(localStorage.getItem(WAN_USER_KEY) || 'null');
    } catch (e) {
      return null;
    }
  }

  function wanSaveLogin(token, user) {
    localStorage.setItem(WAN_TOKEN_KEY, token);
    localStorage.setItem(WAN_USER_KEY, JSON.stringify(user));
  }

  function wanClearLogin() {
    localStorage.removeItem(WAN_TOKEN_KEY);
    localStorage.removeItem(WAN_USER_KEY);
  }

  function wanIsLogin() {
    return Boolean(wanGetToken());
  }

  /* --------------------------- 统一请求 --------------------------- */
  /**
   * 统一请求封装：自动携带 token、统一解析 {code,message,data}
   * @param {string} path 以 /api 开头的接口路径
   * @param {object} options { method, body, needAuth, silent }
   */
  async function wanRequest(path, options) {
    const opt = options || {};
    const headers = { 'Content-Type': 'application/json' };
    const token = wanGetToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    let resp;
    try {
      resp = await fetch(WAN_BASE + path.replace(/^\//, ''), {
        method: opt.method || 'GET',
        headers,
        body: opt.body ? JSON.stringify(opt.body) : undefined
      });
    } catch (e) {
      throw new Error('网络异常，请确认后端服务已启动');
    }

    const json = await resp.json().catch(() => ({ code: resp.status, message: '响应解析失败', data: null }));

    if (json.code === 401) {
      wanClearLogin();
      wanRenderUser();
      if (!opt.silent) {
        wanToast('登录已过期，请重新登录', 'error');
        setTimeout(() => {
          window.location.href = WAN_BASE + 'login.html?redirect=' + encodeURIComponent(window.location.pathname + window.location.search);
        }, 900);
      }
      throw new Error(json.message || '未登录');
    }
    if (json.code !== 0) {
      throw new Error(json.message || '请求失败');
    }
    return json.data;
  }

  /* --------------------------- 页头用户区 --------------------------- */
  function wanRenderUser() {
    const box = document.getElementById('wanUserArea');
    if (!box) return;
    const user = wanGetUser();
    if (!user) {
      box.innerHTML = `
        <a class="wan-btn wan-btn-ghost" href="${WAN_BASE}login.html">登录</a>
        <a class="wan-btn wan-btn-primary" href="${WAN_BASE}register.html" style="height:36px;padding:0 18px;">注册</a>`;
      return;
    }
    const name = user.wan_realname || user.wan_username;
    const initial = String(name).slice(0, 1).toUpperCase();
    box.innerHTML = `
      <button class="wan-user-chip" id="wanUserChip" type="button">
        <span class="wan-avatar">${wanEscape(initial)}</span>
        <span>${wanEscape(name)}</span>
        <i class="ri-arrow-down-s-line"></i>
      </button>
      <div class="wan-user-menu" id="wanUserMenu">
        <small>${wanEscape(user.wan_username)}${user.wan_role === 'admin' ? ' · 管理员' : ''}</small>
        <a href="${WAN_BASE}profile.html"><i class="ri-user-line"></i>个人中心</a>
        <a href="${WAN_BASE}list.html?mine=1"><i class="ri-box-3-line"></i>我的包裹</a>
        <a href="${WAN_BASE}ai.html"><i class="ri-robot-2-line"></i>AI 客服</a>
        ${user.wan_role === 'admin' ? `<a href="${WAN_BASE}admin/index.html"><i class="ri-dashboard-line"></i>后台管理</a>` : ''}
        <hr>
        <button type="button" id="wanLogoutBtn"><i class="ri-logout-box-r-line"></i>退出登录</button>
      </div>`;

    const chip = document.getElementById('wanUserChip');
    const menu = document.getElementById('wanUserMenu');
    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.toggle('wan-show');
    });
    document.addEventListener('click', () => menu.classList.remove('wan-show'));
    document.getElementById('wanLogoutBtn').addEventListener('click', () => {
      wanClearLogin();
      wanToast('已退出登录', 'success');
      setTimeout(() => window.location.reload(), 500);
    });
  }

  /* --------------------------- 页头初始化 --------------------------- */
  function wanInitHeader() {
    wanRenderUser();

    // 当前栏目高亮
    const page = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.wan-nav a').forEach((a) => {
      const href = a.getAttribute('href') || '';
      if (href === page) a.classList.add('wan-nav-active');
    });

    // 顶部搜索：回车或点击跳转搜索结果页
    const kwInput = document.getElementById('wanHeaderKw');
    const kwBtn = document.getElementById('wanHeaderSearchBtn');
    const goSearch = () => {
      const kw = (kwInput.value || '').trim();
      if (!kw) {
        wanToast('请输入运单号、收件人或手机号', 'info');
        kwInput.focus();
        return;
      }
      wanPushHistory(kw);
      window.location.href = `${WAN_BASE}search.html?kw=${encodeURIComponent(kw)}`;
    };
    if (kwInput && kwBtn) {
      kwBtn.addEventListener('click', goSearch);
      kwInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') goSearch();
      });
    }

    // 滚动监听：导航吸顶阴影 + 返回顶部按钮
    const header = document.getElementById('wanHeader');
    let backtop = document.getElementById('wanBackTop');
    if (!backtop) {
      backtop = document.createElement('button');
      backtop.id = 'wanBackTop';
      backtop.className = 'wan-backtop';
      backtop.type = 'button';
      backtop.title = '返回顶部';
      backtop.innerHTML = '<i class="ri-arrow-up-line"></i>';
      document.body.appendChild(backtop);
      backtop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      if (header) header.classList.toggle('wan-header-fixed', y > 10);
      backtop.classList.toggle('wan-show', y > 320);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* --------------------------- 搜索历史（本地存储） --------------------------- */
  function wanGetHistory() {
    try {
      return JSON.parse(localStorage.getItem(WAN_HISTORY_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function wanPushHistory(kw) {
    if (!kw) return;
    const list = wanGetHistory().filter((x) => x !== kw);
    list.unshift(kw);
    localStorage.setItem(WAN_HISTORY_KEY, JSON.stringify(list.slice(0, 10)));
  }

  function wanClearHistory() {
    localStorage.removeItem(WAN_HISTORY_KEY);
  }

  /* --------------------------- 分页组件 --------------------------- */
  function wanPager(el, page, totalPages, onChange) {
    if (!el) return;
    if (totalPages <= 1) {
      el.innerHTML = `<span>共 1 页</span>`;
      return;
    }
    let html = `<button data-page="1" ${page <= 1 ? 'disabled' : ''}><i class="ri-arrow-left-s-line"></i></button>`;
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, start + 4);
    for (let i = start; i <= end; i++) {
      html += `<button data-page="${i}" class="${i === page ? 'wan-active' : ''}">${i}</button>`;
    }
    html += `<button data-page="${totalPages}" ${page >= totalPages ? 'disabled' : ''}><i class="ri-arrow-right-s-line"></i></button>`;
    html += `<span>第 ${page} / ${totalPages} 页</span>`;
    el.innerHTML = html;
    el.querySelectorAll('button[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = Number(btn.dataset.page);
        if (p >= 1 && p <= totalPages && p !== page) onChange(p);
      });
    });
  }

  /* --------------------------- 弹窗 --------------------------- */
  function wanOpenModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.add('wan-show');
  }

  function wanCloseModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.remove('wan-show');
  }

  /* --------------------------- 表单校验辅助 --------------------------- */
  function wanSetError(input, message) {
    const item = input.closest('.wan-form-item');
    if (!item) return;
    const err = item.querySelector('.wan-form-error');
    if (message) {
      item.classList.add('wan-has-error');
      if (err) err.textContent = message;
    } else {
      item.classList.remove('wan-has-error');
      if (err) err.textContent = '';
    }
  }

  function wanShowLoading(el, text) {
    if (el) el.innerHTML = `<div class="wan-loading"><span class="wan-spinner"></span>${wanEscape(text || '加载中…')}</div>`;
  }

  function wanShowEmpty(el, text, icon) {
    if (el) el.innerHTML = `<div class="wan-empty"><i class="${icon || 'ri-inbox-line'}"></i><p>${wanEscape(text || '暂无数据')}</p></div>`;
  }

  /* --------------------------- 暴露到全局 --------------------------- */
  window.wan = {
    BASE: WAN_BASE,
    escape: wanEscape,
    formatTime: wanFormatTime,
    statusHtml: wanStatusHtml,
    companyHtml: wanCompanyHtml,
    stars: wanStars,
    query: wanQuery,
    toast: wanToast,
    getToken: wanGetToken,
    getUser: wanGetUser,
    saveLogin: wanSaveLogin,
    clearLogin: wanClearLogin,
    isLogin: wanIsLogin,
    request: wanRequest,
    renderUser: wanRenderUser,
    initHeader: wanInitHeader,
    getHistory: wanGetHistory,
    pushHistory: wanPushHistory,
    clearHistory: wanClearHistory,
    pager: wanPager,
    openModal: wanOpenModal,
    closeModal: wanCloseModal,
    setError: wanSetError,
    showLoading: wanShowLoading,
    showEmpty: wanShowEmpty
  };

  document.addEventListener('DOMContentLoaded', wanInitHeader);
})();
