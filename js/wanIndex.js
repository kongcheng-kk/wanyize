/* ============================================================================
 * 文件名：wanIndex.js（首页脚本）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 效果：轮播图（自动播放 + 指示点 + 左右箭头）、canvas 粒子背景、查件、
 *       快递公司卡片、最新包裹列表、用户评价、数字滚动
 * ==========================================================================*/
(function () {
  'use strict';

  /* ------------------------------ 1. 轮播图 ------------------------------ */
  const wanSlides = [
    { title: '菜鸟驿站', tag: '社区', desc: '社区驿站：驿起不一样。提供快递暂存代寄、团购、洗衣、回收等多元化服务，享受多重收益。' },
    { title: '智能快递柜', tag: '24 小时', desc: '扫码即取，格口自动弹开。夜间也能自助取件，不用再赶在营业时间内到站。' },
    { title: '极速寄件', tag: '上门取件', desc: '线上下单，驿站小哥 2 小时内上门取件，多家快递比价，寄件满 3 件享 8 折。' }
  ];

  const slideEls = document.querySelectorAll('.wan-hero .wan-slide');
  const dotsBox = document.getElementById('wanHeroDots');
  const titleEl = document.getElementById('wanSlideTitle');
  const tagEl = document.getElementById('wanSlideTag');
  const descEl = document.getElementById('wanSlideDesc');
  let wanIndex = 0;
  let wanTimer = null;

  function wanShowSlide(i) {
    wanIndex = (i + slideEls.length) % slideEls.length;
    slideEls.forEach((el, idx) => el.classList.toggle('wan-active', idx === wanIndex));
    if (titleEl) titleEl.textContent = wanSlides[wanIndex].title;
    if (tagEl) tagEl.textContent = wanSlides[wanIndex].tag;
    if (descEl) descEl.textContent = wanSlides[wanIndex].desc;
    dotsBox.querySelectorAll('button').forEach((b, idx) => {
      b.classList.toggle('wan-active', idx === wanIndex);
      b.classList.toggle('wan-breathe', idx === wanIndex);
    });
  }

  function wanStartCarousel() {
    wanStopCarousel();
    wanTimer = setInterval(() => wanShowSlide(wanIndex + 1), 4500);
  }

  function wanStopCarousel() {
    if (wanTimer) clearInterval(wanTimer);
  }

  function wanInitCarousel() {
    if (!slideEls.length || !dotsBox) return;
    dotsBox.innerHTML = slideEls.length
      ? Array.from(slideEls).map((_, i) => `<button type="button" data-i="${i}" title="第 ${i + 1} 张"></button>`).join('')
      : '';
    dotsBox.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => {
        wanShowSlide(Number(b.dataset.i));
        wanStartCarousel();
      });
    });
    document.getElementById('wanHeroPrev').addEventListener('click', () => {
      wanShowSlide(wanIndex - 1);
      wanStartCarousel();
    });
    document.getElementById('wanHeroNext').addEventListener('click', () => {
      wanShowSlide(wanIndex + 1);
      wanStartCarousel();
    });
    const hero = document.getElementById('wanHero');
    hero.addEventListener('mouseenter', wanStopCarousel);
    hero.addEventListener('mouseleave', wanStartCarousel);
    wanShowSlide(0);
    wanStartCarousel();
  }

  /* --------------------------- 2. canvas 粒子背景 --------------------------- */
  function wanInitCanvas() {
    const canvas = document.getElementById('wanHeroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let dots = [];

    function resize() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
      const count = Math.min(60, Math.floor(w / 22));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.2 + 0.8,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < dots.length; i++) {
        const p = dots[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,.42)';
        ctx.fill();
        for (let j = i + 1; j < dots.length; j++) {
          const q = dots[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(53,209,58,${(1 - dist / 130) * 0.28})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(draw);
  }

  /* ------------------------------ 3. 数字滚动 ------------------------------ */
  function wanCountUp(el) {
    const target = Number(el.dataset.target) || 0;
    const duration = 1400;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('zh-CN');
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ------------------------------ 4. 首页查件 ------------------------------ */
  function wanInitTrack() {
    const input = document.getElementById('wanTrackInput');
    const btn = document.getElementById('wanTrackBtn');
    const box = document.getElementById('wanTrackResult');
    if (!input || !btn) return;

    async function doTrack() {
      const no = input.value.trim();
      if (!no) {
        wan.toast('请输入运单号或手机号', 'info');
        input.focus();
        return;
      }
      wan.showLoading(box, '正在查询…');
      try {
        const data = await wan.request(`api/parcels/track?no=${encodeURIComponent(no)}`);
        if (!data.list.length) {
          box.innerHTML = `<div class="wan-empty" style="padding:30px;background:#fff;border-radius:12px;"><i class="ri-search-eye-line"></i><p>没有查到与「${wan.escape(no)}」相关的包裹</p></div>`;
          return;
        }
        box.innerHTML = data.list.slice(0, 4).map((p) => `
          <div class="wan-track-item">
            <div>
              <div style="font-weight:700;margin-bottom:4px;">${wan.companyHtml(p.wan_company_code, p.wan_company_name)} <span style="margin-left:8px;">${wan.escape(p.wan_tracking_no)}</span></div>
              <div style="font-size:13px;color:var(--wan-text-sub);">收件人：${wan.escape(p.wan_receiver_name)} · 货架 ${wan.escape(p.wan_cabinet)} · 取件码 ${wan.escape(p.wan_pickup_code || '暂无')}</div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              ${wan.statusHtml(p.wan_status)}
              <a class="wan-btn wan-btn-ghost wan-btn-sm" href="detail.html?id=${p.wan_id}">查看详情</a>
            </div>
          </div>`).join('');
        wan.pushHistory(no);
      } catch (e) {
        box.innerHTML = `<div class="wan-empty" style="padding:30px;background:#fff;border-radius:12px;"><i class="ri-error-warning-line"></i><p>${wan.escape(e.message)}</p></div>`;
      }
    }

    btn.addEventListener('click', doTrack);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') doTrack();
    });
  }

  /* --------------------------- 5. 快递公司卡片 --------------------------- */
  async function wanLoadCompanies() {
    const grid = document.getElementById('wanCompanyGrid');
    if (!grid) return;
    wan.showLoading(grid);
    try {
      const data = await wan.request('api/companies');
      grid.innerHTML = data.list.slice(0, 8).map((c) => `
        <a class="wan-service-card" href="list.html?companyId=${c.wan_id}" style="text-align:left;padding:22px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
            ${wan.companyHtml(c.wan_code, c.wan_name)}
            <span style="font-size:12px;color:var(--wan-text-mute);">在库 <b style="color:var(--wan-blue);font-size:16px;">${c.wan_parcel_count}</b> 件</span>
          </div>
          <p style="font-size:13px;color:var(--wan-text-sub);min-height:44px;">${wan.escape(c.wan_desc)}</p>
          <div style="margin-top:10px;font-size:12px;color:var(--wan-text-mute);"><i class="ri-phone-line"></i> ${wan.escape(c.wan_phone)}</div>
        </a>`).join('');
    } catch (e) {
      wan.showEmpty(grid, e.message);
    }
  }

  /* --------------------------- 6. 最新入库包裹 --------------------------- */
  async function wanLoadLatest() {
    const grid = document.getElementById('wanLatestGrid');
    if (!grid) return;
    wan.showLoading(grid);
    try {
      const data = await wan.request('api/parcels?page=1&size=4');
      grid.innerHTML = data.list.map(wanParcelCard).join('');
    } catch (e) {
      wan.showEmpty(grid, e.message);
    }
  }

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

  /* ------------------------------ 7. 用户评价 ------------------------------ */
  async function wanLoadComments() {
    const grid = document.getElementById('wanCommentGrid');
    const stat = document.getElementById('wanCommentStat');
    if (!grid) return;
    wan.showLoading(grid);
    try {
      const data = await wan.request('api/comments?size=6');
      if (stat) stat.innerHTML = `共 ${data.total} 条评价 · 平均 ${data.avgRating} 分`;
      grid.innerHTML = data.list.slice(0, 3).map((c) => `
        <div class="wan-card" style="margin:0;">
          <div class="wan-comment-head">
            <span class="wan-avatar">${wan.escape(String(c.wan_realname || c.wan_username || '用').slice(0, 1))}</span>
            <b>${wan.escape(c.wan_realname || c.wan_username)}</b>
            ${wan.stars(c.wan_rating)}
          </div>
          <p style="font-size:14px;margin:8px 0;min-height:48px;">${wan.escape(c.wan_content)}</p>
          <div style="font-size:12px;color:var(--wan-text-mute);">运单号 ${wan.escape(c.wan_tracking_no || '—')} · ${wan.formatTime(c.wan_created_at)}</div>
          ${c.wan_reply ? `<div class="wan-comment-reply">驿站回复：${wan.escape(c.wan_reply)}</div>` : ''}
        </div>`).join('');
    } catch (e) {
      wan.showEmpty(grid, e.message);
    }
  }

  /* ------------------------------ 启动 ------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    wanInitCarousel();
    wanInitCanvas();
    wanInitTrack();
    wanLoadCompanies();
    wanLoadLatest();
    wanLoadComments();
    document.querySelectorAll('.wan-countup').forEach(wanCountUp);
  });
})();
