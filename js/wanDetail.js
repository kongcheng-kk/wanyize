/* ============================================================================
 * 文件名：wanDetail.js（包裹详情页脚本）
 * 项目：菜鸟驿站（模仿与制作）—— 高级网页设计I 三级项目
 * 作者：万逸泽   学号：24001010412   班级：24004
 * 时间：2026-12-07
 * 说明：使用 URLSearchParams 解析 detail.html?id=xx，再调用详情接口按 id 加载
 * 效果：收藏（本地存储 + 接口）、复制取件码、星级评分、评价提交
 * ==========================================================================*/
(function () {
  'use strict';

  const wanId = Number(wan.query('id'));
  const FAV_KEY = 'wan_station_fav_cache';
  let wanParcel = null;
  let wanRating = 5;

  function wanInfoRow(label, value) {
    return `<li><span>${label}</span><span>${wan.escape(value === undefined || value === null || value === '' ? '—' : value)}</span></li>`;
  }

  /* ------------------------------ 渲染详情 ------------------------------ */
  function wanRender(data) {
    const p = data.parcel;
    wanParcel = p;

    document.getElementById('wanCrumb').textContent = p.wan_tracking_no;
    document.getElementById('wanTrackingNo').textContent = p.wan_tracking_no;
    document.getElementById('wanStatusBox').innerHTML = wan.statusHtml(p.wan_status);
    document.getElementById('wanCover').src = `images/${p.wan_cover || 'parcel1.jpg'}`;
    document.getElementById('wanPickupCode').textContent = p.wan_pickup_code || '暂无取件码';

    const tip = document.getElementById('wanPickupTip');
    tip.textContent = p.wan_status === 'pending'
      ? `请凭取件码到 ${p.wan_cabinet} 货架取件`
      : (p.wan_status === 'picked' ? `已于 ${wan.formatTime(p.wan_out_time)} 完成取件` : '包裹暂未入库，请留意后续通知');

    document.getElementById('wanInfoList').innerHTML = [
      wanInfoRow('收件人', p.wan_receiver_name),
      wanInfoRow('联系电话', p.wan_receiver_phone),
      wanInfoRow('寄件地', p.wan_origin),
      wanInfoRow('包裹规格', p.wan_size),
      wanInfoRow('重量', `${p.wan_weight} kg`),
      wanInfoRow('货架号', p.wan_cabinet),
      wanInfoRow('入库时间', wan.formatTime(p.wan_in_time)),
      wanInfoRow('取件时间', p.wan_out_time ? wan.formatTime(p.wan_out_time) : '未取件'),
      wanInfoRow('备注', p.wan_remark)
    ].join('');

    document.getElementById('wanTrackList').innerHTML = data.track
      .slice()
      .reverse()
      .map((t) => `<li><p>${wan.escape(t.wan_text)}</p><time>${wan.formatTime(t.wan_time)}</time></li>`)
      .join('');

    document.getElementById('wanCompanyBox').innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
        ${wan.companyHtml(p.wan_company_code, p.wan_company_name)}
        <span style="font-size:13px;color:var(--wan-text-sub);"><i class="ri-phone-line"></i> ${wan.escape(p.wan_company_phone)}</span>
      </div>
      <a class="wan-btn wan-btn-ghost wan-btn-sm" href="list.html?companyId=${p.wan_company_id}">查看该公司的全部包裹</a>`;

    const related = document.getElementById('wanRelatedBox');
    if (!data.related.length) {
      related.innerHTML = '<p style="font-size:13px;color:var(--wan-text-mute);">暂无同公司的其他包裹</p>';
    } else {
      related.innerHTML = data.related.map((r) => `
        <a href="detail.html?id=${r.wan_id}" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px dashed var(--wan-line);">
          <span style="font-size:13px;">${wan.escape(r.wan_tracking_no)}</span>
          ${wan.statusHtml(r.wan_status)}
        </a>`).join('');
    }

    wanRenderComments(data.comments);
    wanRenderCommentForm();
    wanRefreshFavBtn();
  }

  /* ------------------------------ 评价列表 ------------------------------ */
  function wanRenderComments(list) {
    const box = document.getElementById('wanCommentList');
    document.getElementById('wanCommentCount').textContent = `共 ${list.length} 条`;
    if (!list.length) {
      box.innerHTML = '<p style="font-size:13px;color:var(--wan-text-mute);padding:10px 0;">还没有评价，来写第一条吧</p>';
      return;
    }
    box.innerHTML = list.map((c) => `
      <div class="wan-comment">
        <span class="wan-avatar">${wan.escape(String(c.wan_realname || c.wan_username || '用').slice(0, 1))}</span>
        <div class="wan-comment-body">
          <div class="wan-comment-head">
            <b>${wan.escape(c.wan_realname || c.wan_username)}</b>
            ${wan.stars(c.wan_rating)}
            <span>${wan.formatTime(c.wan_created_at)}</span>
          </div>
          <p style="font-size:14px;">${wan.escape(c.wan_content)}</p>
          ${c.wan_reply ? `<div class="wan-comment-reply">驿站回复：${wan.escape(c.wan_reply)}</div>` : ''}
        </div>
      </div>`).join('');
  }

  /* ------------------------------ 评价表单 ------------------------------ */
  function wanRenderCommentForm() {
    const box = document.getElementById('wanCommentForm');
    if (!wan.isLogin()) {
      box.innerHTML = `<div class="wan-empty" style="padding:24px;background:var(--wan-bg);border-radius:12px;">
        <p style="margin-bottom:10px;">登录后可以发表评价</p>
        <a class="wan-btn wan-btn-primary wan-btn-sm" href="login.html?redirect=${encodeURIComponent(location.pathname + location.search)}">去登录</a>
      </div>`;
      return;
    }
    box.innerHTML = `
      <form id="wanCommentFormInner" novalidate>
        <div class="wan-form-item">
          <label>服务评分</label>
          <div class="wan-star-picker" id="wanStarPicker">
            ${[1, 2, 3, 4, 5].map((i) => `<i class="ri-star-fill wan-on" data-i="${i}"></i>`).join('')}
          </div>
        </div>
        <div class="wan-form-item">
          <label for="wanCommentContent">评价内容 <i>*</i></label>
          <textarea class="wan-textarea" id="wanCommentContent" placeholder="说说你的取件体验，不少于 5 个字"></textarea>
          <div class="wan-form-error"></div>
        </div>
        <button class="wan-btn wan-btn-primary" type="submit"><i class="ri-send-plane-line"></i>提交评价</button>
      </form>`;

    const picker = document.getElementById('wanStarPicker');
    picker.querySelectorAll('i').forEach((star) => {
      star.addEventListener('click', () => {
        wanRating = Number(star.dataset.i);
        picker.querySelectorAll('i').forEach((s) => s.classList.toggle('wan-on', Number(s.dataset.i) <= wanRating));
      });
    });

    document.getElementById('wanCommentFormInner').addEventListener('submit', async (e) => {
      e.preventDefault();
      const content = document.getElementById('wanCommentContent');
      if (content.value.trim().length < 5) {
        wan.setError(content, '评价内容不少于 5 个字');
        return;
      }
      wan.setError(content, '');
      try {
        await wan.request('api/comments', {
          method: 'POST',
          body: { parcelId: wanId, rating: wanRating, content: content.value.trim() }
        });
        wan.toast('评价提交成功', 'success');
        content.value = '';
        wanLoad();
      } catch (err) {
        wan.toast(err.message, 'error');
      }
    });
  }

  /* ------------------------------ 收藏 ------------------------------ */
  function wanGetFavCache() {
    try {
      return JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function wanRefreshFavBtn() {
    const btn = document.getElementById('wanFavBtn');
    if (!btn || !wanParcel) return;
    const fav = wanGetFavCache().includes(wanParcel.wan_id);
    btn.innerHTML = fav
      ? '<i class="ri-star-fill" style="color:#ffb400"></i>已收藏'
      : '<i class="ri-star-line"></i>收藏';
  }

  function wanInitFav() {
    const btn = document.getElementById('wanFavBtn');
    btn.addEventListener('click', async () => {
      if (!wan.isLogin()) {
        wan.toast('请先登录', 'info');
        setTimeout(() => {
          location.href = `login.html?redirect=${encodeURIComponent(location.pathname + location.search)}`;
        }, 700);
        return;
      }
      const cache = wanGetFavCache();
      const isFav = cache.includes(wanParcel.wan_id);
      try {
        if (isFav) {
          await wan.request(`api/favorites/${wanParcel.wan_id}`, { method: 'DELETE' });
          localStorage.setItem(FAV_KEY, JSON.stringify(cache.filter((x) => x !== wanParcel.wan_id)));
          wan.toast('已取消收藏', 'success');
        } else {
          await wan.request('api/favorites', { method: 'POST', body: { parcelId: wanParcel.wan_id } });
          localStorage.setItem(FAV_KEY, JSON.stringify(cache.concat(wanParcel.wan_id)));
          wan.toast('已加入收藏', 'success');
        }
        wanRefreshFavBtn();
      } catch (e) {
        wan.toast(e.message, 'error');
      }
    });
  }

  /* ------------------------------ 复制取件码 ------------------------------ */
  function wanInitCopy() {
    document.getElementById('wanCopyBtn').addEventListener('click', () => {
      const code = document.getElementById('wanPickupCode').textContent;
      if (!code || code === '暂无取件码') {
        wan.toast('当前没有可复制的取件码', 'info');
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(() => wan.toast('取件码已复制', 'success'));
      } else {
        const input = document.createElement('input');
        input.value = code;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        input.remove();
        wan.toast('取件码已复制', 'success');
      }
    });
  }

  /* ------------------------------ 加载 ------------------------------ */
  async function wanLoad() {
    const box = document.getElementById('wanDetailBox');
    if (!wanId || Number.isNaN(wanId)) {
      box.innerHTML = `<div class="wan-empty" style="grid-column:1/-1;"><i class="ri-error-warning-line"></i><p>缺少参数 id，请从列表页进入详情页</p><a class="wan-btn wan-btn-primary" href="list.html">返回列表</a></div>`;
      return;
    }
    try {
      const data = await wan.request(`api/parcels/${wanId}`);
      wanRender(data);
    } catch (e) {
      box.innerHTML = `<div class="wan-empty" style="grid-column:1/-1;"><i class="ri-search-eye-line"></i><p>${wan.escape(e.message)}</p><a class="wan-btn wan-btn-primary" href="list.html">返回列表</a></div>`;
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    wanInitCopy();
    wanInitFav();
    if (wan.isLogin()) {
      try {
        const data = await wan.request('api/favorites', { silent: true });
        localStorage.setItem(FAV_KEY, JSON.stringify(data.list.map((x) => x.wan_id)));
      } catch (e) { /* 未登录或接口异常时忽略 */ }
    }
    wanLoad();
  });
})();
