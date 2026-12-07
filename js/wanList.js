/* ============================================================================
 * 文件名：wanList.js（包裹列表页脚本）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 效果：tab 选项卡（快递公司切换）、搜索过滤（input 事件）、状态筛选、分页
 * ==========================================================================*/
(function () {
  'use strict';

  const wanState = {
    page: 1,
    size: 8,
    companyId: wan.query('companyId') || '',
    status: wan.query('status') || '',
    kw: ''
  };

  const grid = document.getElementById('wanParcelGrid');
  const tabsBox = document.getElementById('wanCompanyTabs');
  const statusSelect = document.getElementById('wanStatusSelect');
  const kwInput = document.getElementById('wanFilterKw');
  const totalEl = document.getElementById('wanTotal');
  const pagerEl = document.getElementById('wanPager');

  /* ------------------------------ 渲染卡片 ------------------------------ */
  function wanParcelCard(p) {
    return `
      <a class="wan-parcel-card" href="detail.html?id=${p.wan_id}">
        <div class="wan-parcel-cover">
          <img src="images/${wan.escape(p.wan_cover || 'parcel1.jpg')}" alt="包裹图片" loading="lazy">
          <span class="wan-parcel-badge">${wan.companyHtml(p.wan_company_code, p.wan_company_name)}</span>
          <span class="wan-parcel-code">${wan.escape(p.wan_cabinet)}</span>
        </div>
        <div class="wan-parcel-body">
          <div class="wan-parcel-no"><i class="ri-box-3-line"></i>${wan.escape(p.wan_tracking_no)}</div>
          <ul class="wan-parcel-meta">
            <li><span>收件人</span><span>${wan.escape(p.wan_receiver_name)}</span></li>
            <li><span>手机号</span><span>${wan.escape(String(p.wan_receiver_phone).replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'))}</span></li>
            <li><span>寄件地</span><span>${wan.escape(p.wan_origin)}</span></li>
            <li><span>入库时间</span><span>${wan.formatTime(p.wan_in_time)}</span></li>
          </ul>
          <div class="wan-parcel-foot">
            ${wan.statusHtml(p.wan_status)}
            <span class="wan-section-more">详情 <i class="ri-arrow-right-line"></i></span>
          </div>
        </div>
      </a>`;
  }

  /* ------------------------------ 加载数据 ------------------------------ */
  async function wanLoad() {
    wan.showLoading(grid);
    const params = new URLSearchParams({ page: wanState.page, size: wanState.size });
    if (wanState.companyId) params.set('companyId', wanState.companyId);
    if (wanState.status) params.set('status', wanState.status);
    try {
      const data = await wan.request(`api/parcels?${params.toString()}`);
      let list = data.list;

      // 前端关键词即时过滤（搜索过滤效果：input 事件触发）
      if (wanState.kw) {
        const kw = wanState.kw.toLowerCase();
        list = list.filter((p) =>
          String(p.wan_tracking_no).toLowerCase().includes(kw) ||
          String(p.wan_receiver_name).toLowerCase().includes(kw) ||
          String(p.wan_receiver_phone).includes(kw) ||
          String(p.wan_cabinet).toLowerCase().includes(kw) ||
          String(p.wan_origin).toLowerCase().includes(kw)
        );
      }

      totalEl.textContent = wanState.kw ? list.length : data.total;
      if (!list.length) {
        wan.showEmpty(grid, '没有符合条件的包裹，试试调整筛选条件', 'ri-box-3-line');
      } else {
        grid.innerHTML = list.map(wanParcelCard).join('');
      }
      wan.pager(pagerEl, data.page, data.totalPages, (p) => {
        wanState.page = p;
        wanLoad();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    } catch (e) {
      wan.showEmpty(grid, e.message);
    }
  }

  /* ------------------------------ tab 选项卡 ------------------------------ */
  async function wanInitTabs() {
    try {
      const data = await wan.request('api/companies');
      const tabs = [{ wan_id: '', wan_name: '全部' }].concat(data.list);
      tabsBox.innerHTML = tabs.map((c) => `
        <button class="wan-tab" type="button" data-id="${c.wan_id}">${wan.escape(c.wan_name)}</button>`).join('');
      tabsBox.querySelectorAll('.wan-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
          wanState.companyId = btn.dataset.id;
          wanState.page = 1;
          tabsBox.querySelectorAll('.wan-tab').forEach((b) => b.classList.remove('wan-active'));
          btn.classList.add('wan-active');
          wanLoad();
        });
      });
      const active = tabsBox.querySelector(`.wan-tab[data-id="${wanState.companyId}"]`) || tabsBox.querySelector('.wan-tab');
      active.classList.add('wan-active');
    } catch (e) {
      tabsBox.innerHTML = '';
    }
  }

  /* ------------------------------ 初始化 ------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    statusSelect.value = wanState.status;
    statusSelect.addEventListener('change', () => {
      wanState.status = statusSelect.value;
      wanState.page = 1;
      wanLoad();
    });

    let timer = null;
    kwInput.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        wanState.kw = kwInput.value.trim();
        wanLoad();
      }, 260);
    });

    document.getElementById('wanFilterReset').addEventListener('click', () => {
      wanState.companyId = '';
      wanState.status = '';
      wanState.kw = '';
      wanState.page = 1;
      statusSelect.value = '';
      kwInput.value = '';
      tabsBox.querySelectorAll('.wan-tab').forEach((b, i) => b.classList.toggle('wan-active', i === 0));
      wanLoad();
    });

    wanInitTabs().then(wanLoad);
  });
})();
