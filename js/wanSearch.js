/* ============================================================================
 * 文件名：wanSearch.js（搜索结果页脚本）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 效果：搜索历史（localStorage 读写）、关键词搜索接口调用、分页
 * ==========================================================================*/
(function () {
  'use strict';

  const input = document.getElementById('wanSearchInput');
  const btn = document.getElementById('wanSearchBtn');
  const grid = document.getElementById('wanSearchGrid');
  const pager = document.getElementById('wanSearchPager');
  const summary = document.getElementById('wanSearchSummary');
  const historyBox = document.getElementById('wanHistoryBox');

  let wanPage = 1;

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

  /* ------------------------------ 搜索历史 ------------------------------ */
  function wanRenderHistory() {
    const list = wan.getHistory();
    if (!list.length) {
      historyBox.innerHTML = '<span style="font-size:13px;color:var(--wan-text-mute);">暂无历史记录</span>';
      return;
    }
    historyBox.innerHTML = list.map((kw) => `
      <button type="button" class="wan-tab" style="height:28px;font-size:12px;padding:0 12px;margin-right:6px;" data-kw="${wan.escape(kw)}">${wan.escape(kw)}</button>
    `).join('') + '<button type="button" id="wanClearHistory" style="font-size:12px;color:var(--wan-text-mute);margin-left:4px;">清空</button>';

    historyBox.querySelectorAll('.wan-tab').forEach((b) => {
      b.addEventListener('click', () => {
        input.value = b.dataset.kw;
        wanPage = 1;
        wanDoSearch();
      });
    });
    const clear = document.getElementById('wanClearHistory');
    if (clear) {
      clear.addEventListener('click', () => {
        wan.clearHistory();
        wanRenderHistory();
      });
    }
  }

  /* ------------------------------ 执行搜索 ------------------------------ */
  async function wanDoSearch() {
    const kw = input.value.trim();
    if (!kw) {
      wan.toast('请输入搜索关键词', 'info');
      input.focus();
      return;
    }
    wan.showLoading(grid);
    try {
      const data = await wan.request(`api/parcels/search?kw=${encodeURIComponent(kw)}&page=${wanPage}&size=8`);
      wan.pushHistory(kw);
      wanRenderHistory();
      summary.textContent = `关键词「${kw}」共找到 ${data.total} 条结果`;
      if (!data.list.length) {
        wan.showEmpty(grid, `没有找到与「${kw}」相关的包裹`, 'ri-search-eye-line');
        pager.innerHTML = '';
        return;
      }
      grid.innerHTML = data.list.map(wanParcelCard).join('');
      wan.pager(pager, data.page, data.totalPages, (p) => {
        wanPage = p;
        wanDoSearch();
      });
    } catch (e) {
      summary.textContent = e.message;
      wan.showEmpty(grid, e.message, 'ri-error-warning-line');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const kw = wan.query('kw') || '';
    input.value = kw;
    wanRenderHistory();
    btn.addEventListener('click', () => {
      wanPage = 1;
      wanDoSearch();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        wanPage = 1;
        wanDoSearch();
      }
    });
    if (kw) wanDoSearch();
    else summary.textContent = '请输入关键词开始搜索';
  });
})();
